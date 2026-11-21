import { useState, type KeyboardEvent } from 'react';

export const MAX_TAGS = 5;
const TAG_MAX_LENGTH = 30;

const capitalize = (tag: string) => tag.charAt(0).toUpperCase() + tag.slice(1);

type TagInputProps = {
  tags: string[];
  suggestions: string[];
  invalid: boolean;
  onChange: (tags: string[]) => void;
};

/** Chip input: Enter or comma adds a tag, Backspace on an empty input removes the last one. */
export function TagInput({ tags, suggestions, invalid, onChange }: TagInputProps) {
  const [text, setText] = useState('');
  const full = tags.length >= MAX_TAGS;

  const has = (list: string[], tag: string) =>
    list.some((t) => t.toLowerCase() === tag.toLowerCase());

  const add = (...raws: string[]) => {
    setText('');
    const next = [...tags];
    for (const raw of raws) {
      const tag = capitalize(raw.trim()).slice(0, TAG_MAX_LENGTH);
      if (tag && next.length < MAX_TAGS && !has(next, tag)) next.push(tag);
    }
    if (next.length !== tags.length) onChange(next);
  };

  const remove = (tag: string) => onChange(tags.filter((t) => t !== tag));

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add(text);
    } else if (event.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  const query = text.trim().toLowerCase();
  const matches = suggestions
    .filter((name) => !has(tags, name) && (!query || name.toLowerCase().includes(query)))
    .slice(0, 8);

  return (
    <div className="grid gap-2">
      <div
        aria-invalid={invalid}
        className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring/50 aria-invalid:border-destructive"
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-sm bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              className="text-muted-foreground hover:text-foreground"
              onClick={() => remove(tag)}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id="bookmark-tags"
          value={text}
          disabled={full}
          placeholder={full ? `Up to ${MAX_TAGS} tags` : tags.length ? '' : 'e.g. design, learning'}
          className="min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground"
          onChange={(e) => {
            const value = e.target.value;
            if (value.includes(',')) add(...value.split(','));
            else setText(value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => text && add(text)}
        />
      </div>
      {!full && matches.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {matches.map((name) => (
            <button
              key={name}
              type="button"
              className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              onClick={() => add(name)}
            >
              + {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
