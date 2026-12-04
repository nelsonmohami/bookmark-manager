# Bookmark Manager

A full-stack web app for saving, organizing, and rediscovering the links you care about.

Browser bookmarks tend to turn into a long, unsearchable list. Bookmark Manager adds structure. You tag links, pin the ones you use most, archive the ones you don't, and see at a glance which sites you actually return to. It works on any screen size and has light and dark themes.

**[Live demo](https://bookmark-manager-cyan-psi.vercel.app)** | **[Source code](https://github.com/nelsonmohami/bookmark-manager)**


## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Engineering decisions](#engineering-decisions)
- [Accessibility and responsiveness](#accessibility-and-responsiveness)
- [Author](#author)

## Screenshots

### Desktop

| Light | Dark |
| --- | --- |
| ![Desktop, light theme](./docs/screenshots/desktop-light.png) | ![Desktop, dark theme](./docs/screenshots/desktop-dark.png) |

### Tablet

| Light | Dark |
| --- | --- |
| ![Tablet, light theme](./docs/screenshots/tablet-light.png) | ![Tablet, dark theme](./docs/screenshots/tablet-dark.png) |

### Mobile

| Light | Dark |
| --- | --- |
| ![Mobile, light theme](./docs/screenshots/mobile-light.png) | ![Mobile, dark theme](./docs/screenshots/mobile-dark.png) |

### Adding a bookmark and signing in

| Add a bookmark | Login (dark) |
| --- | --- |
| ![Add bookmark dialog](./docs/screenshots/add-bookmark-desktop-light.png) | ![Login page, dark theme](./docs/screenshots/login-desktop-dark.png) |

## Features

**Collect**
- Add bookmarks from a dialog form with a title, description, URL, and tags
- Leave the description blank and the site's meta description is used. If none can be found, it is saved as "No description"
- The description field has a live character counter (280 maximum)
- Tags are typed as a comma-separated list, and each tag is capitalized automatically
- The site's favicon is fetched automatically from the URL, with a globe icon for sites that have none or whose icon fails to load
- Duplicate bookmarks are rejected: each account can save a URL only once (archived bookmarks count too)
- Edit any bookmark from its **Edit** menu item, which opens the same form prefilled

**Organize**
- Filter by one or several tags from the sidebar, and reset in one click
- Pin important bookmarks so they stay at the top
- Archive bookmarks to clear the main view without deleting them, and restore them later
- Each bookmark shows its favicon, title, URL, description, tags, view count, last visited date, and date added

**Find**
- Search by title as you type
- Sort by *Recently added*, *Recently visited*, or *Most visited*
- Combine search, tags, and sorting freely

**Use**
- Copy a URL to the clipboard in one click
- Visit a site directly from the app. Each visit updates the view count and last visited date
- Switch between light and dark themes

**Account**
- Sign in with Google, or with email and password
- Try the app as a guest. A guest gets a short demo library, a banner, and a limit of 50 bookmarks. Creating an account, or signing in with Google, keeps the guest's bookmarks
- New accounts start with five tags: Tools, Reference, Learning, Articles, and Inspiration
- Bookmarks and tags belong to the signed-in user. Two accounts can save the same URL
- Guest accounts that are older than 7 days are deleted the next time someone starts a guest session

## How it works

1. **Sign in.** Google, email and password, or a guest session. Every bookmark and tag is stored against that account.
2. **Save a link.** The server validates the input, normalizes the URL and checks this account hasn't already saved it, fills in the description and favicon, and stores the bookmark.
3. **Browse and refine.** Search, tag filters, and sort order combine to produce the visible list.
4. **Keep it tidy.** Pin what you rely on and archive what you don't.
5. **Learn from usage.** Visit tracking surfaces your most-used and most recent links.

## Tech stack

**Core**

| Technology | Purpose |
| --- | --- |
| [Next.js](https://nextjs.org) (App Router) | Full-stack framework, with server rendering and routing |
| [Better Auth](https://www.better-auth.com) | Google sign-in, email and password, guest sessions, and database-backed sessions |
| [React](https://react.dev) 19 | UI |
| [TypeScript](https://www.typescriptlang.org) | Type safety across client and server |
| [Tailwind CSS](https://tailwindcss.com) v4 | Styling and design tokens |
| [Vercel](https://vercel.com) | Hosting and deployment |

**Data and forms**

| Technology | Purpose |
| --- | --- |
| [Prisma](https://www.prisma.io) 7 and PostgreSQL | Persistence (many-to-many bookmarks and tags) |
| Zod | Shared validation schema for client and server |
| [React Hook Form](https://react-hook-form.com) and `@hookform/resolvers` | Bookmark form state, with the Zod schema as the validator |
| [shadcn/ui](https://ui.shadcn.com) (Base UI) | Dialog, form controls, and other UI primitives |
| [Vitest](https://vitest.dev) | Unit tests |
| Server Actions | Create, update, archive, pin, and visit mutations |
| `next-themes` | Theme switching without a flash on load |

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm
- Docker with Compose, for the local PostgreSQL database

### Installation

```bash
git clone https://github.com/nelsonmohami/bookmark-manager.git
cd bookmark-manager
npm install
cp .env.example .env        # or create .env, see below
npm run db:up               # start PostgreSQL in Docker
npx prisma migrate dev      # create the tables and generate the client
npm run db:seed             # optional: load 18 sample bookmarks (development only)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Lint the codebase with ESLint |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Re-run tests automatically when files change |
| `npm run test:integration` | Run integration tests against the test database (`db:test:up` first) |
| `npm run db:test:up` / `db:test:down` | Start or stop the throwaway test database |
| `npm run db:up` | Start PostgreSQL with Docker Compose |
| `npm run db:down` | Stop the database container |
| `npm run db:migrate` | Create and apply a Prisma migration |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:seed` | Load the sample bookmarks into the dev database (safe to re-run) |
| `npm run db:studio` | Open Prisma Studio |

### Upgrading an existing database

The unique URL constraint is added by the `unique_bookmark_url` migration. Run `npm run db:migrate` to apply it. The migration fails if two bookmarks already share a URL, so remove the duplicates first. Existing rows keep their stored URL format; only newly saved URLs are normalized. After migrating, restart `npm run dev` so the server picks up the regenerated Prisma client.

### Environment variables

Copy `.env.example` to `.env`. The database URL matches `docker-compose.yml`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bookmark_manager?schema=public"
BETTER_AUTH_SECRET=""          # openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

Restart `npm run dev` after changing `.env`. Next.js reads these values when the process starts.

#### Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth client ID of type **Web application**.
2. Under **Authorized JavaScript origins**, add `http://localhost:3000`.
3. Under **Authorized redirect URIs**, add `http://localhost:3000/api/auth/callback/google`. For the deployed app, add `https://<your-domain>/api/auth/callback/google` as well.
4. If the OAuth consent screen is in **Testing**, add the Google account you will sign in with as a test user.
5. Put the client ID and client secret in `.env`, then restart the dev server.

"Continue with Google" on the login and signup pages sends the browser to Google and back to that redirect URI. A guest who then signs in with Google keeps the bookmarks they created during the demo.

## Project structure

The project is organized by feature. `app/` only handles routing and composition, each feature owns its UI and logic, and anything reusable across features lives in `shared/`.

```text
app/                          Routing and composition only
  layout.tsx                  Root layout, fonts, and providers
  (app)/                      Signed-in shell: sidebar, header, bookmarks page
  (auth)/                     Login and signup pages
  api/auth/[...all]/          Better Auth route handler
  globals.css                 Design tokens and global styles
proxy.ts                      Optimistic session-cookie redirect to /login

features/                     One folder per feature
  auth/                       Login and signup forms, guest demo, session policy
  bookmarks/
    ui/components/            bookmark-card, bookmark-list, bookmark-menu, bookmark-create,
                              bookmark-form-dialog (create and edit)
    ui/hooks/                 useBookmarkForm, useBookmarkMenu, and other UI hooks
    actions.ts                Server Actions (thin): service call, revalidate, ActionResult
    queries.ts                Server-only reads (thin): delegate to the query service
    container.ts              Composition root: wires concrete classes to interfaces
    schemas.ts                Zod schemas shared by the form and the services
    types.ts
    domain/                   Interfaces: BookmarkReader, BookmarkWriter, FaviconResolver,
                              DescriptionResolver
    services/                 BookmarkService (writes), BookmarkQueryService (reads)
    infrastructure/           Prisma repository, favicon resolver, meta description resolver,
                              sort strategies
  tags/
    components/               tag-filter, tag-badge
    queries.ts                Server-only reads (thin)
    container.ts              Composition root for tags
    tag-normalizer.ts         Name to slug, deduplicated
    domain/                   Interface: TagReader
    services/                 TagQueryService
    infrastructure/           Prisma tag repository
  search/
    components/               Search input, sort select
    search-params.ts          Parse and serialize URL state (q, tags, sort)
  theme/
    components/               theme-provider, theme-toggle

shared/                       Reusable code with no feature knowledge
  components/
    ui/                       shadcn primitives
    layout/                   Sidebar, header, page shell
  hooks/                      For example use-copy-to-clipboard, use-debounce
  lib/                        Pure helpers: slugify, errors (DomainError, NotFoundError,
                              ValidationError), action-result (ActionResult, toActionResult)

lib/                          Infrastructure and setup
  utils.ts                    cn() helper, used by shadcn
  db.ts                       Prisma client singleton (server-only)
  auth.ts                     Better Auth server config (Google, email, guest)
  auth-client.ts              Browser client used by the login and signup forms
  session.ts                  getSession and requireUser

prisma/                       schema.prisma (User, Session, Account, Bookmark, Tag)
  seed.ts                     Development seed script (upserts, refuses to run in production)
  seed-data.json              Sample bookmarks used by the seed
prisma.config.ts              Prisma CLI config (reads DATABASE_URL)
vitest.config.mts             Unit test config (includes the @/ path alias)
vitest.integration.config.mts Integration test config (test database, setup files)
test/                         Shared test support: DB setup, factories, server-only stub
docker-compose.yml            Local PostgreSQL
public/                       Static assets
```


### Data layer design

Each feature's server code follows SOLID principles:

```text
actions.ts / queries.ts  →  services  →  domain interfaces  ←  infrastructure
   (framework adapters)     (use cases)     (abstractions)      (Prisma, Google)
```

- **Single responsibility:** repositories persist, services hold use-case logic, and actions handle only framework concerns (revalidation and the result shape).
- **Open/closed:** add a sort option with one entry in `sort-strategies.ts`, or swap the favicon or description source with a new `FaviconResolver` or `DescriptionResolver`.
- **Liskov substitution:** any `BookmarkReader` or `BookmarkWriter` implementation is interchangeable, for example an in-memory one for tests.
- **Interface segregation:** reads and writes are separate interfaces, so query services depend only on what they use.
- **Dependency inversion:** services receive interfaces through their constructors. Only `container.ts` knows the concrete classes.

Files with `"use server"` can only export async functions, which is why actions stay thin and the classes live in `services/` and `infrastructure/`. Services throw domain errors, and `toActionResult` converts them to an `ActionResult` in one place.

### Testing

Tests run with [Vitest](https://vitest.dev) (`npm test`). Each test file sits next to the code it covers and is named `<file>.test.ts`.

| What | Where | How it's tested |
| --- | --- | --- |
| Pure helpers (`slugify`, `search-params`, `TagNormalizer`) | `shared/lib`, `features/search`, `features/tags` | Plain input and output checks |
| Validation (`bookmarkSchema`, `normalizeUrl`) | `features/bookmarks/schemas.test.ts` | Valid and invalid inputs, URL normalization |
| Error mapping (`toActionResult`) | `shared/lib/action-result.test.ts` | Each error type maps to the right result |
| Use cases (`BookmarkService`, `BookmarkQueryService`) | `features/bookmarks/services/` | Run against an in-memory repository and fake resolvers, so no database is needed. Covers duplicate URLs and the description fallback |

The service tests work without a database because services depend on interfaces (see [Data layer design](#data-layer-design)). The test supplies a simple in-memory implementation in place of Prisma.

#### Integration tests

Unit tests use a fake repository, so they can't prove the real database code works. Integration tests (`*.integration.test.ts`) run the Prisma repositories against a real PostgreSQL database and check what only the database can answer: case-insensitive search, tag filtering, sort order (including never-visited bookmarks last), pinned-first ordering, tag replacement on update, and `NotFoundError` mapping.

```bash
npm run db:test:up          # start the throwaway test database (port 5433)
npm run test:integration    # run the integration tests
npm run db:test:down        # stop it when you're done
```

How it stays safe and reliable:

- **Separate database.** `docker-compose.yml` defines `postgres_test` on port 5433 with its own `bookmark_manager_test` database and no persistent storage, so tests can never touch your development data. The setup refuses to run unless the database name ends in `_test`.
- **Clean slate per test.** Tables are emptied before every test, so tests can't depend on each other.
- **Schema is synced automatically** (`prisma db push`) before the run.
- **Kept apart from unit tests.** `npm test` stays fast and needs no Docker. Set `TEST_DATABASE_URL` to use a different test database.

Shared helpers live in `test/` (`factories.ts` inserts known data directly, so the code under test isn't used to set up its own tests).

### Rules

1. **Dependencies flow one way:** `app → features → shared → lib`. `shared/` never imports from `features/`.
2. **Features don't reach into each other's internals.** If `search` needs bookmark types, import them from the `bookmarks` feature's public files, not from `bookmarks/components/...`.
3. **Server and client code stay separate.** `queries.ts`, `container.ts`, `infrastructure/` files and `lib/db.ts` import `"server-only"` so database code can't end up in a client bundle. Mark only small interactive leaves as `"use client"`.
4. **`app/` holds no business logic.** `page.tsx` parses `searchParams`, calls queries, and renders feature components.
5. **Validate in one place.** The Zod schema in `schemas.ts` is shared by the form and the service. The service always validates, so the server remains the source of truth.
6. **Depend on abstractions.** Services import interfaces from `domain/`, never Prisma or other concrete classes. Wire implementations only in `container.ts`.
7. **Name files after what they do.** Use `tag-normalizer.ts` and `search-params.ts`, not `utils.ts` or `helpers.ts`.
8. **Colocate tests** next to the code they cover, for example `schemas.test.ts` beside `schemas.ts`.

### Adding a feature

1. Create `features/<name>/` with only the files it needs: `components/`, `domain/`, `services/`, `infrastructure/`, `container.ts`, `queries.ts`, `actions.ts`, `schemas.ts`, `types.ts`.
2. Define interfaces in `domain/`, implement them in `infrastructure/`, and put use-case logic in `services/`. Keep `queries.ts` and `actions.ts` as thin adapters over the services.
3. Compose the feature's components in `app/page.tsx` or a route.
4. Move code into `shared/` only when a second feature needs it.

## Engineering decisions

- **Each account owns its data.** Bookmarks and tags are stored with a `userId`. Queries and mutations match on that id, so one account cannot read or change another's rows. A URL is unique per account, not across the whole database.
- **URLs are normalized.** A URL is rewritten (lowercase host, no `#fragment`, no trailing slash, no default port) before it is checked or stored, so `HTTPS://GitHub.com/` and `https://github.com#top` count as the same bookmark. Query strings are kept. The service checks first and returns a friendly field error, and a unique index on `(userId, url)` guards against two requests saving the same URL at once. URLs with credentials or longer than 2048 characters are rejected.
- **The session is checked twice.** `proxy.ts` only looks for a session cookie and redirects anonymous visitors to `/login`. Every query and server action calls `requireUser()`, which reads the session from the database. Guests are signed in, so they can open `/signup` and keep their bookmarks when they create an account.
- **Descriptions are filled in at save time.** If the description is blank, the server fetches the page once, reads `description`, `og:description`, or `twitter:description` from the `<head>`, and falls back to "No description". The fetch times out after 4 seconds, reads only the start of the document, and skips localhost and private-range addresses. It never blocks saving if it fails.
- **One form for create and edit.** `BookmarkFormDialog` takes an optional bookmark. With one, it prefills and calls the update action. Without one, it creates. Server-side field errors (such as a duplicate URL) are shown under the matching input.
- **Favicons are resolved on the server at creation time** and stored with the bookmark. Rendering a list never triggers extra network requests, and a bad or missing icon can't slow down the page.
- **Search, sort, and tag filters live in the URL.** Any view can be shared or bookmarked, survives a refresh, and works with the browser's back button.
- **Validation runs on the server**, not only in the browser, so the data stays consistent whatever sends the request.
- **Design tokens are CSS variables.** Light and dark themes share the same components with no duplicated styles.
- **Mutations use Server Actions**, which keeps the client small and avoids hand-written API boilerplate.

## Accessibility and responsiveness

Lighthouse accessibility scores (Chrome, run against the local app with a guest session):

| Page | Desktop | Mobile |
| --- | --- | --- |
| Login | 100 | 100 |
| Home (bookmarks) | 91 | 93 |

| Login, desktop | Login, mobile |
| --- | --- |
| ![Lighthouse accessibility, login, desktop](./docs/screenshots/accessibility-login-desktop.png) | ![Lighthouse accessibility, login, mobile](./docs/screenshots/accessibility-login-mobile.png) |

| Home, desktop | Home, mobile |
| --- | --- |
| ![Lighthouse accessibility, home, desktop](./docs/screenshots/accessibility-home-desktop.png) | ![Lighthouse accessibility, home, mobile](./docs/screenshots/accessibility-home-mobile.png) |

- Hover and focus states on every interactive element
- Full keyboard navigation, with focus management in dialogs
- Semantic HTML and descriptive labels for assistive technology
- Layouts designed for desktop, tablet, and mobile

## Author

**Nelson Mohami**, software engineer

- GitHub: [@nelsonmohami](https://github.com/nelsonmohami)
- LinkedIn: add your profile link here
- Portfolio: add your site link here

## Acknowledgments

The UI follows a design from [Frontend Mentor](https://www.frontendmentor.io/challenges/bookmark-manager-app). The implementation, architecture, and code are my own.
