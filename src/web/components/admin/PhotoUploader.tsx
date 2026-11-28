"use client";

import { useMemo, useState } from "react";
import { apiClient, ApiClientError } from "@web/lib/api-client";
import { convertToWebpPair } from "@web/lib/image/convert-to-webp";
import { useConfirmation } from "@web/components/ui/ConfirmDialog";
import PhotoThumb, { type ThumbPhoto } from "./PhotoThumb";
import { CloudUploadIcon } from "./icons";

export type AdminPhoto = {
  id: string;
  r2Key: string;
  position: number;
  isCover: boolean;
  url: string;
};

export type PendingPhoto = {
  id: string;
  file: File;
  url: string;
  isCover: boolean;
};

type Props = {
  propertyId?: string;
  csrfToken: string;
  initialPhotos?: AdminPhoto[];
  pendingPhotos?: PendingPhoto[];
  onPhotosChange?: (photos: AdminPhoto[]) => void;
  onPendingChange?: (pending: PendingPhoto[]) => void;
};

type UploadItemStatus = {
  id: string;
  name: string;
  progress: "pending" | "converting" | "uploading" | "done" | "error";
  error?: string;
};

export default function PhotoUploader({
  propertyId,
  csrfToken,
  initialPhotos = [],
  pendingPhotos = [],
  onPhotosChange,
  onPendingChange,
}: Props) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [items, setItems] = useState<UploadItemStatus[]>([]);
  const { confirmAction, confirmationDialog } = useConfirmation();

  const sorted = useMemo(
    () => [...photos].sort((a, b) => a.position - b.position),
    [photos],
  );

  function syncPhotos(next: AdminPhoto[]) {
    setPhotos(next);
    onPhotosChange?.(next);
  }

  function updateItem(id: string, patch: Partial<UploadItemStatus>) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) =>
      ["image/jpeg", "image/png", "image/webp"].includes(f.type),
    );
    if (!files.length) {
      setMessage("Selecione imagens JPEG, PNG ou WebP");
      return;
    }

    if (!propertyId) {
      const nextPending = [...pendingPhotos];
      for (const file of files) {
        nextPending.push({
          id: `local-${crypto.randomUUID()}`,
          file,
          url: URL.createObjectURL(file),
          isCover: nextPending.length === 0 && sorted.length === 0,
        });
      }
      if (!nextPending.some((p) => p.isCover) && nextPending[0]) {
        nextPending[0] = { ...nextPending[0], isCover: true };
      }
      onPendingChange?.(nextPending);
      setMessage(`${files.length} foto(s) prontas para envio após salvar`);
      return;
    }

    setBusy(true);
    setMessage(null);
    const uploadMeta = files.map((f) => ({
      id: `up-${crypto.randomUUID()}`,
      name: f.name,
      progress: "pending" as const,
    }));
    setItems(uploadMeta);

    const uploaded: AdminPhoto[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i]!;
      const meta = uploadMeta[i]!;
      try {
        updateItem(meta.id, { progress: "converting" });
        const { full, thumb } = await convertToWebpPair(file);

        updateItem(meta.id, { progress: "uploading" });
        const form = new FormData();
        form.append("csrfToken", csrfToken);
        form.append(
          "photos",
          new File([full], file.name.replace(/\.[^.]+$/, "") + ".webp", {
            type: "image/webp",
          }),
        );
        form.append(
          "thumbs",
          new File([thumb], file.name.replace(/\.[^.]+$/, "") + "-thumb.webp", {
            type: "image/webp",
          }),
        );

        const data = await apiClient.postForm<{
          photos?: Array<{
            id: string;
            r2Key: string;
            position: number;
            isCover: boolean;
          }>;
        }>(`/api/admin/properties/${propertyId}/photos`, form);

        const added = (data.photos || []).map((p) => ({
          ...p,
          url: `/media/${p.r2Key}`,
        }));
        uploaded.push(...added);
        updateItem(meta.id, { progress: "done" });
      } catch (err) {
        const msg =
          err instanceof ApiClientError
            ? err.message
            : "Erro ao comprimir ou enviar";
        updateItem(meta.id, { progress: "error", error: msg });
      }
    }

    if (uploaded.length) {
      syncPhotos([...photos, ...uploaded]);
      setMessage(`${uploaded.length} foto(s) enviada(s)`);
    }
    setBusy(false);
  }

  async function persistOrder(next: AdminPhoto[]) {
    if (!propertyId) {
      syncPhotos(next.map((p, i) => ({ ...p, position: i })));
      return;
    }
    setBusy(true);
    try {
      await apiClient.patchJson(`/api/admin/properties/${propertyId}/photos`, {
        csrfToken,
        photos: next.map((p, i) => ({
          id: p.id,
          position: i,
          isCover: p.isCover,
        })),
      });
      syncPhotos(next.map((p, i) => ({ ...p, position: i })));
    } catch {
      setMessage("Não foi possível salvar a ordem");
    } finally {
      setBusy(false);
    }
  }

  function movePhoto(from: number, to: number) {
    if (propertyId) {
      const list = [...sorted];
      const [item] = list.splice(from, 1);
      if (!item) return;
      list.splice(to, 0, item);
      void persistOrder(list);
      return;
    }
    const list = [...pendingPhotos];
    const [item] = list.splice(from, 1);
    if (!item) return;
    list.splice(to, 0, item);
    onPendingChange?.(list);
  }

  async function setCover(id: string) {
    if (propertyId) {
      const next = sorted.map((p) => ({ ...p, isCover: p.id === id }));
      await persistOrder(next);
      return;
    }
    onPendingChange?.(
      pendingPhotos.map((p) => ({ ...p, isCover: p.id === id })),
    );
  }

  async function remove(id: string) {
    if (busy) return;
    const confirmed = await confirmAction({
      title: propertyId ? "Excluir foto" : "Remover foto",
      message: propertyId
        ? "A foto será excluída do anúncio."
        : "A foto será removida deste cadastro.",
      confirmLabel: propertyId ? "Excluir foto" : "Remover foto",
      destructive: true,
    });
    if (!confirmed) return;

    if (!propertyId) {
      const target = pendingPhotos.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const remaining = pendingPhotos.filter((p) => p.id !== id);
      if (remaining.length && !remaining.some((p) => p.isCover)) {
        remaining[0] = { ...remaining[0]!, isCover: true };
      }
      onPendingChange?.(remaining);
      return;
    }

    setBusy(true);
    try {
      await apiClient.deleteJson(
        `/api/admin/photos/${id}`,
        { csrfToken },
        { "x-csrf-token": csrfToken },
      );
      const remaining = sorted.filter((p) => p.id !== id);
      if (remaining.length && !remaining.some((p) => p.isCover)) {
        remaining[0] = { ...remaining[0]!, isCover: true };
      }
      syncPhotos(remaining);
    } catch {
      setMessage("Falha ao excluir");
    } finally {
      setBusy(false);
    }
  }

  const thumbs: ThumbPhoto[] = propertyId
    ? sorted.map((p) => ({
        id: p.id,
        url: p.url,
        isCover: p.isCover,
      }))
    : pendingPhotos.map((p) => ({
        id: p.id,
        url: p.url,
        isCover: p.isCover,
        pending: true,
      }));

  const itemByName = new Map(items.map((i) => [i.name, i]));

  return (
    <div className="space-y-4">
      <div
        className={`rounded-card border-2 border-dashed p-8 text-center transition ${
          dragOver
            ? "border-secondary bg-secondary/10"
            : "border-linha bg-white"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) void uploadFiles(e.dataTransfer.files);
        }}
      >
        <CloudUploadIcon className="mx-auto mb-3 h-10 w-10 text-texto" />
        <p className="text-sm font-medium text-primary">
          Arraste e solte as fotos aqui ou clique para buscar
        </p>
        <p className="mt-1 text-xs text-texto">Suporte para múltiplos arquivos</p>
        <label className="btn btn-navy mt-4 inline-flex cursor-pointer">
          {busy ? "Processando..." : "Selecionar fotos"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              if (e.target.files?.length) void uploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {message && <p className="text-sm text-texto">{message}</p>}

      {items.length > 0 && (
        <ul className="space-y-1 text-sm">
          {items.map((item) => (
            <li
              key={item.id}
              className={
                item.progress === "error" ? "text-danger" : "text-texto"
              }
            >
              {item.name}:{" "}
              {item.progress === "pending" && "na fila"}
              {item.progress === "converting" && "convertendo…"}
              {item.progress === "uploading" && "enviando…"}
              {item.progress === "done" && "ok"}
              {item.progress === "error" && (item.error || "erro")}
            </li>
          ))}
        </ul>
      )}

      {thumbs.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {thumbs.map((photo, i) => {
            const progress = itemByName.get(
              pendingPhotos.find((p) => p.id === photo.id)?.file.name || "",
            );
            return (
              <PhotoThumb
                key={photo.id}
                photo={{
                  ...photo,
                  progress: progress?.progress,
                  error: progress?.error,
                }}
                index={i}
                total={thumbs.length}
                disabled={busy}
                onSetCover={(id) => void setCover(id)}
                onRemove={(id) => void remove(id)}
                onMove={movePhoto}
              />
            );
          })}
        </ul>
      )}
      {confirmationDialog}
    </div>
  );
}

/** Converte e envia fotos pendentes após criar o imóvel. */
export async function uploadPendingPhotos(
  propertyId: string,
  csrfToken: string,
  pending: PendingPhoto[],
): Promise<void> {
  for (const item of pending) {
    const { full, thumb } = await convertToWebpPair(item.file);
    const form = new FormData();
    form.append("csrfToken", csrfToken);
    form.append(
      "photos",
      new File([full], item.file.name.replace(/\.[^.]+$/, "") + ".webp", {
        type: "image/webp",
      }),
    );
    form.append(
      "thumbs",
      new File(
        [thumb],
        item.file.name.replace(/\.[^.]+$/, "") + "-thumb.webp",
        { type: "image/webp" },
      ),
    );
    await apiClient.postForm(
      `/api/admin/properties/${propertyId}/photos`,
      form,
    );
  }
}
