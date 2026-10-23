"use client";

import { forwardRef, InputHTMLAttributes, ButtonHTMLAttributes, ReactNode, useId } from "react";
import Link from "next/link";
import clsx from "clsx";
import { WarningCircle, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dark" | "join";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[3px] font-sans transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  dark: "bg-[var(--color-ink)] text-white text-[11px] px-5 py-3.5 gap-[18px] hover:-translate-y-[3px] hover:gap-[25px] active:translate-y-0",
  join: "bg-[var(--color-ink)] text-white text-[11px] px-5 py-3 hover:-translate-y-[2px] hover:bg-[var(--color-ink-hover)] active:translate-y-0",
  secondary: "border border-[var(--color-line)] text-[var(--color-ink)] text-[11px] px-5 py-3.5 hover:border-[var(--color-ink)] hover:bg-[var(--color-paper2)] active:bg-[var(--color-paper2)]",
  ghost: "text-[var(--color-soft)] text-[11px] px-3 py-2 hover:border-b hover:border-[var(--color-ink)] active:opacity-70",
  danger: "border border-[var(--color-destructive)]/40 text-[var(--color-destructive)] text-[11px] px-5 py-3.5 hover:bg-[var(--color-destructive)]/10 active:bg-[var(--color-destructive)]/20",
  primary: "bg-[var(--color-ink)] text-white text-[11px] px-5 py-3.5 hover:bg-[var(--color-ink-hover)] active:bg-[#1a1a18]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 min-h-[44px] px-4",
  md: "h-11 min-h-[44px] px-5",
  lg: "h-13 min-h-[44px] px-7",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  href?: string;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "dark", size = "md", href, fullWidth, className, children, icon, iconPosition = "right", ...rest }, ref) => {
    const cls = clsx(base, variants[variant], sizes[size], fullWidth && "w-full", className);
    const content = (
      <>
        {icon && iconPosition === "left" && <span aria-hidden>{icon}</span>}
        {children}
        {icon && iconPosition === "right" && <span aria-hidden>{icon}</span>}
      </>
    );
    if (href) {
      return (
        <Link href={href} className={cls}>
          {content}
        </Link>
      );
    }
    return (
      <button ref={ref} className={cls} {...rest}>
        {content}
      </button>
    );
  }
);
Button.displayName = "Button";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>(
  ({ label, error, className, id, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    return (
      <label className="block" htmlFor={inputId}>
        {label && (
          <span className="meta mb-2 block text-[10px]">{label}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={errorId}
          className={clsx(
            "input-field w-full",
            error && "error",
            className
          )}
          {...rest}
        />
        {error && (
          <span id={errorId} className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-destructive)]" role="alert">
            <WarningCircle size={14} aria-hidden />
            {error}
          </span>
        )}
      </label>
    );
  }
);
Input.displayName = "Input";

/* The aperture mark — PhotoGigs legacy */
export function ApertureMark({ size = 36, className, strokeWidth = 2 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden
      className={clsx("text-[var(--color-ink)]", className)}
    >
      <circle cx="16" cy="16" r="12.5" />
      <circle cx="16" cy="16" r="5.5" strokeWidth={Math.max(1, strokeWidth * 0.8)} />
      <path d="M16 5l6.5 4 2.4 7-2.4 7-6.5 4-6.5-4-2.4-7 2.4-7z" strokeWidth={Math.max(1, strokeWidth * 0.55)} opacity="0.5" />
    </svg>
  );
}

/* Crop marks: the print-frame signature on photography plates. */
const corners = [
  "left-2 top-2 border-l border-t -translate-x-px -translate-y-px",
  "right-2 top-2 border-r border-t translate-x-px -translate-y-px",
  "left-2 bottom-2 border-l border-b -translate-x-px translate-y-px",
  "right-2 bottom-2 border-r border-b translate-x-px translate-y-px",
];

export function CropFrame({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("pointer-events-none absolute inset-0", className)}>
      {corners.map((c, i) => (
        <span key={i} className={clsx("absolute h-4 w-4 border-[var(--color-ink)]/70", c)} />
      ))}
    </div>
  );
}

export function Avatar({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims = { sm: "h-9 w-9 text-xs", md: "h-12 w-12 text-sm", lg: "h-20 w-20 text-xl" };
  return (
    <div
      className={clsx(
        "relative shrink-0 overflow-hidden rounded-[3px] ring-1 ring-[var(--color-line)] card-shell",
        dims[size],
        className
      )}
    >
      <div className="card-shell h-full w-full overflow-hidden">
        {src ? (
          <img src={src} alt={name} className="h-full w-full object-cover" style={{ filter: "saturate(.82) contrast(1.03)" }} />
        ) : (
          <div
            aria-hidden
            className="flex h-full w-full items-center justify-center bg-[var(--color-paper2)] font-sans text-[11px] font-medium tracking-[0.14em] text-[var(--color-soft)]"
          >
            {name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase() || "PG"}
          </div>
        )}
      </div>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "active" | "success" | "error";
  className?: string;
}) {
  const tones = {
    neutral: "badge-neutral",
    active: "badge-active",
    success: "badge-success",
    error: "badge-error",
  };
  return (
    <span className={clsx("badge", tones[tone], className)}>{children}</span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={clsx(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-line)] border-t-[var(--color-ink)]",
        className
      )}
    />
  );
}

export function Stars({ rating, count }: { rating?: number | null; count?: number | null }) {
  if (!rating) return null;
  return (
    <span
      className="inline-flex items-center gap-1 font-sans text-[11px] tracking-[0.14em] text-[var(--color-soft)]"
      aria-label={`Rated ${rating.toFixed(1)} out of 5${typeof count === "number" ? ` from ${count} reviews` : ""}`}
    >
      <span aria-hidden>★</span>
      <span>{rating.toFixed(1)}{typeof count === "number" ? ` (${count})` : ""}</span>
    </span>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="rounded-[3px] border border-[var(--color-destructive)]/40 bg-[var(--color-destructive)]/10 px-4 py-3 text-sm text-[var(--color-destructive)]"
    >
      {children}
    </div>
  );
}

/* Double-bezel card wrapper — the core photographic plate component */
export function PhotoCard({
  children,
  className,
  href,
  elevated = false,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
  elevated?: boolean;
}) {
  if (href) {
    return (
      <Link
        href={href}
        className={clsx(
          "card-shell flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
          elevated && "hover:shadow-[0_20px_48px_-12px_rgba(20,20,19,0.15)] hover:-translate-y-1",
          className
        )}
      >
        <div className="card-shell flex flex-col h-full">{children}</div>
      </Link>
    );
  }
  return (
    <article
      className={clsx(
        "card-shell flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
        elevated && "hover:shadow-[0_20px_48px_-12px_rgba(20,20,19,0.15)] hover:-translate-y-1",
        className
      )}
    >
      <div className="card-shell flex flex-col h-full">{children}</div>
    </article>
  );
}

PhotoCard.displayName = "PhotoCard";

/* Film frame for strip scrub */
export function FilmFrame({
  children,
  className,
  isActive = false,
  isNeighbor = false,
}: {
  children: ReactNode;
  className?: string;
  isActive?: boolean;
  isNeighbor?: boolean;
}) {
  return (
    <div
      className={clsx(
        "film-frame card-shell",
        isActive && "active",
        isNeighbor && "neighbor",
        className
      )}
    >
      <div className="card-shell">{children}</div>
    </div>
  );
}

FilmFrame.displayName = "FilmFrame";

/* Reticle corners for focus-pull transition */
export function ReticleCorners({ visible = false, className }: { visible?: boolean; className?: string }) {
  return (
    <>
      <span className={clsx("reticle-corner tl", visible && "visible", className)} aria-hidden />
      <span className={clsx("reticle-corner tr", visible && "visible", className)} aria-hidden />
      <span className={clsx("reticle-corner bl", visible && "visible", className)} aria-hidden />
      <span className={clsx("reticle-corner br", visible && "visible", className)} aria-hidden />
    </>
  );
}

/* Navigation pill — floating glass (legacy) */
export function NavPill({ children, className, style, ...rest }: { children: ReactNode; className?: string; style?: React.CSSProperties; [key: string]: any }) {
  return (
    <nav className={clsx("nav-pill", className)} style={style} {...rest}>
      {children}
    </nav>
  );
}

NavPill.displayName = "NavPill";

/* Brass divider (legacy) */
export function BrassDivider({ className }: { className?: string }) {
  return (
    <hr
      aria-hidden
      className={clsx("h-px border-0 bg-gradient-to-r from-transparent via-[var(--color-ink)] to-transparent", className)}
    />
  );
}

/* EXIF data display */
export function ExifData({
  aperture,
  shutter,
  iso,
  focalLength,
  className,
}: {
  aperture?: string;
  shutter?: string;
  iso?: string;
  focalLength?: string;
  className?: string;
}) {
  return (
    <dl className={clsx("flex flex-wrap items-center gap-4 font-sans text-xs tracking-[0.14em] text-[var(--color-soft)]", className)}>
      {aperture && (
        <div className="flex items-center gap-1">
          <dt className="text-[var(--color-soft)]">ƒ</dt>
          <dd className="font-medium text-[var(--color-ink)]">{aperture}</dd>
        </div>
      )}
      {shutter && (
        <div className="flex items-center gap-1">
          <dt className="text-[var(--color-soft)]">T</dt>
          <dd className="font-medium text-[var(--color-ink)]">{shutter}</dd>
        </div>
      )}
      {iso && (
        <div className="flex items-center gap-1">
          <dt className="text-[var(--color-soft)]">ISO</dt>
          <dd className="font-medium text-[var(--color-ink)]">{iso}</dd>
        </div>
      )}
      {focalLength && (
        <div className="flex items-center gap-1">
          <dt className="text-[var(--color-soft)]">f</dt>
          <dd className="font-medium text-[var(--color-ink)]">{focalLength}</dd>
        </div>
      )}
    </dl>
  );
}

ExifData.displayName = "ExifData";

/* Profile header meta */
export function ProfileMeta({
  city,
  country,
  specialties = [],
  hourlyRate,
  rating,
  reviewCount,
  className,
}: {
  city?: string;
  country?: string;
  specialties?: string[];
  hourlyRate?: number | null;
  rating?: number | null;
  reviewCount?: number | null;
  className?: string;
}) {
  return (
    <div className={clsx("space-y-3", className)}>
      {(city || country) && (
        <p className="flex items-center gap-1.5 text-sm text-[var(--color-soft)]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{[city, country].filter(Boolean).join(", ")}</span>
        </p>
      )}
      {specialties.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Specialties">
          {specialties.slice(0, 4).map((s) => (
            <Badge key={s} tone="active">{s}</Badge>
          ))}
          {specialties.length > 4 && (
            <Badge tone="neutral">+{specialties.length - 4} more</Badge>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        {hourlyRate != null && (
          <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-[var(--color-soft)]">
            From ₹{Number(hourlyRate).toLocaleString("en-IN")}/hr
          </span>
        )}
        {rating && (
          <Stars rating={rating} count={reviewCount ?? undefined} />
        )}
      </div>
    </div>
  );
}

ProfileMeta.displayName = "ProfileMeta";