---
name: ecom-frontend-feature
description: Scaffold or update features in ecom-web following the project's RBAC-inspired Next.js architecture, strict 250-line file limit, icon repository, API/hooks separation, and in-memory auth rules.
---

# Creating a Feature in `ecom-web`

Follow these steps whenever adding a new feature to `ecom-web`:

1. **Define types & endpoints**
   - Add API request/response types in `src/types/<feature>.ts` and re-export from `src/types/index.ts`.
   - Add endpoint path constants in `src/constants/endpoints.ts`.
   - Add React Query cache keys in `src/constants/query-keys.ts`.

2. **Create the feature folder `src/components/<feature>/`**
   - `api/use<Action>.ts`: One file per endpoint using `useQuery` or `useMutation` with `fetcher`, `mutator`, `updater`, or `deleter` from `@/src/lib/api-functions`. Export from `api/index.ts`.
   - `hooks/use<Feature>State.ts`: Extract `useState`, `useCallback`, `useMemo`, and `react-hook-form` logic here. Export from `hooks/index.ts`.
   - `schemas/<feature>-schemas.ts`: Add Zod schemas for any form inputs.
   - Subcomponents (`<Feature>List.tsx`, `<Feature>Form.tsx`, etc.):
     - Use **regular `function` declarations** (never arrow function components).
     - Keep every file under **250 lines**.
     - Use `DataTable`, `Button` (with `loading` prop), `Input`, `Modal`, and icons from `@/src/components/common/icons`.
   - `index.tsx`: Thin `'use client'` orchestrator connecting `hooks/` + `api/` + subcomponents.

3. **Add icons cleanly**
   - Before using a new Lucide icon, create `src/components/common/icons/<Name>Icon.tsx` implementing `IconProps` (`width`, `height`, `className`, `strokeWidth`) and export it from `src/components/common/icons/index.ts`.

4. **Wire the Next.js App Router route**
   - Keep `app/(protected)/<route>/page.tsx` (or `app/(guest)/<route>/page.tsx`) as a **Server Component** that imports and renders the feature component.
   - Protect routes with the `(guest)` or `(protected)` layout (and `withAuth`/`withGuest` HOC when needed).

5. **Verify**
   - Confirm no file exceeds 250 lines.
   - Confirm no direct `lucide-react` imports exist outside `src/components/common/icons/`.
   - Confirm no `localStorage`/`sessionStorage` token usage exists.
   - Run `npm run lint` and `npm run build` in `ecom-web`.
