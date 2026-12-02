import React from "react";
import Image from "next/image";
import "./avatar.css";

/**
 * Person avatar that falls back to brand-tinted initials when no photo
 * is available. Used in faculty/staff cards.
 *
 * Pass a `photo` path (under /public) or empty string. The size prop is
 * the diameter in px; the rendered element is square.
 *
 * Fixed styling lives in ./avatar.css (.ui-avatar*); only the size-dependent
 * values are inline, because on /faculty this component repeats ~50 times
 * and a full inline style per avatar was ~20 KB of the page's HTML.
 */
export interface AvatarProps {
  name: string;
  photo?: string;
  size?: number;
  alt?: string;
  /** Render shape — circle (default) or rounded square */
  shape?: "circle" | "square";
  className?: string;
  style?: React.CSSProperties;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Deterministic gradient pick from name (so the same person always gets
// the same avatar tint — feels less random across page loads).
function tintIndex(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(h) % 4;
}

// The four gradients (from → to) are .ui-avatar-t0 … t3 in ./avatar.css:
//   0: brand/accent mix → brand-deep     1: accent/brand mix → accent-deep/ink
//   2: brand/ink mix → ink               3: accent/ink mix → brand-deep

export function Avatar({
  name,
  photo,
  size = 56,
  alt,
  shape = "circle",
  className,
  style,
}: AvatarProps) {
  const has = !!photo && photo.trim() !== "";
  const base = shape === "circle" ? "ui-avatar" : "ui-avatar ui-avatar-square";
  const sizeStyle: React.CSSProperties = { width: size, height: size, ...style };

  if (has) {
    return (
      <div className={className ? `${base} ${className}` : base} style={sizeStyle}>
        <Image
          src={photo!}
          alt={alt || name}
          fill
          sizes={`${size}px`}
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
      </div>
    );
  }

  const initials = initialsOf(name);
  const cls = `${base} ui-avatar-initials ui-avatar-t${tintIndex(name)}`;
  return (
    <div
      className={className ? `${cls} ${className}` : cls}
      style={{ ...sizeStyle, fontSize: Math.round(size * 0.38) }}
      aria-label={name}
      role="img"
    >
      {initials}
    </div>
  );
}
