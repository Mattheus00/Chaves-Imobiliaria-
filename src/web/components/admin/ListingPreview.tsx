"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PROPERTY_STATUS_LABELS } from "@shared/constants";
import type {
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@shared/dto";
import PropertyCard from "@web/components/public/PropertyCard.tsx";
import {
  formatArea,
  formatPrice,
  statusLabel,
} from "@web/lib/format";
import { AreaIcon, BathIcon, BedIcon, CarIcon, PinIcon } from "./icons";

export type PreviewValues = {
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
};

export type PreviewPhoto = {
  id: string;
  url: string;
  isCover: boolean;
};

type Props = {
  values: PreviewValues;
  photos: PreviewPhoto[];
};

export default function ListingPreview({ values, photos }: Props) {
  const reduce = useReducedMotion();
  const sorted = [...photos].sort((a, b) => Number(b.isCover) - Number(a.isCover));
  const [index, setIndex] = useState(0);
  const isDraft = values.status === "draft";

  useEffect(() => {
    setIndex(0);
  }, [photos.length, photos[0]?.id]);

  const current = sorted[index] ?? sorted[0];
  const coverUrl = current?.url ?? sorted.find((p) => p.isCover)?.url ?? null;

  function prev() {
    if (!sorted.length) return;
    setIndex((i) => (i - 1 + sorted.length) % sorted.length);
  }

  function next() {
    if (!sorted.length) return;
    setIndex((i) => (i + 1) % sorted.length);
  }

  const excerpt =
    values.description.trim().length > 140
      ? `${values.description.trim().slice(0, 140)}…`
      : values.description.trim();

  const siteHref = values.slug
    ? `/imoveis/${values.slug}`
    : "#";

  return (
    <aside className="rounded-card border border-linha bg-white p-5 shadow-card lg:sticky lg:top-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-primary">
            Prévia do anúncio (preview)
          </h2>
          <p className="mt-1 text-sm text-texto">
            Veja como o imóvel será exibido no site
          </p>
        </div>
        {isDraft && (
          <span className="shrink-0 rounded-full bg-status-draft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-status-draft-text">
            Rascunho
          </span>
        )}
      </div>

      <div className="relative mb-4 overflow-hidden rounded-[6px] bg-background-muted">
        <div className="aspect-[1.49]">
          <motion.img
            key={current?.id || "empty"}
            src={coverUrl || "/hero.webp"}
            alt={values.title ? `Prévia de ${values.title}` : "Prévia do imóvel"}
            className="h-full w-full object-cover"
            initial={reduce ? false : { opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
        </div>
        {sorted.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-linha bg-white/95 text-primary"
              onClick={prev}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Próxima foto"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-linha bg-white/95 text-primary"
              onClick={next}
            >
              ›
            </button>
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
              {sorted.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Ir para foto ${i + 1}`}
                  aria-current={i === index}
                  className={`h-1.5 w-1.5 rounded-full ${
                    i === index ? "bg-secondary" : "bg-white/70"
                  }`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <h3 className="font-serif text-[clamp(22px,2vw,28px)] leading-tight text-primary">
        {values.title || "Título do imóvel"}
      </h3>
      <p className="mt-2 text-lg font-semibold text-primary">
        {values.price > 0
          ? formatPrice(values.price, values.purpose)
          : "R$ —"}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-texto">
        <PinIcon />
        {[values.neighborhood, values.city].filter(Boolean).join(", ") ||
          "Bairro, Cidade"}
      </p>

      <div className="mt-3 flex flex-wrap gap-3 text-sm text-texto">
        <span className="inline-flex items-center gap-1.5">
          <BedIcon /> {values.bedrooms}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <BathIcon /> {values.bathrooms}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CarIcon /> {values.parking}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AreaIcon /> {values.areaM2 > 0 ? formatArea(values.areaM2) : "— m²"}
        </span>
      </div>

      {excerpt && (
        <p className="mt-3 text-sm leading-relaxed text-texto">{excerpt}</p>
      )}

      <p className="mt-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            values.status === "available"
              ? "bg-status-available text-status-available-text"
              : values.status === "reserved"
                ? "bg-status-reserved text-status-reserved-text"
                : values.status === "draft"
                  ? "bg-status-draft text-status-draft-text"
                  : "bg-status-closed text-status-closed-text"
          }`}
        >
          {statusLabel(values.status) || PROPERTY_STATUS_LABELS[values.status]}
        </span>
      </p>

      <div className="mt-5 border-t border-linha pt-5">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-texto">
          Como no site
        </p>
        <PropertyCard
          interactive={false}
          property={{
            title: values.title,
            type: values.type,
            purpose: values.purpose,
            price: values.price,
            bedrooms: values.bedrooms,
            bathrooms: values.bathrooms,
            areaM2: values.areaM2,
            coverUrl,
          }}
        />
      </div>

      <a
        href={isDraft || !values.slug ? undefined : siteHref}
        className={`btn mt-5 w-full border border-linha bg-white text-primary ${
          isDraft || !values.slug ? "pointer-events-none opacity-60" : ""
        }`}
        target="_blank"
        rel="noopener"
        aria-disabled={isDraft || !values.slug}
        onClick={(e) => {
          if (isDraft || !values.slug) e.preventDefault();
        }}
      >
        Ver no site {isDraft ? "(modo rascunho)" : ""}
      </a>
    </aside>
  );
}
