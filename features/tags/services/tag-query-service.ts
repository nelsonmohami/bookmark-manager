import type { TagReader, TagWithCount } from "../domain/tag-repository";

export class TagQueryService {
  constructor(private readonly tags: TagReader) {}

  list(): Promise<TagWithCount[]> {
    return this.tags.listWithCounts();
  }
}
