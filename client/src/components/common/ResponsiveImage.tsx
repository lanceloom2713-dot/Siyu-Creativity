import type { ImgHTMLAttributes } from "react";
import { createImageSrcSet, optimizeImageUrl } from "../../utils/images";

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  width?: number;
  widths?: number[];
  priority?: boolean;
};

export function ResponsiveImage({ src, width = 900, widths = [400, 700, 900], priority = false, ...props }: ResponsiveImageProps) {
  return (
    <img
      {...props}
      src={optimizeImageUrl(src, width)}
      srcSet={createImageSrcSet(src, widths)}
      loading={priority ? "eager" : props.loading ?? "lazy"}
      fetchPriority={priority ? "high" : props.fetchPriority ?? "auto"}
      decoding="async"
    />
  );
}
