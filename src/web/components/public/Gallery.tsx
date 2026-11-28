"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
};

type Props = {
  photos: GalleryPhoto[];
};

export default function Gallery({ photos }: Props) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const reduce = useReducedMotion();

  const current = photos[index] ?? photos[0];

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft")
        setIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, photos.length]);

  if (!photos.length || !current) {
    return (
      <div className="photo-stage aspect-[1.78] overflow-hidden rounded-lg bg-background-muted">
        <img
          src="/hero.webp"
          alt="Imagem ilustrativa"
          width={1200}
          height={675}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div>
      <figure className="m-0">
        <button
          type="button"
          className="photo-stage block aspect-[1.78] w-full overflow-hidden rounded-lg bg-background-muted p-0"
          onClick={() => setLightbox(true)}
          aria-label="Abrir galeria em tela cheia"
        >
          <motion.img
            key={current.id}
            src={current.src}
            alt={current.alt}
            width={1200}
            height={675}
            className="h-full w-full object-cover"
            initial={reduce ? false : { opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          />
        </button>
        <figcaption className="gallery-bar flex min-h-[45px] items-center justify-between py-2.5 text-[13px] text-texto">
          <span>
            {index + 1} / {photos.length}
          </span>
          {photos.length > 1 && (
            <span className="flex gap-2">
              <button
                type="button"
                className="h-[38px] w-11 rounded-[5px] border border-linha bg-white text-lg disabled:opacity-40"
                onClick={() =>
                  setIndex((i) => (i - 1 + photos.length) % photos.length)
                }
                aria-label="Foto anterior"
              >
                ←
              </button>
              <button
                type="button"
                className="h-[38px] w-11 rounded-[5px] border border-linha bg-white text-lg"
                onClick={() => setIndex((i) => (i + 1) % photos.length)}
                aria-label="Próxima foto"
              >
                →
              </button>
            </span>
          )}
        </figcaption>
      </figure>

      {photos.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Selecionar foto">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              aria-current={i === index}
              className={`aspect-[1.42] w-20 rounded-md border-2 bg-background p-0.5 ${
                i === index ? "border-accent" : "border-transparent"
              }`}
              onClick={() => setIndex(i)}
            >
              <img
                src={photo.src}
                alt=""
                width={80}
                height={56}
                loading="lazy"
                className="h-full w-full rounded-[3px] object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-primary/95 p-4"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Lightbox da galeria"
            onClick={() => setLightbox(false)}
          >
            <button
              type="button"
              className="absolute right-4 top-4 rounded-[5px] border border-white/30 px-3 py-2 text-white"
              onClick={() => setLightbox(false)}
            >
              Fechar
            </button>
            <motion.img
              key={`lb-${current.id}`}
              src={current.src}
              alt={current.alt}
              className="max-h-[85vh] max-w-[92vw] object-contain"
              initial={reduce ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-[5px] border border-white/30 px-3 py-2 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i - 1 + photos.length) % photos.length);
                  }}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-[5px] border border-white/30 px-3 py-2 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i + 1) % photos.length);
                  }}
                >
                  →
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
