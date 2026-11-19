/** Seed favicons are stored as `./assets/images/x.png`; they are served from `public/images`. */
export const resolveFaviconSrc = (favicon: string) =>
  favicon.replace(/^\.?\/?assets\/images\//, "/images/");
