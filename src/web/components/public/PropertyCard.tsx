"use client";

import MotionCard from "./MotionCard";
import { formatPrice, mediaUrl, propertyTag, specsLine } from "@web/lib/format";
import type {
  PropertyPurpose,
  PropertyType,
} from "@shared/dto";

export type PropertyCardData = {
  title: string;
  slug?: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaM2: number;
  coverKey?: string | null;
  coverUrl?: string | null;
  href?: string;
};

type Props = {
  property: PropertyCardData;
  index?: number;
  /** Quando false, renderiza como bloco estático (prévia admin). */
  interactive?: boolean;
};

/**
 * Versão React do PropertyCard.astro — manter visual alinhado.
 */
export default function PropertyCard({
  property,
  index = 0,
  interactive = true,
}: Props) {
  const imgSrc =
    property.coverUrl ||
    (property.coverKey ? mediaUrl(property.coverKey) : "/hero.webp");
  const href = property.href ?? (property.slug ? `/imoveis/${property.slug}` : "#");

  const body = (
    <>
      <span className="frame relative block aspect-[1.49] overflow-hidden rounded-[5px] bg-background-muted">
        <img
          src={imgSrc}
          alt={`Foto de ${property.title || "imóvel"}`}
          width={640}
          height={430}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-transform duration-400 ${
            interactive ? "group-hover:scale-[1.035]" : ""
          }`}
        />
        <span className="tag absolute left-3 top-3 rounded-[3px] bg-primary px-2.5 py-1 text-[11px] font-semibold text-white">
          {propertyTag(property)}
        </span>
      </span>
      <strong className="cardtitle mt-4 mb-1.5 block font-serif text-[clamp(24px,2.3vw,39px)] font-normal leading-[1.12] tracking-tight">
        {property.title || "Título do imóvel"}
      </strong>
      <span className="spec block text-sm text-texto">{specsLine(property)}</span>
      <span className="price mt-3.5 flex items-center justify-between border-t border-linha pt-3 font-semibold">
        <span>
          {property.price > 0
            ? formatPrice(property.price, property.purpose)
            : "R$ —"}
        </span>
        <i
          className={`not-italic rounded-full border border-linha px-2 py-1.5 text-sm transition ${
            interactive
              ? "group-hover:border-secondary group-hover:bg-secondary"
              : ""
          }`}
          aria-hidden="true"
        >
          →
        </i>
      </span>
    </>
  );

  return (
    <MotionCard index={index} className="h-full">
      {interactive ? (
        <a
          className="card group block text-left text-inherit no-underline"
          href={href}
        >
          {body}
        </a>
      ) : (
        <div className="card block text-left text-inherit">{body}</div>
      )}
    </MotionCard>
  );
}
