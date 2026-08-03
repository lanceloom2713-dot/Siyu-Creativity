import type { ImgHTMLAttributes } from "react";
import { createImageSrcSet, optimizeImageUrl, type ImageQuality } from "../../utils/images";

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  width?: number;
  widths?: number[];
  priority?: boolean;
  quality?: ImageQuality;
};

export function ResponsiveImage({ src, width = 900, widths = [400, 700, 900], priority = false, quality = "eco", ...props }: ResponsiveImageProps) {
  return (
    <img
      {...props}
      src={optimizeImageUrl(src, width, quality)}
      srcSet={createImageSrcSet(src, widths, quality)}
      loading={priority ? "eager" : props.loading ?? "lazy"}
      fetchPriority={priority ? "high" : props.fetchPriority ?? "auto"}
      decoding="async"
    />
  );
}
