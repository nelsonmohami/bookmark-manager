export interface DescriptionResolver {
  /** Returns the site's meta description, or null when it can't be determined. */
  resolve(url: string): Promise<string | null>;
}
