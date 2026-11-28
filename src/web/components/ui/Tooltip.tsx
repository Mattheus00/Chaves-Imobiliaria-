import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

type TriggerProps = {
  "aria-describedby": string;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerDown: () => void;
};

type Props = {
  label: string;
  children: (triggerProps: TriggerProps) => ReactNode;
};

export default function Tooltip({ label, children }: Props) {
  const id = useId();
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const dismissTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(dismissTimer.current), []);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    function place() {
      if (!trigger || !tooltip) return;
      const anchor = trigger.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = tooltip;
      const gap = 6;
      const inset = 8;
      const left = Math.max(inset, Math.min(
        anchor.left + (anchor.width - width) / 2,
        window.innerWidth - width - inset,
      ));
      const top = anchor.bottom + gap + height <= window.innerHeight - inset
        ? Math.max(inset, anchor.bottom + gap)
        : Math.max(inset, anchor.top - height - gap);
      setPosition({ left, top });
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setTrigger(null);
    }

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("keydown", onEscape);
    };
  }, [trigger, label]);

  function show(target: HTMLElement) {
    window.clearTimeout(dismissTimer.current);
    if (trigger === target) return;
    setPosition(null);
    setTrigger(target);
  }

  function hide() {
    window.clearTimeout(dismissTimer.current);
    setTrigger(null);
  }

  function scheduleHide() {
    if (trigger?.matches(":focus-visible")) return;
    dismissTimer.current = window.setTimeout(hide, 120);
  }

  return (
    <>
      {children({
        "aria-describedby": id,
        onFocus: (event) => {
          if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget);
        },
        onBlur: hide,
        onPointerEnter: (event) => {
          if (event.pointerType !== "touch") show(event.currentTarget);
        },
        onPointerLeave: scheduleHide,
        onPointerDown: hide,
      })}
      {trigger ? createPortal(
        <span
          id={id}
          ref={tooltipRef}
          role="tooltip"
          onPointerEnter={() => window.clearTimeout(dismissTimer.current)}
          onPointerLeave={scheduleHide}
          className="fixed z-50 w-max max-w-[calc(100vw-1rem)] rounded-[5px] bg-primary px-2.5 py-1.5 text-xs font-medium text-white shadow-card"
          style={position ?? { left: 0, top: 0, visibility: "hidden" }}
        >
          {label}
        </span>,
        document.body,
      ) : <span id={id} hidden>{label}</span>}
    </>
  );
}
