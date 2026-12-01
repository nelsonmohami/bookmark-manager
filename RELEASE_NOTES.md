# Release notes

## v1.0.0

First release of Bookmark Manager, a full-stack app for saving, organizing, and rediscovering links. It works on desktop, tablet, and mobile, with light and dark themes.

![Desktop, light theme](./docs/screenshots/desktop-light.png)

### Highlights

- **Save links with little effort.** Add a bookmark with a title, URL, description, and tags. Leave the description blank and the site's meta description is used. Favicons are fetched automatically.
- **No duplicates.** URLs are normalized and each account can save a URL once.
- **Find things fast.** Search by title as you type, filter by one or more tags, and sort by recently added, recently visited, or most visited. Search, tags, and sort all live in the URL, so any view can be shared or bookmarked.
- **Stay organized.** Pin favorites, archive what you don't need now, edit or delete any bookmark, and copy a URL in one click.
- **See what you use.** Every visit updates the view count and last visited date.
- **Light and dark themes**, with no flash on load.
- **Responsive layout** for desktop, tablet, and mobile.

### Accounts

- Sign in with Google, or with email and password.
- Try the app as a guest with a demo library and a 50 bookmark limit. Creating an account or signing in with Google keeps the guest's bookmarks. Guest accounts older than 7 days are cleaned up.
- Bookmarks and tags belong to the signed-in user. Two accounts can save the same URL.
- New accounts start with five tags: Tools, Reference, Learning, Articles, and Inspiration.

### Interface

- Top progress bar that shows while the server is working.
- Search input shortcut and focus handling.
- Toast notifications for bookmark actions.

### Under the hood

- Next.js (App Router), React 19, TypeScript, and Tailwind CSS v4.
- Prisma 7 with PostgreSQL, Better Auth, Zod validation, and Server Actions.
- Feature-based structure with services, repositories, and interfaces, so business logic is testable without a database.
- Unit tests and database-backed integration tests with Vitest.
- Hosted PostgreSQL connections keep TLS certificate checks at `verify-full`.

### Accessibility

Lighthouse accessibility scores:

| Page | Desktop | Mobile |
| --- | --- | --- |
| Login | 100 | 100 |
| Home (bookmarks) | 91 | 93 |

Known issues found by the audit, to be fixed in a later release:

- Sidebar tag checkboxes have no accessible name (desktop).
- One icon-only button has no accessible name (mobile).
- Bookmark card titles skip a heading level.
- Sidebar tag checkboxes are smaller than the recommended touch target size (desktop).

| Home, desktop | Home, mobile |
| --- | --- |
| ![Lighthouse accessibility, home, desktop](./docs/screenshots/accessibility-home-desktop.png) | ![Lighthouse accessibility, home, mobile](./docs/screenshots/accessibility-home-mobile.png) |

### Screenshots

| Tablet | Mobile |
| --- | --- |
| ![Tablet, dark theme](./docs/screenshots/tablet-dark.png) | ![Mobile, dark theme](./docs/screenshots/mobile-dark.png) |
