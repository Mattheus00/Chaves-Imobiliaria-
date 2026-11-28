"use client";

import { useState } from "react";
import { apiClient, ApiClientError } from "@web/lib/api-client";
import Tooltip from "@web/components/ui/Tooltip";
import { StarIcon } from "./icons";

type Props = {
  propertyId: string;
  featured: boolean;
  csrfToken: string;
  onUpdated?: (featured: boolean) => void;
};

export default function FeaturedToggle({
  propertyId,
  featured,
  csrfToken,
  onUpdated,
}: Props) {
  const [value, setValue] = useState(featured);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    const next = !value;
    setValue(next);
    setSaving(true);
    try {
      await apiClient.patchJson(`/api/admin/properties/${propertyId}/featured`, {
        featured: next,
        csrfToken,
      });
      onUpdated?.(next);
    } catch (err) {
      setValue(!next);
      console.error(
        err instanceof ApiClientError
          ? err.message
          : "Falha ao atualizar destaque",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Tooltip label={value ? "Remover da vitrine da página inicial" : "Destacar na página inicial"}>
      {(trigger) => (
        <button
          {...trigger}
          type="button"
          disabled={saving}
          onClick={() => void toggle()}
          aria-pressed={value}
          aria-label={value ? "Remover destaque" : "Marcar como destaque"}
          className={`rounded-full p-1.5 transition hover:bg-background disabled:opacity-50 ${
            value ? "text-secondary" : "text-linha hover:text-secondary"
          }`}
        >
          <StarIcon filled={value} className="h-5 w-5" />
        </button>
      )}
    </Tooltip>
  );
}
