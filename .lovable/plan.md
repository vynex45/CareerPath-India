
## Scope

Extend the existing app. No existing route, component, style, or backend behavior is removed or restyled. All new work is additive.

## 1. Database (Lovable Cloud)

New table `careers_live` designed to hold 10,000+ rows with all detail-page fields as columns/JSONB so the UI never needs code changes when new careers are added.

Columns (high level):
- Identity: `slug` (unique), `name`, `short_name`, `category`, `sub_category`, `sector` (`government` | `private` | `both`), `tags[]`, `is_active`, `is_featured`, `emoji`, `hero_image_url`.
- Overview: `tagline`, `description`, `daily_responsibilities[]`, `work_environment`, `physical_requirement`, `work_life_balance` (1–5), `remote_friendly` (bool), `women_friendly` (bool), `future_proof` (bool), `ai_automation_risk` (`low`|`medium`|`high`), `demand_score` (0–100).
- Entry: `min_education` (`10th`|`12th`|`ITI`|`Diploma`|`Graduate`|`PostGraduate`), `required_subjects[]`, `required_skills[]`.
- Learning path (JSONB): `qualifications`, `courses`, `diplomas`, `degrees`, `certifications`, `entrance_exams`, `eligibility`, `top_colleges` (`{ government[], private[] }`), `scholarships`, `fees_inr`, `duration`.
- Career: `roadmap` (JSONB steps), `salary` (JSONB: `{ entry, mid, senior, government, private, international, currency }`), `promotion_path[]`, `recruiters` (`{ government[], private[] }`).
- Extras: `faqs` (JSONB `[{q,a}]`), `related_slugs[]`, `videos` (JSONB `[{title,url}]`), `books` (JSONB `[{title,author,url}]`), `news_url`.
- SEO: `seo_title`, `seo_description`.

Indexes: `slug` unique, GIN on `tags`, `required_skills`, `to_tsvector('simple', name || ' ' || coalesce(description,''))` for full-text; btree on `category`, `sector`, `min_education`, `demand_score`.

RLS:
- Public `SELECT` on active rows (`is_active = true`).
- Admin-only `INSERT/UPDATE/DELETE` via existing `has_role(auth.uid(),'admin')`.
- Standard `service_role` grants.

New table `career_faves` (`user_id`, `career_slug`) — optional lightweight bookmarks for the compare page (user-scoped RLS). Reuses existing `saved_items` if simpler; will use `saved_items` with `kind='career'` instead — no new table needed.

## 2. Seeding (~300 careers)

Idempotent SQL seed covering every sector the user listed: Defence (Army/Navy/Air Force/Coast Guard/BSF/CRPF/CISF/ITBP), Civil services (IAS/IPS/IFS/IRS/Judge/Collector), SSC/Banking/Railways/Post/PSUs (ISRO/DRDO/BARC/HAL/BEL/BHEL/ONGC/GAIL/NTPC/SAIL/NPCIL), basic careers (Cleaner, Peon, Driver, Electrician, Plumber, Delivery Partner, ASHA, Anganwadi, etc.), Healthcare, Engineering, Business/Finance, Creative, Education, Agriculture, Law, Hospitality/Aviation, Tech, Media, Sports, Emerging (Drone Pilot, Prompt Engineer, EV Engineer, Climate Scientist, etc.). Each row gets solid defaults; deep fields (colleges/exams/roadmap) filled for the ~120 most-searched; rest have concise but complete entries the admin can enrich.

## 3. Routes (new only)

```
src/routes/
  careers.$slug.tsx          # rich detail page + JSON-LD
  careers.compare.tsx        # side-by-side (up to 4)
  _authenticated/
    admin.careers.tsx        # CRUD list + editor + CSV/JSON bulk import
```

Existing `src/routes/careers.tsx` is upgraded in place (same URL, same look) to:
- Load from DB via a public server fn (falls back to existing static list if the query fails, so nothing breaks).
- Add advanced filter drawer + server-side search input.
- Add "Compare" checkbox per card that pushes to `/careers/compare?slugs=a,b,c`.
- Each card links to `/careers/$slug`.

## 4. Server functions

`src/lib/careers.functions.ts` (public, publishable-key server client):
- `searchCareers({ q, filters, page, pageSize, sort })` — server-side search with all facets (salary band, education, sector, remote, WFH, future demand, physical/office, freelancing, self-employment, startup, international, women-friendly, future-proof, AI-safe, after-10th/12th/ITI/Diploma/Grad/PG, state/language, etc.).
- `getCareer(slug)` — full row for detail page.
- `getCareersBySlugs(slugs[])` — for compare page.
- `listCategories()` — distinct facets for filter UI.

`src/lib/admin.careers.functions.ts` (auth + admin-role check):
- `upsertCareer(row)`, `deleteCareer(id)`, `bulkImportCareers(rows[])` (validates with Zod, chunks 500/insert).

`src/lib/ai/career.functions.ts` — extend `recommendCareers` input schema with: `age, city, state, budget, familyIncome, preferredLanguage, preferredWorkStyle, sectorPreference (gov/private/either)`. Prompt updated to rank with detailed India-specific reasoning and cite matching DB slugs when possible.

## 5. Assessment form

Add a collapsible "More about you (optional)" section on `/assessment` with the new fields. Existing required fields untouched.

## 6. Detail page (`/careers/$slug`)

Sections rendered only when data present, so partial rows stay clean:
Hero (name, tagline, demand/AI-risk badges) · Overview · Daily Responsibilities · Skills & Qualifications · Courses / Degrees / Certifications · Entrance Exams & Eligibility · Top Colleges (Govt / Private) · Scholarships, Fees, Duration · Roadmap timeline · Salary Progression (Govt / Private / International) · Recruiters · Promotion Path · Work Environment / Physical / WLB / Remote · FAQs (accordion) · Related Careers · Videos · Books · Latest News link.

SEO: per-route `head()` with `seo_title`/`seo_description`, `og:*`, `twitter:card`, and JSON-LD `Occupation` schema built from the row.

## 7. Search & Filters

Filter UI is a `<Sheet>` drawer with grouped facets. State lives in URL search params (validated with Zod), so filter combos are shareable and SSR-safe. Server function paginates (24/page) and returns `{ rows, total, facets }`.

## 8. Compare (`/careers/compare?slugs=a,b,c,d`)

Sticky column table: Salary · Qualification · Demand · Future scope · Difficulty · Skills · Working hours · Growth · Promotion · Government opportunities · Private opportunities · International scope. "Add career" combobox with server-side search.

## 9. Admin (`/admin/careers`)

Reuses the pattern from `admin.exams.tsx`:
- Paginated searchable list + split-view editor for every field (JSONB fields edited as JSON with validation + helper templates).
- **Bulk import**: paste CSV or JSON, or drop a `.csv`/`.json` file. Preview diff (create / update / skip), then commit in 500-row chunks. Template download provided.
- Toggle `is_active`, `is_featured`.

Existing `/admin/exams` is untouched.

## 10. Performance & SEO polish

- TanStack Query caching on list/detail queries; `staleTime` 5m for lists, 30m for detail.
- Pagination + optional infinite scroll on the list.
- Detail route sets JSON-LD + canonical + og:image (falls back to a category-derived default when `hero_image_url` is missing).
- `public/sitemap.xml` updated by a small server route `/api/public/sitemap.xml` that streams all active career slugs — the static homepage sitemap stays as fallback.

## 11. Guardrails

- No edits to `Header`, `Footer`, theme, i18n, existing routes' UI, existing exam module, auth flow, or generated Supabase files.
- Existing static `src/data/careers.ts` stays as the SSR fallback for the careers list if DB is empty/unreachable.
- All new server fns use the publishable-key server client for public reads (no service-role in Data API path).

## Technical details

- Model for AI recommendations stays `google/gemini-3-flash-preview`.
- Migration runs first (schema + RLS + grants + indexes), then seed insert runs in a separate step so types regenerate before the new UI code references them.
- Runtime hydration warning on `/auth` from Suspense fragment is unrelated to this upgrade and left alone.

## Out of scope (this pass)

- Image uploads for careers (URLs only; storage bucket can come next).
- Real-time news fetch (we store a `news_url` link only).
- Multilingual translation of all 300 seed careers (English content; `preferredLanguage` still drives AI replies).
