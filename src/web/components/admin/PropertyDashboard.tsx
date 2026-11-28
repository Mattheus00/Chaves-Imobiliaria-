"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROPERTY_STATUS_LABELS, PROPERTY_TYPES } from "@shared/constants";
import type { PropertyStatus, PropertyType } from "@shared/dto";
import { savePropertyStatus } from "@web/lib/api-client";
import { typeLabel } from "@web/lib/format";
import { useConfirmation } from "@web/components/ui/ConfirmDialog";
import Tooltip from "@web/components/ui/Tooltip";
import AdminFrame from "./AdminFrame";
import type { PropertyStatusAction } from "./PropertyActions";
import PropertyGridCard from "./PropertyGridCard";
import PropertyRow, { type AdminListItem } from "./PropertyRow";
import StatCard from "./StatCard";
import { GridIcon, ListIcon, SearchIcon } from "./icons";

type Props = {
  items: AdminListItem[];
  csrfToken: string;
};

const PAGE_SIZE = 20;
const SECTIONS = [
  { id: "all", label: "Todos os imóveis" },
  { id: "rentals", label: "Aluguéis" },
] as const;

type Section = (typeof SECTIONS)[number]["id"];
type RentalStatus = "" | "rented" | "available";
type ViewMode = "list" | "grid";

function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function PropertyDashboard({ items, csrfToken }: Props) {
  const [rows, setRows] = useState(items);
  const [section, setSection] = useState<Section>("all");
  const [q, setQ] = useState("");
  const [type, setType] = useState<"" | PropertyType>("");
  const [status, setStatus] = useState<"" | PropertyStatus>("");
  const [rentalStatus, setRentalStatus] = useState<RentalStatus>("");
  const [view, setView] = useState<ViewMode>("list");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const pendingStatusIds = useRef(new Set<string>());
  const [savingStatusIds, setSavingStatusIds] = useState(() => new Set<string>());
  const [statusNotice, setStatusNotice] = useState<{
    section: Section;
    message: string;
    error?: boolean;
  } | null>(null);
  const debouncedQ = useDebounced(q);
  const isRentals = section === "rentals";
  const notice = statusNotice?.section === section ? statusNotice : null;
  const { confirmAction, confirmationDialog } = useConfirmation();

  useEffect(() => {
    setRows(items);
  }, [items]);

  const { rentalRows, rentalFilters } = useMemo(() => {
    const rentalRows = rows.filter(
      (item) => item.purpose === "aluguel" || item.status === "rented",
    );
    const rentalFilters = [
      { status: "", label: "Todos os aluguéis", count: rentalRows.length },
      {
        status: "rented",
        label: "Alugados",
        count: rentalRows.filter((item) => item.status === "rented").length,
      },
      {
        status: "available",
        label: "Disponíveis para alugar",
        count: rentalRows.filter((item) => item.status === "available").length,
      },
    ] as const;
    return { rentalRows, rentalFilters };
  }, [rows]);

  const sectionRows = isRentals ? rentalRows : rows;
  const activeStatus = isRentals ? rentalStatus : status;
  const filtered = useMemo(() => {
    const term = debouncedQ.trim().toLowerCase();
    return sectionRows.filter((item) => {
      if (type && item.type !== type) return false;
      if (activeStatus && item.status !== activeStatus) return false;
      if (!term) return true;
      return (
        item.title.toLowerCase().includes(term) ||
        item.neighborhood.toLowerCase().includes(term) ||
        item.slug.toLowerCase().includes(term)
      );
    });
  }, [sectionRows, debouncedQ, type, activeStatus]);

  const shown = filtered.slice(0, visible);
  const hasMore = filtered.length > visible;
  const PropertyCard = view === "list" ? PropertyRow : PropertyGridCard;

  async function saveStatus(id: string, next: PropertyStatus) {
    const pending = pendingStatusIds.current;
    if (pending.has(id)) {
      throw new Error("O status deste imóvel já está sendo atualizado.");
    }

    pending.add(id);
    setSavingStatusIds(new Set(pending));
    try {
      const status = await savePropertyStatus(id, next, csrfToken);
      setRows((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item)),
      );
      return status;
    } finally {
      pending.delete(id);
      setSavingStatusIds(new Set(pending));
    }
  }

  async function confirmStatus(
    item: AdminListItem,
    next: PropertyStatusAction["status"],
  ) {
    if (item.status === next || pendingStatusIds.current.has(item.id)) return;
    const label = PROPERTY_STATUS_LABELS[next].toLowerCase();
    const title = next === "sold" ? "Confirmar venda" : "Confirmar aluguel";
    const confirmed = await confirmAction({
      title,
      message: `Ao marcar “${item.title}” como ${label}, ele sai do catálogo público.`,
      confirmLabel: title,
    });
    if (!confirmed) return;

    setStatusNotice(null);
    try {
      await saveStatus(item.id, next);
      setStatusNotice({ section, message: `“${item.title}” foi marcado como ${label}.` });
    } catch {
      setStatusNotice({
        section,
        message: `Não foi possível marcar “${item.title}” como ${label}. Tente novamente.`,
        error: true,
      });
    }
  }

  function onFeaturedChange(id: string, featured: boolean) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, featured } : r)),
    );
  }

  const field =
    "rounded-[5px] border border-linha bg-white px-3 py-2.5 text-sm text-primary";

  const navigation = SECTIONS.map(({ id, label }) => (
    <button
      key={id}
      type="button"
      aria-pressed={section === id}
      onClick={() => {
        setSection(id);
        setVisible(PAGE_SIZE);
      }}
      className={`min-h-11 whitespace-nowrap rounded-[5px] px-3 py-2 text-sm font-semibold transition ${
        section === id
          ? "bg-white/10 text-secondary-soft"
          : "text-white/80 hover:bg-white/10 hover:text-white"
      }`}
    >
      {label}
    </button>
  ));

  return (
    <AdminFrame navigation={navigation}>
      <h1 className="sr-only">Imóveis</h1>
      <div className="space-y-8">
        {isRentals ? (
          <div
            className="grid gap-3 sm:grid-cols-3"
            role="group"
            aria-label="Filtrar aluguéis por status"
          >
            {rentalFilters.map(({ status: option, label, count }) => (
              <button
                key={option}
                type="button"
                aria-pressed={rentalStatus === option}
                onClick={() => {
                  setRentalStatus(option);
                  setVisible(PAGE_SIZE);
                }}
                className={`flex items-center justify-between gap-3 rounded-card border p-4 text-left text-sm font-semibold text-primary transition hover:border-accent ${
                  rentalStatus === option ? "border-accent bg-secondary/15" : "border-linha bg-white"
                }`}
              >
                <span>{label}</span>
                <span className="text-2xl tabular-nums">{count}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total de Imóveis" value={rows.length} index={0} />
            <StatCard
              label="Disponíveis"
              value={rows.filter((item) => item.status === "available").length}
              index={1}
            />
            <StatCard
              label="Rascunhos"
              value={rows.filter((item) => item.status === "draft").length}
              index={2}
            />
            <StatCard
              label="Em Destaque"
              value={rows.filter((item) => item.featured).length}
              index={3}
            />
          </div>
        )}

        <p
          role="status"
          className={
            notice
              ? `rounded-[5px] border px-3 py-2 text-sm ${
                  notice.error
                    ? "border-danger/30 bg-danger-soft text-danger"
                    : "border-status-available bg-status-available text-status-available-text"
                }`
              : "sr-only"
          }
        >
          {notice?.message}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Buscar imóveis</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Buscar por título, bairro ou slug…"
              className={`${field} w-full pl-9`}
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="filter-type">
              Tipo
            </label>
            <select
              id="filter-type"
              className={field}
              value={type}
              onChange={(e) => {
                setType(e.target.value as "" | PropertyType);
                setVisible(PAGE_SIZE);
              }}
            >
              <option value="">Todos os tipos</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {typeLabel(t)}
                </option>
              ))}
            </select>

            {!isRentals && (
              <>
                <label className="sr-only" htmlFor="filter-status">
                  Status
                </label>
                <select
                  id="filter-status"
                  className={field}
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as "" | PropertyStatus);
                    setVisible(PAGE_SIZE);
                  }}
                >
                  <option value="">Todos os status</option>
                  <option value="available">Disponível</option>
                  <option value="draft">Rascunho</option>
                  <option value="reserved">Reservado</option>
                  <option value="sold">Vendido</option>
                  <option value="rented">Alugado</option>
                </select>
              </>
            )}

            <div
              className="inline-flex overflow-hidden rounded-[5px] border border-linha bg-white"
              role="group"
              aria-label="Modo de visualização"
            >
              <Tooltip label="Exibir imóveis em lista">
                {(trigger) => (
                  <button
                    {...trigger}
                    type="button"
                    aria-pressed={view === "list"}
                    aria-label="Vista em lista"
                    className={`px-3 py-2.5 ${
                      view === "list" ? "bg-background text-primary" : "text-texto"
                    }`}
                    onClick={() => setView("list")}
                  >
                    <ListIcon />
                  </button>
                )}
              </Tooltip>
              <Tooltip label="Exibir imóveis em grade">
                {(trigger) => (
                  <button
                    {...trigger}
                    type="button"
                    aria-pressed={view === "grid"}
                    aria-label="Vista em grade"
                    className={`border-l border-linha px-3 py-2.5 ${
                      view === "grid" ? "bg-background text-primary" : "text-texto"
                    }`}
                    onClick={() => setView("grid")}
                  >
                    <GridIcon />
                  </button>
                )}
              </Tooltip>
            </div>
          </div>

          <a href="/admin/imoveis/novo" className="btn btn-gold sm:ml-auto">
            + Novo imóvel
          </a>
        </div>

        {!shown.length ? (
          <div className="rounded-card border border-linha bg-white px-6 py-16 text-center shadow-card">
            <p className="font-serif text-2xl text-primary">
              Nenhum imóvel encontrado
            </p>
            {!isRentals && (
              <>
                <p className="mt-2 text-sm text-texto">
                  Ajuste os filtros ou cadastre um novo anúncio.
                </p>
                <a href="/admin/imoveis/novo" className="btn btn-gold mt-6">
                  + Cadastrar imóvel
                </a>
              </>
            )}
          </div>
        ) : (
          <div
            className={view === "list"
              ? "space-y-3"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}
          >
            {shown.map((item, index) => {
              const next = isRentals ? "rented" : item.purpose === "venda" ? "sold" : undefined;
              const statusAction: PropertyStatusAction | undefined = next
                ? { status: next, onConfirm: () => void confirmStatus(item, next) }
                : undefined;
              return (
                <PropertyCard
                  key={item.id}
                  item={item}
                  csrfToken={csrfToken}
                  index={index}
                  savingStatus={savingStatusIds.has(item.id)}
                  onSaveStatus={(status) => saveStatus(item.id, status)}
                  statusAction={statusAction}
                  onFeaturedChange={onFeaturedChange}
                />
              );
            })}
          </div>
        )}

        {hasMore && (
          <div className="flex justify-center">
            <button
              type="button"
              className="btn border border-linha bg-white text-primary"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
            >
              Carregar mais
            </button>
          </div>
        )}
        {confirmationDialog}
      </div>
    </AdminFrame>
  );
}
