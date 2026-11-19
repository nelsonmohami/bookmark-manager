import "server-only";
import { tagQueryService } from "./container";

export type { TagWithCount } from "./domain/tag-repository";

export const listTags = (archived = false) => tagQueryService.list(archived);
