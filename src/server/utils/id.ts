export { slugify } from "@shared/slug";

export function createId(): string {
  return crypto.randomUUID();
}
