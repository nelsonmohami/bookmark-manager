import { PushPinIcon } from "@phosphor-icons/react/ssr";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import type { BookmarkWithTags } from "../types";

/** Seed favicons are stored as `./assets/images/x.png`; they are served from `public/images`. */
const resolveFaviconSrc = (favicon: string) =>
  favicon.replace(/^\.?\/?assets\/images\//, "/images/");

export function BookmarkCard({ bookmark }: { bookmark: BookmarkWithTags }) {
  const { title, url, description, favicon, tags, pinned, visitCount } =
    bookmark;
  const hostname = new URL(url).hostname.replace(/^www\./, "");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {favicon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={resolveFaviconSrc(favicon)} alt="" width={32} height={32} className="size-8 rounded-sm" />
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate hover:underline"
          >
            {title}
          </a>
        </CardTitle>
        <CardDescription className="truncate">{hostname}</CardDescription>
        {pinned && (
          <CardAction>
            <PushPinIcon size={16} weight="fill" className="text-primary" />
          </CardAction>
        )}
      </CardHeader>
      {description && (
        <div className="px-(--card-spacing) text-muted-foreground line-clamp-2">
          {description}
        </div>
      )}
      <CardFooter className="flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag.id}
            className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
          >
            {tag.name}
          </span>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          {visitCount} {visitCount === 1 ? "visit" : "visits"}
        </span>
      </CardFooter>
    </Card>
  );
}
