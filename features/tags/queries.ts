import "server-only";
import { requireUser } from "@/lib/session";
import { tagQueryService } from "./container";

export type { TagWithCount } from "./domain/tag-repository";

export const listTags = async (archived = false) => {
  const user = await requireUser();
  return tagQueryService.list(user.id, archived);
};
