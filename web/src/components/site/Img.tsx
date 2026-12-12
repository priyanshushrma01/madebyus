import Image from "next/image";
import type { SiteImage } from "@/config/images";

/**
 * Site image. Renders a toned placeholder until a file exists.
 * Parent must be `relative` with a defined size/aspect.
 */
export function Img({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: SiteImage;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!image.src) return <div role="img" aria-label={image.alt} className={`absolute inset-0 ph-${image.tone ?? "sand"} ${className}`} />;
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={priority}
      loading={priority ? "eager" : "lazy"}
      quality={75}
      className={`object-cover ${className}`}
    />
  );
}
