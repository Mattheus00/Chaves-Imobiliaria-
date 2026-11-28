"use client";

import { motion, useReducedMotion } from "motion/react";
import type { PropertyPurpose, PropertyStatus, PropertyType } from "@shared/dto";
import { formatArea, formatPrice, mediaUrl } from "@web/lib/format";
import FeaturedToggle from "./FeaturedToggle";
import PropertyActions, { type PropertyStatusAction } from "./PropertyActions";
import StatusPill from "./StatusPill";
import { AreaIcon, BathIcon, BedIcon } from "./icons";

export type AdminListItem = {
  id: string;
  title: string;
  slug: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  areaM2: number;
  status: PropertyStatus;
  featured: boolean;
  coverKey: string | null;
  photoCount: number;
};

type Props = {
  item: AdminListItem;
  csrfToken: string;
  index?: number;
  savingStatus: boolean;
  onSaveStatus: (status: PropertyStatus) => Promise<PropertyStatus>;
  statusAction?: PropertyStatusAction;
  onFeaturedChange: (id: string, featured: boolean) => void;
};

export default function PropertyRow({
  item,
  csrfToken,
  index = 0,
  savingStatus,
  onSaveStatus,
  statusAction,
  onFeaturedChange,
}: Props) {
  const reduce = useReducedMotion();
  const cover = item.coverKey ? mediaUrl(item.coverKey) : "/hero.webp";

  return (
    <motion.article
      className="rounded-card border border-linha bg-white p-3 shadow-card sm:p-4"
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
      whileHover={reduce ? undefined : { y: -2 }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <a
          href={`/admin/imoveis/${item.id}`}
          className="relative shrink-0 overflow-hidden rounded-[6px] bg-background-muted"
        >
          <img
            src={cover}
            alt={`Capa de ${item.title}`}
            width={120}
            height={90}
            className="h-[90px] w-[120px] object-cover"
            loading="lazy"
          />
          <span className="absolute bottom-1.5 left-1.5 rounded bg-primary/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {item.photoCount} {item.photoCount === 1 ? "foto" : "fotos"}
          </span>
        </a>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-serif text-xl leading-tight text-primary sm:text-2xl">
            {item.title}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-texto">
            <span>{item.neighborhood}</span>
            {item.featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded bg-secondary/25 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Destaque
                </span>
              </>
            )}
          </p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-texto">
            <span className="inline-flex items-center gap-1.5">
              <BedIcon />
              {item.bedrooms}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BathIcon />
              {item.bathrooms}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AreaIcon />
              {formatArea(item.areaM2)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <p className="text-base font-semibold text-primary">
            {formatPrice(item.price, item.purpose)}
          </p>
          <StatusPill
            propertyId={item.id}
            status={item.status}
            csrfToken={csrfToken}
            disabled={savingStatus}
            onSave={onSaveStatus}
          />
        </div>

        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
          <FeaturedToggle
            propertyId={item.id}
            featured={item.featured}
            csrfToken={csrfToken}
            onUpdated={(featured) => onFeaturedChange(item.id, featured)}
          />
          <PropertyActions
            item={item}
            savingStatus={savingStatus}
            statusAction={statusAction}
          />
        </div>
      </div>
    </motion.article>
  );
}
