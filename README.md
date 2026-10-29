# Bookmark Manager

A full-stack web app for saving, organizing, and rediscovering the links you care about.

Browser bookmarks tend to turn into a long, unsearchable list. Bookmark Manager adds structure. You tag links, pin the ones you use most, archive the ones you don't, and see at a glance which sites you actually return to. It works on any screen size and has light and dark themes.

**[Live demo](https://bookmark-manager-cyan-psi.vercel.app)** | **[Source code](https://github.com/nelsonmohami/bookmark-manager)**

<!-- Add screenshots once the UI is built, for example:
![Desktop, light theme](./docs/screenshot-desktop-light.png)
![Mobile, dark theme](./docs/screenshot-mobile-dark.png)
-->

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Engineering decisions](#engineering-decisions)
- [Accessibility and responsiveness](#accessibility-and-responsiveness)
- [Roadmap](#roadmap)
- [Author](#author)

## Features

**Collect**
- Add bookmarks with a title, description, URL, and tags
- The site's favicon is fetched automatically from the URL, with a fallback icon for sites that have none
- Edit any bookmark after saving it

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

## How it works

1. **Save a link.** The server validates the input, extracts the favicon, and stores the bookmark.
2. **Browse and refine.** Search, tag filters, and sort order combine to produce the visible list.
3. **Keep it tidy.** Pin what you rely on and archive what you don't.
4. **Learn from usage.** Visit tracking surfaces your most-used and most recent links.

## Tech stack

**Core**

| Technology | Purpose |
| --- | --- |
| [Next.js](https://nextjs.org) (App Router) | Full-stack framework, with server rendering and routing |
| [React](https://react.dev) 19 | UI |
| [TypeScript](https://www.typescriptlang.org) | Type safety across client and server |
| [Tailwind CSS](https://tailwindcss.com) v4 | Styling and design tokens |
| [Vercel](https://vercel.com) | Hosting and deployment |

**Data and forms (in progress)**

| Technology | Purpose |
| --- | --- |
| Prisma and a relational database | Persistence |
| Zod | Shared validation for client and server |
| Server Actions | Create, update, archive, pin, and visit mutations |
| `next-themes` | Theme switching without a flash on load |

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm

### Installation

```bash
git clone https://github.com/nelsonmohami/bookmark-manager.git
cd bookmark-manager
npm install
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

### Environment variables

Once the database is connected, create a `.env` file in the project root:

```bash
DATABASE_URL="..."
```

## Project structure

The project is organized by feature. `app/` only handles routing and composition, each feature owns its UI and logic, and anything reusable across features lives in `shared/`.

```text
app/                          Routing and composition only
  layout.tsx                  Root layout, fonts, and providers
  page.tsx                    Main bookmarks view (server component)
  globals.css                 Design tokens and global styles

features/                     One folder per feature
  bookmarks/
    components/               bookmark-card, bookmark-list, bookmark-form, bookmark-dialog
    actions.ts                Server Actions: create, update, archive, pin, visit
    queries.ts                Server-only reads: list, get by id
    schemas.ts                Zod schemas shared by the form and the actions
    types.ts
    favicon.ts                Server-side favicon resolution
  tags/
    components/               tag-filter, tag-badge
    queries.ts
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
  lib/                        Pure helpers: format-date, url helpers

lib/                          Infrastructure and setup
  utils.ts                    cn() helper, used by shadcn
  db.ts                       Prisma client singleton (planned)
  env.ts                      Validated environment variables (planned)

prisma/                       schema.prisma and seed.ts (planned)
public/                       Static assets
```

Files marked as examples or planned are created when the feature that needs them is built. Empty folders are kept in git with a `.gitkeep`, which can be deleted once the folder has real files.

### Rules

1. **Dependencies flow one way:** `app → features → shared → lib`. `shared/` never imports from `features/`.
2. **Features don't reach into each other's internals.** If `search` needs bookmark types, import them from the `bookmarks` feature's public files, not from `bookmarks/components/...`.
3. **Server and client code stay separate.** Add `import "server-only"` to `queries.ts` and `lib/db.ts` so database code can't end up in a client bundle. Mark only small interactive leaves as `"use client"`.
4. **`app/` holds no business logic.** `page.tsx` parses `searchParams`, calls queries, and renders feature components.
5. **Validate in one place.** The Zod schema in `schemas.ts` is used by both the form and the Server Action, and the server remains the source of truth.
6. **Name files after what they do.** Use `favicon.ts` and `search-params.ts`, not `utils.ts` or `helpers.ts`.
7. **Colocate tests** next to the code they cover, for example `schemas.test.ts` beside `schemas.ts`.

### Adding a feature

1. Create `features/<name>/` with only the files it needs: `components/`, `queries.ts`, `actions.ts`, `schemas.ts`, `types.ts`.
2. Put reads in `queries.ts` and mutations in `actions.ts`, both validated with the schemas in `schemas.ts`.
3. Compose the feature's components in `app/page.tsx` or a route.
4. Move code into `shared/` only when a second feature needs it.

## Engineering decisions

- **Favicons are resolved on the server at creation time** and stored with the bookmark. Rendering a list never triggers extra network requests, and a bad or missing icon can't slow down the page.
- **Search, sort, and tag filters live in the URL.** Any view can be shared or bookmarked, survives a refresh, and works with the browser's back button.
- **Validation runs on the server**, not only in the browser, so the data stays consistent whatever sends the request.
- **Design tokens are CSS variables.** Light and dark themes share the same components with no duplicated styles.
- **Mutations use Server Actions**, which keeps the client small and avoids hand-written API boilerplate.

## Accessibility and responsiveness

- Hover and focus states on every interactive element
- Full keyboard navigation, with focus management in dialogs
- Semantic HTML and descriptive labels for assistive technology
- Layouts designed for desktop, tablet, and mobile

## Roadmap

- [x] Project setup (Next.js, TypeScript, Tailwind CSS) and Vercel deployment
- [ ] Design tokens, theme toggle, and responsive layout shell
- [ ] Data model and seed data
- [ ] Bookmark cards and list
- [ ] Add and edit bookmarks, with automatic favicon extraction
- [ ] Archive, pin, copy URL, and visit tracking
- [ ] Search, sort, and tag filtering
- [ ] Accessibility audit and visual polish
- [ ] Automated tests

Ideas for later: user accounts, import and export, and a browser extension for one-click saving.

## Author

**Nelson Mohami**, software engineer

- GitHub: [@nelsonmohami](https://github.com/nelsonmohami)
- LinkedIn: add your profile link here
- Portfolio: add your site link here

## Acknowledgments

The UI follows a design from [Frontend Mentor](https://www.frontendmentor.io/challenges/bookmark-manager-app). The implementation, architecture, and code are my own.
