import { image } from "@/lib/images";

type Props = {
  id: string;
  alt: string;
  /** Layout width, so the browser can choose the right file. */
  sizes: string;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/** A studio render at its own aspect ratio, in the smallest file that stays sharp. */
export function Render({ id, alt, sizes, priority, className, style }: Props) {
  const img = image(id);
  return (
    // Files are pre-sized by scripts/build-images.mjs, so no image server is needed.
    // The <picture> keeps prefetched routes from preloading their covers.
    <picture className="contents">
      <img
        src={img.src}
        srcSet={img.srcSet}
        sizes={sizes}
        width={img.w}
        height={img.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
        style={{ backgroundColor: img.color, ...style }}
      />
    </picture>
  );
}
