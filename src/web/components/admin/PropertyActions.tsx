import { PROPERTY_STATUS_LABELS } from "@shared/constants";
import Tooltip from "@web/components/ui/Tooltip";
import type { AdminListItem } from "./PropertyRow";

export type PropertyStatusAction = {
  status: "rented" | "sold";
  onConfirm: () => void;
};

type Props = {
  item: Pick<AdminListItem, "id" | "slug" | "status">;
  savingStatus: boolean;
  statusAction?: PropertyStatusAction;
};

export default function PropertyActions({ item, savingStatus, statusAction }: Props) {
  const confirmed = item.status === statusAction?.status;
  const linkClass = "underline underline-offset-4 hover:text-accent";
  const publicUrl = `/imoveis/${item.slug}`;
  const actionLabel = statusAction ? PROPERTY_STATUS_LABELS[statusAction.status] : "";
  const actionHint = confirmed
    ? `Imóvel já ${actionLabel.toLowerCase()}`
    : statusAction?.status === "sold"
      ? "Confirmar a venda deste imóvel"
      : "Confirmar a locação deste imóvel";

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {!statusAction && (
        <a className={linkClass} href={publicUrl} target="_blank" rel="noopener">
          Prévia
        </a>
      )}
      <a className={linkClass} href={`/admin/imoveis/${item.id}`}>
        Editar
      </a>
      {statusAction ? (
        <Tooltip label={actionHint}>
          {(trigger) => (
            <button
              {...trigger}
              type="button"
              disabled={confirmed || savingStatus}
              onClick={statusAction.onConfirm}
              className="rounded-[5px] bg-secondary px-3 py-1.5 font-semibold text-primary hover:bg-secondary-hover disabled:bg-background-muted disabled:text-texto"
            >
              {savingStatus && !confirmed ? "Salvando…" : actionLabel}
            </button>
          )}
        </Tooltip>
      ) : (
        <a className={linkClass} href={publicUrl} target="_blank" rel="noopener">
          Ver
        </a>
      )}
    </div>
  );
}
