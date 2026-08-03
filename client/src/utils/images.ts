export const isCloudinaryImage = (url: string) => url.startsWith("https://res.cloudinary.com/") && url.includes("/upload/");

export const optimizeImageUrl = (url: string, width = 900) => {
  if (!isCloudinaryImage(url)) return url;

  const withoutExistingTransform = url.replace(/\/upload\/(?:[^/]*(?:f_auto|q_auto|w_|c_limit)[^/]*\/)?/, "/upload/");
  return withoutExistingTransform.replace("/upload/", `/upload/f_auto,q_auto:eco,w_${width},c_limit,dpr_auto/`);
};

export const createImageSrcSet = (url: string, widths: number[]) =>
  isCloudinaryImage(url) ? widths.map((width) => `${optimizeImageUrl(url, width)} ${width}w`).join(", ") : undefined;
