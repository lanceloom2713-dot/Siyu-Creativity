export const isCloudinaryImage = (url: string) => url.startsWith("https://res.cloudinary.com/") && url.includes("/upload/");

export type ImageQuality = "low" | "eco" | "good";

export const optimizeImageUrl = (url: string, width = 900, quality: ImageQuality = "eco") => {
  if (!isCloudinaryImage(url)) return url;

  const withoutExistingTransform = url.replace(/\/upload\/(?:[^/]*(?:f_auto|q_auto|w_|c_limit)[^/]*\/)?/, "/upload/");
  return withoutExistingTransform.replace("/upload/", `/upload/f_auto,q_auto:${quality},w_${width},c_limit,dpr_auto/`);
};

export const createImageSrcSet = (url: string, widths: number[], quality: ImageQuality = "eco") =>
  isCloudinaryImage(url) ? widths.map((width) => `${optimizeImageUrl(url, width, quality)} ${width}w`).join(", ") : undefined;
