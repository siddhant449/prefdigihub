import { cn } from "@/lib/utils";

/**
 * The official Pref Digi Hub logo (vector, extracted from the brand PDF).
 * "white" for dark backgrounds, "color" (brand gradient) for light ones.
 * Fixed aspect ratio (5.677:1) so it never shifts layout while loading.
 */
export function BrandLogo({
  tone = "white",
  className,
  height = 34,
}: {
  tone?: "white" | "color";
  className?: string;
  height?: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, sized explicitly
    <img
      src={`/brand/logo-${tone}.svg`}
      alt="Pref Digi Hub"
      width={Math.round(height * 5.677)}
      height={height}
      className={cn("block h-auto select-none", className)}
      style={{ width: Math.round(height * 5.677), height }}
      draggable={false}
    />
  );
}
