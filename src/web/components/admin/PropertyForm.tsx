"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  fieldErrorsFromZod,
  propertyInputSchema,
} from "@shared/property-schema";
import type {
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@shared/dto";
import { slugify } from "@shared/slug";
import { apiClient, ApiClientError } from "@web/lib/api-client";
import { useConfirmation } from "@web/components/ui/ConfirmDialog";
import ListingPreview from "./ListingPreview";
import PhotoUploader, {
  uploadPendingPhotos,
  type AdminPhoto,
  type PendingPhoto,
} from "./PhotoUploader";

type PropertyValues = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  neighborhood: string;
  city: string;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  areaM2: number;
  status: PropertyStatus;
  featured: boolean;
};

type Props = {
  csrfToken: string;
  initial?: PropertyValues;
  photos?: AdminPhoto[];
};

const empty: PropertyValues = {
  title: "",
  slug: "",
  description: "",
  type: "casa",
  purpose: "venda",
  price: 0,
  neighborhood: "",
  city: "Conceição do Mato Dentro",
  bedrooms: 0,
  bathrooms: 0,
  parking: 0,
  areaM2: 0,
  status: "available",
  featured: false,
};

function parseNonNegInt(raw: string): number {
  if (raw.trim() === "") return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

const fieldClass =
  "w-full rounded-[5px] border border-linha bg-white px-3 py-2.5 text-primary";
const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-texto";

export default function PropertyForm({
  csrfToken,
  initial,
  photos: initialPhotos = [],
}: Props) {
  const [values, setValues] = useState<PropertyValues>(initial ?? empty);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [photos, setPhotos] = useState<AdminPhoto[]>(initialPhotos);
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const leaving = useRef(false);
  const { confirmAction, confirmationDialog } = useConfirmation();
  const isEdit = Boolean(initial?.id);

  function set<K extends keyof PropertyValues>(key: K, value: PropertyValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setDirty(true);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  useEffect(() => {
    if (slugTouched) return;
    setValues((v) => ({ ...v, slug: slugify(v.title) }));
  }, [values.title, slugTouched]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function leaveForm(href: string) {
    leaving.current = true;
    setDirty(false);
    window.location.href = href;
  }

  const previewPhotos = useMemo(() => {
    if (isEdit) {
      return photos.map((p) => ({
        id: p.id,
        url: p.url,
        isCover: p.isCover,
      }));
    }
    return pending.map((p) => ({
      id: p.id,
      url: p.url,
      isCover: p.isCover,
    }));
  }, [isEdit, photos, pending]);

  function validate(statusOverride?: PropertyStatus) {
    const payload = {
      ...values,
      status: statusOverride ?? values.status,
      slug: values.slug.trim() || undefined,
    };
    const parsed = propertyInputSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrorsFromZod(parsed.error.flatten().fieldErrors));
      return null;
    }
    setErrors({});
    return parsed.data;
  }

  async function save(mode: "publish" | "draft") {
    const statusForSave: PropertyStatus =
      mode === "draft"
        ? "draft"
        : values.status === "draft"
          ? "available"
          : values.status;

    const data = validate(statusForSave);
    if (!data) {
      setError("Corrija os campos destacados antes de salvar.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = { ...data, csrfToken, status: statusForSave };
      if (isEdit) {
        await apiClient.putJson(`/api/admin/properties/${initial!.id}`, payload);
        leaveForm("/admin");
        return;
      }

      const created = await apiClient.postJson<{ id?: string }>(
        "/api/admin/properties",
        payload,
      );
      if (created.id && pending.length) {
        await uploadPendingPhotos(created.id, csrfToken, pending);
      }
      leaveForm(created.id ? `/admin/imoveis/${created.id}` : "/admin");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        if (err.details && typeof err.details === "object") {
          const flat = err.details as {
            fieldErrors?: Record<string, string[] | undefined>;
          };
          if (flat.fieldErrors) {
            setErrors(fieldErrorsFromZod(flat.fieldErrors));
          }
        }
      } else {
        setError("Erro de conexão");
      }
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!initial?.id || saving) return;
    const confirmed = await confirmAction({
      title: "Excluir imóvel",
      message: `O anúncio “${initial.title}” e todas as fotos serão excluídos.`,
      confirmLabel: "Excluir imóvel",
      destructive: true,
    });
    if (!confirmed) return;

    setSaving(true);
    setError(null);
    try {
      await apiClient.deleteJson(
        `/api/admin/properties/${initial.id}`,
        { csrfToken },
        { "x-csrf-token": csrfToken },
      );
      leaveForm("/admin");
    } catch {
      setError("Não foi possível excluir o imóvel. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function onCancel(e: MouseEvent<HTMLAnchorElement>) {
    if (!dirty) return;
    e.preventDefault();
    const confirmed = await confirmAction({
      title: "Sair sem salvar",
      message: "As alterações pendentes neste formulário serão descartadas.",
      confirmLabel: "Sair sem salvar",
      cancelLabel: "Continuar editando",
      destructive: true,
    });
    if (confirmed) leaveForm("/admin");
  }

  function FieldError({ name }: { name: string }) {
    const msg = errors[name];
    if (!msg) return null;
    return (
      <p className="mt-1 text-xs text-danger" role="alert">
        {msg}
      </p>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form
        className="space-y-6 lg:col-span-2"
        onSubmit={(e) => {
          e.preventDefault();
          void save("publish");
        }}
        noValidate
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <label className={labelClass} htmlFor="title">
              Título
            </label>
            <input
              id="title"
              className={fieldClass}
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              aria-invalid={Boolean(errors.title)}
            />
            <FieldError name="title" />
          </div>
          <div>
            <label className={labelClass} htmlFor="slug">
              Slug
            </label>
            <input
              id="slug"
              className={fieldClass}
              value={values.slug}
              placeholder="gerado automaticamente"
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              aria-invalid={Boolean(errors.slug)}
            />
            <FieldError name="slug" />
          </div>
          <div>
            <label className={labelClass} htmlFor="price">
              Preço
            </label>
            <input
              id="price"
              className={fieldClass}
              type="number"
              min={1}
              step="1"
              value={values.price || ""}
              onChange={(e) => set("price", Number(e.target.value))}
              aria-invalid={Boolean(errors.price)}
            />
            <FieldError name="price" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="type">
              Tipo
            </label>
            <select
              id="type"
              className={fieldClass}
              value={values.type}
              onChange={(e) => set("type", e.target.value as PropertyType)}
            >
              <option value="casa">Casa</option>
              <option value="apartamento">Apartamento</option>
              <option value="terreno">Terreno</option>
              <option value="comercial">Comercial</option>
            </select>
            <FieldError name="type" />
          </div>
          <div>
            <label className={labelClass} htmlFor="purpose">
              Finalidade
            </label>
            <select
              id="purpose"
              className={fieldClass}
              value={values.purpose}
              onChange={(e) =>
                set("purpose", e.target.value as PropertyPurpose)
              }
            >
              <option value="venda">Venda</option>
              <option value="aluguel">Aluguel</option>
            </select>
            <FieldError name="purpose" />
          </div>
          <div>
            <label className={labelClass} htmlFor="city">
              Cidade
            </label>
            <input
              id="city"
              className={fieldClass}
              value={values.city}
              placeholder="Ex.: Conceição do Mato Dentro"
              onChange={(e) => set("city", e.target.value)}
              aria-invalid={Boolean(errors.city)}
            />
            <FieldError name="city" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className={labelClass} htmlFor="neighborhood">
              Bairro
            </label>
            <input
              id="neighborhood"
              className={fieldClass}
              value={values.neighborhood}
              onChange={(e) => set("neighborhood", e.target.value)}
              aria-invalid={Boolean(errors.neighborhood)}
            />
            <FieldError name="neighborhood" />
          </div>
          <div>
            <label className={labelClass} htmlFor="bedrooms">
              Quartos
            </label>
            <input
              id="bedrooms"
              className={fieldClass}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={values.bedrooms === 0 ? "" : String(values.bedrooms)}
              placeholder="0"
              onChange={(e) => set("bedrooms", parseNonNegInt(e.target.value))}
              aria-invalid={Boolean(errors.bedrooms)}
            />
            <FieldError name="bedrooms" />
          </div>
          <div>
            <label className={labelClass} htmlFor="bathrooms">
              Banheiros
            </label>
            <input
              id="bathrooms"
              className={fieldClass}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={values.bathrooms === 0 ? "" : String(values.bathrooms)}
              placeholder="0"
              onChange={(e) => set("bathrooms", parseNonNegInt(e.target.value))}
              aria-invalid={Boolean(errors.bathrooms)}
            />
            <FieldError name="bathrooms" />
          </div>
          <div>
            <label className={labelClass} htmlFor="parking">
              Vagas
            </label>
            <input
              id="parking"
              className={fieldClass}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={values.parking === 0 ? "" : String(values.parking)}
              placeholder="0"
              onChange={(e) => set("parking", parseNonNegInt(e.target.value))}
              aria-invalid={Boolean(errors.parking)}
            />
            <FieldError name="parking" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="areaM2">
              Área (m²)
            </label>
            <input
              id="areaM2"
              className={fieldClass}
              type="number"
              min={1}
              step="0.01"
              value={values.areaM2 || ""}
              onChange={(e) => set("areaM2", Number(e.target.value))}
              aria-invalid={Boolean(errors.areaM2)}
            />
            <FieldError name="areaM2" />
          </div>
          <div>
            <label className={labelClass} htmlFor="status">
              Status
            </label>
            <select
              id="status"
              className={fieldClass}
              value={values.status}
              onChange={(e) =>
                set("status", e.target.value as PropertyStatus)
              }
            >
              <option value="available">Disponível</option>
              <option value="draft">Rascunho</option>
              <option value="reserved">Reservado</option>
              <option value="sold">Vendido</option>
              <option value="rented">Alugado</option>
            </select>
            <FieldError name="status" />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm text-primary">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-secondary"
              />
              Destaque na home
            </label>
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="description">
            Descrição
          </label>
          <textarea
            id="description"
            className={`${fieldClass} min-h-[140px]`}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
          <FieldError name="description" />
        </div>

        <section>
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-texto">
            Fotos do imóvel
          </h2>
          <PhotoUploader
            propertyId={initial?.id}
            csrfToken={csrfToken}
            initialPhotos={photos}
            pendingPhotos={pending}
            onPhotosChange={(next) => {
              setPhotos(next);
              setDirty(true);
            }}
            onPendingChange={(next) => {
              setPending(next);
              setDirty(true);
            }}
          />
        </section>

        {error && (
          <p
            className="rounded-[5px] border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-linha pt-6">
          <button
            type="submit"
            className="btn btn-gold"
            disabled={saving}
          >
            {saving ? "Salvando..." : "Salvar e publicar"}
          </button>
          <button
            type="button"
            className="btn border border-linha bg-white text-primary"
            disabled={saving}
            onClick={() => void save("draft")}
          >
            Salvar Rascunho
          </button>
          <a
            href="/admin"
            className="btn border border-linha bg-white text-primary"
            onClick={onCancel}
          >
            Cancelar
          </a>
          {isEdit && (
            <button
              type="button"
              className="btn border border-danger/40 bg-white text-danger"
              disabled={saving}
              onClick={() => void onDelete()}
            >
              Excluir
            </button>
          )}
        </div>
      </form>

      <ListingPreview
        values={{
          title: values.title,
          slug: values.slug,
          description: values.description,
          type: values.type,
          purpose: values.purpose,
          price: values.price,
          neighborhood: values.neighborhood,
          city: values.city,
          bedrooms: values.bedrooms,
          bathrooms: values.bathrooms,
          parking: values.parking,
          areaM2: values.areaM2,
          status: values.status,
        }}
        photos={previewPhotos}
      />
      {confirmationDialog}
    </div>
  );
}
