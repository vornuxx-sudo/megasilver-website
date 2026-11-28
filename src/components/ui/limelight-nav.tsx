import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
} from "react";
import { SITE_ANIMATION } from "@/config/siteConfig";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type NavItem = {
  id: string;
  icon: ReactElement<{ className?: string }>;
  label: string;
  to?: "/" | "/catalog" | "/wishlist" | "/account";
  onClick?: () => void;
  count?: number;
};

type LimelightNavProps = {
  items: NavItem[];
  activeId?: string;
  className?: string;
  label?: string;
};

/** Route-controlled navigation: the spotlight follows the current page, not the last click. */
export function LimelightNav({
  items,
  activeId,
  className,
  label = "Store navigation",
}: LimelightNavProps) {
  const navRef = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<number | null>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const active = Array.from(nav.querySelectorAll<HTMLElement>("[data-nav-id]")).find(
        (element) => element.dataset["navId"] === activeId,
      );
      setPosition(active ? active.offsetLeft + active.offsetWidth / 2 : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeId, items]);

  if (!items.length) return null;

  return (
    <nav
      ref={navRef}
      aria-label={label}
      style={
        {
          "--nav-spot-duration": `${SITE_ANIMATION.navigation.spotlightDuration}ms`,
          "--nav-fade-duration": `${SITE_ANIMATION.navigation.fadeDuration}ms`,
        } as CSSProperties
      }
      className={cn(
        "limelight-nav relative inline-flex h-14 items-center rounded-lg border border-nav-border bg-nav-background px-2 text-nav-foreground",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const contents = (
          <>
            {cloneElement(item.icon, { className: "size-5" })}
            {Boolean(item.count) && (
              <span className="absolute right-1 top-2 rounded-full bg-nav-light px-1 text-[9px] text-nav-background">
                {item.count}
              </span>
            )}
          </>
        );
        const classes = cn(
          "limelight-item relative z-20 h-14 w-14 shrink-0 rounded-none p-0 hover:bg-transparent hover:text-nav-foreground [&_svg]:size-5",
          active ? "opacity-100" : "opacity-70 hover:opacity-100",
        );
        return (
          <div
            key={item.id}
            data-nav-id={item.id}
            className="relative h-14 w-14 shrink-0"
            title={item.label}
          >
            {item.to ? (
              <Button asChild variant="ghost" className={classes}>
                <Link
                  to={item.to}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={item.onClick}
                >
                  {contents}
                </Link>
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                className={classes}
                aria-label={item.label}
                onClick={item.onClick}
              >
                {contents}
              </Button>
            )}
          </div>
        );
      })}
      <div
        aria-hidden="true"
        className="limelight-spot pointer-events-none absolute top-0 z-10"
        style={{ left: position ?? 0, opacity: position === null ? 0 : 1 }}
      >
        <div className="limelight-beam" />
      </div>
    </nav>
  );
}
