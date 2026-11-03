"use client";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import type { BookmarkWithTags } from "../../types";
import { Separator } from "@/shared/components/ui/separator";
import { resolveFaviconSrc } from "../../favicon";
import { formatDayMonth } from "@/shared/lib/format-date";
import { BookmarkMenu } from "./bookmark-menu";
import { Badge } from "@/shared/components/ui/badge";
import { CalendarBlankIcon, ClockIcon, EyeIcon, PushPinSimpleIcon } from "@phosphor-icons/react";
import Image from "next/image";

interface BookmarkCardHeaderProps {
  bookmark: BookmarkWithTags;
}

const BookmarkCardHeader = ({ bookmark }: BookmarkCardHeaderProps) => {
  const { favicon, title, url } = bookmark;
  const hostname = new URL(url).hostname.replace(/^www\./, "");
  const faviconSrc = favicon ? resolveFaviconSrc(favicon) : "";

  return (
    <CardHeader>
      <CardTitle className="flex gap-2">
        <Image
          src={faviconSrc}
          alt={`Favicon for ${hostname}`}
          width={44}
          height={44}
          className="size-11 rounded-sm"
          loading="lazy"
        />
        <div className="flex flex-col justify-between gap-1">
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="text-xs text-muted-foreground">{hostname}</p>
        </div>
        <div className="ml-auto justify-self-start">
            <BookmarkMenu bookmark={bookmark} />
        </div>
      </CardTitle>
      <Separator className="mt-4"/>
    </CardHeader>
  );
};

type BookmarkCardDescriptionProps = Pick<BookmarkWithTags, "description" | "tags">;

const BookmarkCardDescription = ({ description, tags }: BookmarkCardDescriptionProps) => {
  return (
    <CardDescription className="flex flex-1 flex-col gap-4 px-(--card-spacing)">
      {description && (
        <p>{description}</p>
      )}
      <BookmarkCardTags tags={tags} />
    </CardDescription>
  );
};

type BookmarkCardTagsProps = Pick<BookmarkWithTags, "tags">;

const BookmarkCardTags = ({ tags }: BookmarkCardTagsProps) => {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <Badge key={tag.id} variant="secondary" className="rounded-sm">{tag.name}</Badge>
      ))}
    </div>
  );
};

type BookmarkCardFooterProps = Pick<BookmarkWithTags, "visitCount" | "lastVisited" | "createdAt" | "pinned">;

const BookmarkCardFooter = ({ visitCount, lastVisited, createdAt, pinned }: BookmarkCardFooterProps) => {
  return (
    <CardFooter className="flex flex-wrap items-center gap-4 border-t p-3">
      <div className="flex items-center gap-1.5">
          <EyeIcon/>          
          <span className="text-xs text-muted-foreground">
            {visitCount} {visitCount === 1 ? "visit" : "visits"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <ClockIcon/>          
          <span className="text-xs text-muted-foreground">
            {lastVisited ? formatDayMonth(lastVisited) : "Never"} 
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarBlankIcon/>          
          <span className="text-xs text-muted-foreground">
            {createdAt ? formatDayMonth(createdAt) : "Never"} 
          </span>
        </div>

        {pinned && (
          <PushPinSimpleIcon size={16} className="ml-auto" />
        )}
    </CardFooter>
  );
};

export function BookmarkCard({ bookmark }: { bookmark: BookmarkWithTags }) {
  
  return (
    <Card className="h-full w-full pb-0">
      <BookmarkCardHeader 
        bookmark={bookmark} 
      />
      
      <BookmarkCardDescription 
        description={bookmark.description} 
        tags={bookmark.tags} 
      />
      
      <BookmarkCardFooter 
        visitCount={bookmark.visitCount} 
        lastVisited={bookmark.lastVisited} 
        createdAt={bookmark.createdAt} 
        pinned={bookmark.pinned} 
      />
    </Card>
  );
}
