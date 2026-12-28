# Project Overview

## Summary

This is a full-stack personal portfolio and lightweight CMS for Rondale Rae Bufete. It combines:

- A responsive Next.js portfolio
- Supabase-backed editable content
- A password-protected admin dashboard
- A Gemini-powered portfolio assistant
- GitHub contribution activity
- Vercel analytics
- EmailJS contact delivery
- SEO, sitemap, and Open Graph support

The implementation is organized around `app/page.js`, `lib/data.js`, Supabase, and the public and admin React components.

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19 |
| Styling | Tailwind CSS 4 |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| Authentication | Signed HTTP-only admin cookie |
| Chat AI | Google Gemini SDK |
| Contact form | EmailJS |
| GitHub data | GitHub GraphQL API |
| Analytics | Vercel Web Analytics |
| Testing | Vitest, React Testing Library, jsdom |
| Deployment | Vercel |

Dependencies and scripts are declared in `package.json`.

## Public Website

### Homepage

The homepage is implemented in `app/page.js`. It fetches profile and CMS data and renders visible sections in their configured order.

The public homepage flow is:

1. `app/page.js` obtains portfolio data.
2. `lib/data.js` reads Supabase using the public anonymous client.
3. `components/PublicSite.js` provides navigation, footer, animation support, and chat.
4. Section components are rendered according to database configuration.

Public homepage sections include:

- Hero
- About
- Experience
- Skills
- Education
- Certifications
- Projects
- GitHub activity
- Contact
- Custom text sections

The homepage revalidates every 60 seconds as a safety net, while admin mutations revalidate relevant paths immediately.

### Hero

`components/Hero.js` displays:

- Profile name and role
- Availability status
- Tagline and biography
- Animated profile/role presentation
- Editable headline statistics
- Resume and contact actions
- Social links

The hero is editable through the Profile admin page.

### About

`components/About.js` combines:

- Experience timeline
- Technology skill categories
- Education history
- Certifications
- Contact details
- Resume link
- Internal jump navigation

Experience entries support companies, roles, locations, dates, company URLs, and achievement bullets.

### Projects

`components/Projects.js` provides:

- Client/persona project filtering
- Featured projects
- Project card grid
- Technology tags
- Project outcomes
- GitHub profile or contribution display
- Links to case-study pages

Projects can have:

- Title and description
- Technology tags
- Highlight bullets
- Live URL
- Repository URL
- Provenance
- Year
- Role
- Timeline
- Outcome
- Multiple images

### Project Details

Each project has a dynamic case-study route in `app/projects/[id]/page.js`.

It includes:

- Project hero
- Lead description
- Image gallery
- Lightbox
- Overview
- Highlights
- Previous/next project navigation
- Dynamic metadata

The project-detail implementation is split across `components/project/`.

### Contact

`components/Contact.js` contains:

- Email
- LinkedIn
- Facebook
- Instagram
- Availability details
- Opportunity-type form
- Name, email, and message fields
- EmailJS submission
- Vercel analytics event tracking
- Success/error modal

The `/about`, `/projects`, and `/contact` routes redirect to the corresponding homepage anchor sections.

## CMS and Supabase

### Database

The database is defined through SQL migrations in `supabase/`.

Core tables include:

- `profile`
- `experience`
- `education`
- `skill_categories`
- `skill_items`
- `certifications`
- `projects`
- `sections`
- `chat_rate_limits`

Additional migrations add:

- Project image galleries
- Project metadata
- Social links
- GitHub section support
- Profile headline statistics
- Chat visibility
- Editable AI hiring facts
- Chat rate limiting

Public reads use the anonymous Supabase client in `lib/supabase/public.js`. Admin operations use the service-role client in `lib/supabase/admin.js`.

Storage uses the public `portfolio-assets` bucket for:

- Profile photos
- Resume PDFs
- Project images
- Certificate images and PDFs

Uploads are limited to 10 MB and support images and PDF documents.

### Row-Level Security

Public tables allow read-only access through Supabase RLS policies. Server actions perform writes using the server-only service-role key.

The public environment only exposes:

- Supabase URL
- Supabase anonymous key
- EmailJS public credentials
- Optional public site URL

The service-role key, API tokens, and admin password remain server-only.

## Admin Panel

The admin interface is under `app/admin/`.

### Authentication

`proxy.js` protects `/admin/*` except `/admin/login`.

Authentication uses:

- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- A signed HTTP-only cookie
- A seven-day session
- Timing-safe password and token comparisons
- `/admin/login` login server action
- Logout server action

This authentication model is appropriate for a single owner, not multi-user authorization.

### Admin Pages

The dashboard includes:

- **Overview** — traffic, chat activity, GitHub activity, content checklist
- **Profile** — identity, links, status, assets, statistics, assistant hiring facts
- **Experience** — create, edit, delete, and reorder
- **Education** — create, edit, delete, and reorder
- **Skills** — categories and nested skill items
- **Certifications** — create, edit, delete, credential links, and PDFs
- **Projects** — create, edit, delete, image galleries, and reorder
- **Sections** — visibility, ordering, labels, headings, custom sections, chat toggle

The shared admin design system is under `app/admin/ui/`, including:

- Forms
- Fields
- Cards
- Delete confirmations
- Reordering controls
- Status messages
- Charts
- Page headers
- Loading and error states

Admin mutations live in `app/admin/actions/`. After mutations, relevant Next.js paths are revalidated so public content updates quickly.

## AI Portfolio Assistant

The assistant appears as a floating chat widget from `components/ChatWidget.js`.

It supports:

- Random welcome messages
- Suggested questions
- Message history
- Markdown and table rendering
- Project and contact links
- Typing indicators
- Clear chat control
- Escape and `Ctrl/Cmd + K` shortcuts
- Optional admin visibility

### Chat API

`app/api/chat/route.js`:

1. Validates the request.
2. Creates or reads a visitor session cookie.
3. Enforces a daily message limit.
4. Loads live Supabase portfolio data.
5. Builds a constrained system prompt.
6. Calls Gemini.
7. Returns the answer and an allowlist of safe links.

The Gemini integration is in `lib/gemini.js`.

The assistant:

- Uses live portfolio context
- Keeps project recommendations evidence-based
- Uses editable hiring facts
- Limits answers to portfolio and hiring topics
- Refuses unsupported facts
- Restricts generated links to portfolio data
- Never exposes the API key or system instructions
- Keeps conversation history only in the browser

Chat limits default to 15 messages per visitor per UTC day. The limit is configurable with `CHAT_DAILY_LIMIT`.

## GitHub Integration

`lib/githubContributions.js` reads GitHub's GraphQL contribution calendar.

It:

- Parses the profile URL
- Uses `GITHUB_TOKEN`
- Supports year selection
- Calculates available account years
- Validates contribution response structure
- Redacts the token from errors
- Caches public contribution data for one hour
- Uses `read:user` access

Public graphs appear as part of the project section or as a dedicated homepage section. Admin GitHub activity also appears in the dashboard.

## Analytics and Dashboard

The Overview dashboard reads:

- Vercel Web Analytics
- Supabase chat activity
- CMS completeness
- GitHub contributions
- Project page traffic

Analytics cover:

- Visitors
- Page views
- Case-study views
- Top pages
- Referrers
- Countries
- Devices
- Chat questions and conversations
- Yearly GitHub activity
- Missing content items

`lib/vercel-analytics.js` handles Vercel API access and graceful unavailable states.

## SEO and Metadata

The project includes:

- Dynamic page metadata
- Person JSON-LD
- Open Graph image generation
- Sitemap generation
- Robots configuration
- Canonical site URLs
- Dynamic project metadata
- Configured fonts
- Theme viewport metadata

Relevant files:

- `app/layout.js`
- `lib/seo.js`
- `app/sitemap.js`
- `app/robots.js`
- `app/opengraph-image.js`

## Motion and Accessibility

Motion support includes:

- React Compiler
- Pointer spotlight
- Reduced-motion detection
- Reveal animations
- Smooth morph transitions
- Project tilt and glare effects
- Accessible labels
- Modal Escape handling
- Screen-reader text
- Keyboard chat shortcuts
- Responsive navigation

Motion components are in `components/motion/`.

## Testing

The test suite uses Vitest and React Testing Library.

Coverage includes:

- Public components
- Project case studies
- Chat behavior
- Navigation
- Modals
- Motion
- Analytics helpers
- Authentication
- Session tokens
- Chat context and rate limiting
- GitHub contribution parsing
- SEO
- Date formatting
- Profile statistics
- Project details
- Every admin server-action module
- Shared admin form behavior

Run the suite with:

```bash
npm test
```

### Current Test Status

At the time of this overview:

- 41 test files
- 250 passing tests
- 1 failing test

The failing test is `components/Projects.test.jsx`. It supplies GitHub contribution data without `availableYears`, while `components/PublicGitHubContributions.js` assumes that property exists.

One Contact test also prints a React `act(...)` warning, although it does not fail.

## Environment Variables

The configuration template is `.env.example`.

It defines:

- EmailJS service, template, and public key
- Supabase URL and keys
- Optional site URL
- Admin password and session secret
- Vercel analytics credentials
- GitHub token
- Gemini key and model
- Chat daily limit

Never commit `.env.local` or place service-role, Gemini, GitHub, Vercel, or admin credentials in `NEXT_PUBLIC_*` variables.

## Setup and Database Migration

1. Create a Supabase project.
2. Run `supabase/schema.sql`.
3. Run each migration required for the features you use.
4. Create `.env.local` from `.env.example`.
5. Configure the Supabase, admin, Gemini, GitHub, EmailJS, and analytics values.
6. Install dependencies:

   ```bash
   npm install
   ```

7. Start development mode:

   ```bash
   npm run dev
   ```

The Supabase migrations listed in the project setup documentation should generally be run in this order:

1. `schema.sql`
2. `sections_migration.sql`
3. `project_images_migration.sql`
4. `experience_migration.sql`
5. `github_section_migration.sql`
6. `chat_migration.sql`
7. `migration_modernist_v2.sql`
8. `social_links_migration.sql`
9. `chat_widget_toggle_migration.sql`
10. `profile_stats_migration.sql`
11. `chat_assistant_profile_migration.sql`

## Deployment

Deploy on Vercel by:

1. Importing the GitHub repository.
2. Adding all required environment variables.
3. Running the standard Next.js build.
4. Confirming Supabase migrations have been applied.
5. Verifying public routes, admin login, chat, contact delivery, image storage, and analytics.

The standard scripts are:

```bash
npm run dev
npm run build
npm run lint
npm test
npm start
```

## Repository State

The working tree is clean.

In short, this project is a production-oriented portfolio CMS: the public site is dynamic, content is Supabase-backed, assets are centrally managed, and the owner has analytics and editing tools without requiring direct code changes.
