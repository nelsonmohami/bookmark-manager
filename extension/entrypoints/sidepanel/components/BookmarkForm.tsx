import { useState, type FormEvent, type ReactNode } from 'react';
import { createBookmark, type FieldErrors } from '@/lib/api';
import { TITLE_MAX_LENGTH, type ActiveTab } from '@/lib/tab';
import { TagInput } from './TagInput';

const DESCRIPTION_MAX_LENGTH = 280;

type BookmarkFormProps = {
  tab: ActiveTab;
  suggestions: string[];
  onSaved: () => void;
  onSignedOut: () => void;
  onOpenApp: () => void;
};

const inputClass =
  'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50 aria-invalid:border-destructive';

/** Create form for one tab. Remount it (via `key`) when the tab or its URL changes. */
export function BookmarkForm({ tab, suggestions, onSaved, onSignedOut, onOpenApp }: BookmarkFormProps) {
  // Follows the tab's title (it often arrives after the URL) until the user edits it.
  const [editedTitle, setEditedTitle] = useState<string | null>(null);
  const [url, setUrl] = useState(tab.url);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const title = editedTitle ?? tab.title.slice(0, TITLE_MAX_LENGTH);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    const result = await createBookmark({ title, url, description, tags });
    setSaving(false);

    if (result.success) {
      setSaved(true);
      onSaved();
      return;
    }
    if (result.unauthorized) return onSignedOut();
    setFieldErrors(result.fieldErrors ?? {});
    setError(result.fieldErrors ? null : result.error);
  };

  if (saved) {
    return (
      <div className="grid gap-3">
        <p className="text-sm font-medium">Bookmark saved.</p>
        <p className="truncate text-sm text-muted-foreground">{title}</p>
        <button
          type="button"
          className="justify-self-start rounded-md border border-border px-3 py-2 text-sm font-medium"
          onClick={onOpenApp}
        >
          Open Bookmark Manager
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <Field label="Title *" htmlFor="bookmark-title" error={fieldErrors.title?.[0]}>
        <input
          id="bookmark-title"
          className={inputClass}
          maxLength={TITLE_MAX_LENGTH}
          aria-invalid={!!fieldErrors.title}
          value={title}
          onChange={(e) => setEditedTitle(e.target.value)}
        />
      </Field>

      <Field label="Website URL *" htmlFor="bookmark-url" error={fieldErrors.url?.[0]}>
        <input
          id="bookmark-url"
          type="url"
          className={inputClass}
          aria-invalid={!!fieldErrors.url}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </Field>

      <Field label="Tags" htmlFor="bookmark-tags" error={fieldErrors.tags?.[0]}>
        <TagInput
          tags={tags}
          suggestions={suggestions}
          invalid={!!fieldErrors.tags}
          onChange={setTags}
        />
      </Field>

      <Field label="Description" htmlFor="bookmark-description" error={fieldErrors.description?.[0]}>
        <textarea
          id="bookmark-description"
          rows={3}
          className={inputClass}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder="Leave blank to use the site's description"
          aria-invalid={!!fieldErrors.description}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Add bookmark'}
      </button>
    </form>
  );
}

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
};

function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
