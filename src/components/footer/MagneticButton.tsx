import { useRef, type PointerEvent, type ReactNode } from "react";
import { SITE_ANIMATION } from "@/config/siteConfig";
import { ArrowUpRight } from "./parts";

export function MagneticButton({ href, children }: { href: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const place = (event: PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !fill.current) return;
    fill.current.style.left = `${event.clientX - rect.left}px`;
    fill.current.style.top = `${event.clientY - rect.top}px`;
  };
  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={(event) => {
        place(event);
        if (ref.current) ref.current.dataset["hover"] = "";
      }}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el || window.matchMedia("(pointer: coarse)").matches) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--tx",
          `${((event.clientX - (rect.left + rect.width / 2)) * SITE_ANIMATION.footer.magneticX).toFixed(1)}px`,
        );
        el.style.setProperty(
          "--ty",
          `${((event.clientY - (rect.top + rect.height / 2)) * SITE_ANIMATION.footer.magneticY).toFixed(1)}px`,
        );
      }}
      onPointerLeave={(event) => {
        place(event);
        if (!ref.current) return;
        delete ref.current.dataset["hover"];
        ref.current.style.setProperty("--tx", "0px");
        ref.current.style.setProperty("--ty", "0px");
      }}
      className="machines-mag group"
    >
      <span ref={fill} aria-hidden className="machines-mag-fill" />
      <span className="machines-mag-label">{children}</span>
      <span aria-hidden className="machines-mag-arrows">
        <ArrowUpRight className="machines-arrow-a" />
        <ArrowUpRight className="machines-arrow-b" />
      </span>
    </a>
  );
}
