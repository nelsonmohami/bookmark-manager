export interface FaviconResolver {
  resolve(url: string): string | null;
}
