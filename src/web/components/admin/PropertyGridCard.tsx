"use client";

import { motion, useReducedMotion } from "motion/react";
import type { PropertyStatus } from "@shared/dto";
import { formatArea, formatPrice, mediaUrl } from "@web/lib/format";
import FeaturedToggle from "./FeaturedToggle";
import PropertyActions, { type PropertyStatusAction } from "./PropertyActions";
import StatusPill from "./StatusPill";
import type { AdminListItem } from "./PropertyRow";
import { AreaIcon, BathIcon, BedIcon } from "./icons";

type Props = {
  item: AdminListItem;
  csrfToken: string;
  index?: number;
  savingStatus: boolean;
  onSaveStatus: (status: PropertyStatus) => Promise<PropertyStatus>;
  statusAction?: PropertyStatusAction;
  onFeaturedChange: (id: string, featured: boolean) => void;
};

export default function PropertyGridCard({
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
      className="flex h-full flex-col overflow-hidden rounded-card border border-linha bg-white shadow-card"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
      whileHover={reduce ? undefined : { y: -3 }}
    >
      <div className="relative aspect-[1.4] overflow-hidden bg-background-muted">
        <a href={`/admin/imoveis/${item.id}`} className="block h-full w-full">
          <img
            src={cover}
            alt={`Capa de ${item.title}`}
            width={480}
            height={340}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </a>
        <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-primary/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">
          {item.photoCount} {item.photoCount === 1 ? "foto" : "fotos"}
        </span>
        <span className="absolute right-2 top-2 z-10 rounded-full bg-white/90 shadow-card">
          <FeaturedToggle
            propertyId={item.id}
            featured={item.featured}
            csrfToken={csrfToken}
            onUpdated={(featured) => onFeaturedChange(item.id, featured)}
          />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="font-serif text-xl leading-tight text-primary">
            {item.title}
          </h2>
          <p className="mt-1 text-sm text-texto">
            {item.neighborhood}
            {item.featured ? " · Destaque" : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm text-texto">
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

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-linha pt-3">
          <p className="font-semibold text-primary">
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

        <PropertyActions
          item={item}
          savingStatus={savingStatus}
          statusAction={statusAction}
        />
      </div>
    </motion.article>
  );
}
