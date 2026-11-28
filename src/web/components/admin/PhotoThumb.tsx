"use client";

import { useRef, type DragEvent, type KeyboardEvent } from "react";
import Tooltip from "@web/components/ui/Tooltip";
import { StarIcon, TrashIcon } from "./icons";

export type ThumbPhoto = {
  id: string;
  url: string;
  isCover: boolean;
  pending?: boolean;
  progress?: "pending" | "converting" | "uploading" | "done" | "error";
  error?: string;
};

type Props = {
  photo: ThumbPhoto;
  index: number;
  total: number;
  disabled?: boolean;
  onSetCover: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (from: number, to: number) => void;
};

export default function PhotoThumb({
  photo,
  index,
  total,
  disabled,
  onSetCover,
  onRemove,
  onMove,
}: Props) {
  const dragRef = useRef<HTMLLIElement>(null);

  function onDragStart(e: DragEvent) {
    e.dataTransfer.setData("text/plain", String(index));
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    const from = Number(e.dataTransfer.getData("text/plain"));
    if (!Number.isNaN(from) && from !== index) onMove(from, index);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.target !== e.currentTarget || disabled) return;
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      onMove(index, index - 1);
    }
    if (e.key === "ArrowRight" && index < total - 1) {
      e.preventDefault();
      onMove(index, index + 1);
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSetCover(photo.id);
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove(photo.id);
    }
  }

  const progressLabel =
    photo.progress === "converting"
      ? "Convertendo…"
      : photo.progress === "uploading"
        ? "Enviando…"
        : photo.progress === "error"
          ? photo.error || "Erro"
          : null;

  return (
    <li
      ref={dragRef}
      draggable={!disabled}
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      onKeyDown={onKeyDown}
      tabIndex={0}
      aria-label={`${photo.isCover ? "Capa: " : ""}Foto ${index + 1} de ${total}. Arraste para reordenar, Enter para capa, Delete para excluir.`}
      className={`relative aspect-square overflow-hidden rounded-[6px] border border-linha bg-background-muted outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        disabled ? "opacity-70" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <Tooltip label={photo.isCover ? "Capa do anúncio" : "Usar esta foto como capa"}>
        {(trigger) => (
          <button
            {...trigger}
            type="button"
            className="absolute inset-0 block h-full w-full"
            onClick={() => onSetCover(photo.id)}
            disabled={disabled || photo.isCover}
            aria-label={photo.isCover ? "Foto de capa" : "Definir como capa"}
          >
            <img
              src={photo.url}
              alt=""
              className="h-full w-full object-cover"
              draggable={false}
            />
          </button>
        )}
      </Tooltip>

      {photo.isCover && (
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-primary">
          <StarIcon className="h-3 w-3" filled />
          Capa
        </span>
      )}

      <Tooltip label="Remover esta foto">
        {(trigger) => (
          <button
            {...trigger}
            type="button"
            className="absolute right-1.5 top-1.5 rounded-full bg-white/95 p-1.5 text-danger shadow-card hover:bg-danger-soft"
            onClick={() => onRemove(photo.id)}
            disabled={disabled}
            aria-label="Excluir foto"
          >
            <TrashIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </Tooltip>

      {progressLabel && (
        <span
          className={`absolute inset-x-0 bottom-0 bg-primary/80 px-1 py-0.5 text-center text-[10px] text-white ${
            photo.progress === "error" ? "bg-danger/90" : ""
          }`}
        >
          {progressLabel}
        </span>
      )}
    </li>
  );
}
