import { useCallback, useEffect, useState } from 'react';
import { API_URL, fetchTags } from '@/lib/api';
import { BookmarkForm } from './components/BookmarkForm';
import { useActiveTab } from './hooks/useActiveTab';

type TagsState =
  | { status: 'loading' }
  | { status: 'ready'; names: string[] }
  | { status: 'signedOut' }
  | { status: 'error'; message: string };

const openApp = (path = '/') => browser.tabs.create({ url: `${API_URL}${path}` });

export default function App() {
  const { tab, loading } = useActiveTab();
  const [tags, setTags] = useState<TagsState>({ status: 'loading' });

  const loadTags = useCallback(async () => {
    const result = await fetchTags();
    if (result.success) setTags({ status: 'ready', names: result.data.map((t) => t.name) });
    else if (result.unauthorized) setTags({ status: 'signedOut' });
    else setTags({ status: 'error', message: result.error });
  }, []);

  useEffect(() => {
    void loadTags();
  }, [loadTags]);

  // After logging in from another tab, coming back to the panel picks up the session.
  useEffect(() => {
    if (tags.status !== 'signedOut' && tags.status !== 'error') return;
    const retry = () => void loadTags();
    window.addEventListener('focus', retry);
    return () => window.removeEventListener('focus', retry);
  }, [tags.status, loadTags]);

  return (
    <main className="flex min-h-screen flex-col gap-6 p-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Add a bookmark</h1>
        <button
          type="button"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          onClick={() => openApp()}
        >
          Open app
        </button>
      </header>

      {tags.status === 'loading' || loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : tags.status === 'signedOut' ? (
        <Notice
          message="Log in to Bookmark Manager to save pages."
          action="Log in"
          onAction={() => openApp('/login')}
          secondary="Retry"
          onSecondary={loadTags}
        />
      ) : tags.status === 'error' ? (
        <Notice message={tags.message} action="Retry" onAction={loadTags} />
      ) : !tab ? (
        <p className="text-sm text-muted-foreground">Open a website to bookmark it.</p>
      ) : (
        <BookmarkForm
          key={`${tab.id}:${tab.url}`}
          tab={tab}
          suggestions={tags.names}
          onSaved={loadTags}
          onSignedOut={() => setTags({ status: 'signedOut' })}
          onOpenApp={() => openApp()}
        />
      )}
    </main>
  );
}

type NoticeProps = {
  message: string;
  action: string;
  onAction: () => void;
  secondary?: string;
  onSecondary?: () => void;
};

function Notice({ message, action, onAction, secondary, onSecondary }: NoticeProps) {
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
          onClick={onAction}
        >
          {action}
        </button>
        {secondary && (
          <button
            type="button"
            className="rounded-md border border-border px-3 py-2 text-sm font-medium"
            onClick={onSecondary}
          >
            {secondary}
          </button>
        )}
      </div>
    </div>
  );
}
