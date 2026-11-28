"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { PROPERTY_STATUS_LABELS } from "@shared/constants";
import type { PropertyStatus } from "@shared/dto";
import { savePropertyStatus } from "@web/lib/api-client";

const OPTIONS: PropertyStatus[] = [
  "available",
  "draft",
  "reserved",
  "sold",
  "rented",
];

const PILL_CLASS: Record<PropertyStatus, string> = {
  available: "bg-status-available text-status-available-text",
  draft: "bg-status-draft text-status-draft-text",
  reserved: "bg-status-reserved text-status-reserved-text",
  sold: "bg-status-closed text-status-closed-text",
  rented: "bg-status-closed text-status-closed-text",
};

type Props = {
  propertyId: string;
  status: PropertyStatus;
  csrfToken: string;
  disabled?: boolean;
  onSave?: (status: PropertyStatus) => Promise<PropertyStatus>;
  onUpdated?: (status: PropertyStatus) => void;
};

export default function StatusPill({
  propertyId,
  status,
  csrfToken,
  disabled = false,
  onSave,
  onUpdated,
}: Props) {
  const [value, setValue] = useState<PropertyStatus>(status);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<"ok" | "err" | null>(null);
  const listId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setValue(status);
  }, [status]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  async function select(next: PropertyStatus) {
    if (saving || disabled) return;
    if (next === value) {
      setOpen(false);
      return;
    }
    const prev = value;
    setValue(next);
    setOpen(false);
    setSaving(true);
    setFeedback(null);
    try {
      const saved = onSave
        ? await onSave(next)
        : await savePropertyStatus(propertyId, next, csrfToken);
      setValue(saved);
      onUpdated?.(saved);
      setFeedback("ok");
    } catch (err) {
      setValue(prev);
      setFeedback("err");
      console.error(
        err instanceof Error ? err.message : "Falha ao atualizar status",
      );
    } finally {
      setSaving(false);
      window.setTimeout(() => setFeedback(null), 2200);
      btnRef.current?.focus();
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      setOpen(false);
      btnRef.current?.focus();
    }
    if (e.key === "ArrowDown" && !open) {
      e.preventDefault();
      setOpen(true);
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative inline-block text-left"
      onKeyDown={onKeyDown}
    >
      <button
        ref={btnRef}
        type="button"
        disabled={saving || disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Status: ${PROPERTY_STATUS_LABELS[value]}`}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex min-w-[7.5rem] items-center justify-between gap-2 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-60 ${PILL_CLASS[value]}`}
      >
        <span>{PROPERTY_STATUS_LABELS[value]}</span>
        <span aria-hidden="true" className="text-[10px] opacity-70">
          ▾
        </span>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Alterar status"
          className="absolute right-0 z-20 mt-1 min-w-[10rem] overflow-hidden rounded-card border border-linha bg-white py-1 shadow-card"
        >
          {OPTIONS.map((opt) => (
            <li key={opt} role="option" aria-selected={opt === value}>
              <button
                type="button"
                disabled={saving || disabled}
                className={`flex w-full px-3 py-2 text-left text-xs font-semibold hover:bg-background ${
                  opt === value ? "bg-background" : ""
                }`}
                onClick={() => void select(opt)}
              >
                <span
                  className={`rounded-full px-2.5 py-0.5 ${PILL_CLASS[opt]}`}
                >
                  {PROPERTY_STATUS_LABELS[opt]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {feedback === "ok" && "Status atualizado"}
        {feedback === "err" && "Erro ao atualizar status"}
      </span>
      {feedback === "ok" && (
        <span className="absolute -bottom-5 right-0 text-[10px] font-medium text-status-available-text">
          Salvo
        </span>
      )}
      {feedback === "err" && (
        <span className="absolute -bottom-5 right-0 text-[10px] font-medium text-danger">
          Erro
        </span>
      )}
    </div>
  );
}
