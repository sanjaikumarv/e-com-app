# Frontend Architecture & Coding Rules (`ecom-web`)

These rules apply to every feature and component inside `ecom-web`.

## 1. File Size & Modularity
- **Maximum 250 lines per file.** Split large components, hooks, or helpers before reaching 250 lines.
- Follow SOLID principles: single responsibility per file, zero duplicated logic.
- Reuse existing components from `src/components/common/` and helpers from `src/utils/`.

## 2. Server-First Next.js App Router
- All pages (`app/**/page.tsx`), layouts (`app/**/layout.tsx`), and static UI components must be **Server Components by default**.
- Add `'use client'` **only** to leaf components that require React hooks, browser APIs, event handlers, or Context.
- Keep route groups explicit:
  - `app/(guest)/` — public/unauthenticated routes (`login`, `register`, `forgot-password`, `reset-password`). Authenticated users redirect to `/dashboard`.
  - `app/(protected)/` — authenticated routes (`dashboard`, `sessions`, `profile`, `rbac`). Unauthenticated users redirect to `/login`.
- Wrap client components reading URL search params (e.g., `useSearchParams`) in `<Suspense>`.
- Use `loading.tsx` for route-level loading states.

## 3. Component Style & Naming Convention
- **All files and folders must use `kebab-case`** (e.g., `number-input.tsx`, `sidebar-nav-item.tsx`, `use-login.ts`, `use-debounce.ts`, `landing-page/`, `super-admin/`).
- **Group feature components by user role/action**:
  - `src/components/super-admin/` — `super-admin-dashboard.tsx`, `rbac/`, `users/`
  - `src/components/admin/` — `admin-dashboard.tsx`
  - `src/components/seller/` — `seller-dashboard.tsx`, `seller-staff/`
  - `src/components/seller-staff/` — `seller-staff-dashboard.tsx`
  - `src/components/customer/` — `customer-dashboard.tsx`
  - Shared modules: `common/`, `authentication/`, `profile/`, `landing-page/`, `layout/`, `hoc/`, `providers/`
- **Always use regular `function` declarations** for React components (e.g. `export default function LoginForm(...) {}` or `function RoleList(...) {}`).
- **Never use arrow functions** to define React components.
- Wrap pure list/accordion row components with `memo(...)` when receiving stable callbacks.

## 4. Feature Folder Structure (RBAC Pattern)
Every feature under `src/components/<feature>/` must follow this exact structure:

```text
src/components/<feature>/
├── index.tsx                 # Thin feature orchestrator (calls hooks, renders subcomponents)
├── <SubComponent>.tsx        # Focused UI components (regular function declarations)
├── api/                      # ALL API hooks for this feature (TanStack React Query)
│   ├── index.ts              # Barrel export
│   └── use<Endpoint>.ts      # One dedicated hook per backend endpoint
├── hooks/                    # ALL React state/form/UI logic hooks for this feature
│   ├── index.ts              # Barrel export
│   └── use<Feature>State.ts  # Holds useState, useCallback, useMemo, form state
└── schemas/                  # Optional Zod validation schemas
    └── <feature>-schemas.ts
```

### What goes in `api/` vs `hooks/`?
- **`api/`**: Only TanStack React Query `useQuery` / `useMutation` hooks calling `fetcher`, `mutator`, `updater`, or `deleter` from `@/src/lib/api-functions`.
- **`hooks/`**: All React UI/state/form hooks (`useState`, `useCallback`, `useMemo`, `useForm`). If a component needs multiple `useState` calls or handlers, extract them into `hooks/use<Component>State.ts` and call that single hook inside the component.

## 5. Icons Repository Rule (`src/components/common/icons/`)
- **Never import directly from `lucide-react` anywhere outside `src/components/common/icons/`.**
- Every icon must have its own wrapper file inside `src/components/common/icons/<Name>Icon.tsx`.
- Each icon component must accept customizable `width` and `height` props (with sensible defaults), plus `className` and `strokeWidth`.
- Export all icons from `src/components/common/icons/index.ts` and import them from `@/src/components/common/icons`.

## 6. HTTP Layer & Security Rules
- **Never store access tokens or refresh tokens in `localStorage` or `sessionStorage`.**
- Access tokens live strictly **in memory** inside `src/lib/token-storage.ts`.
- Refresh tokens are managed via HttpOnly cookies sent automatically with `withCredentials: true`.
- `localStorage` holds **only** the boolean login flag under `LOGIN_LOCAL_STORAGE_KEY` (`ecom-login` via `src/lib/browser-database.ts`): set to `true` on login/register/refresh success and `false` on logout/401 failure.
- **Never call `axios.get/post/patch/delete` directly in components or hooks.**
- All HTTP traffic must go through `src/lib/axios-client.ts` (dual `axiosInstance` + `baseAxios` with proactive `isTokenExpired` request refresh + `401` response logout handling) via `fetcher`, `mutator`, `updater`, and `deleter` in `src/lib/api-functions.ts`.
- Route access is guarded by `RedirectGuard` / `withRedirectGuard` (`src/components/hoc/RedirectionGuard.tsx`), checking both `isAuthenticated` and the `ecom-login` flag and redirecting by role (`CUSTOMER`, `SELLER`, `SELLER_STAFF`, `ADMIN`, `SUPER_ADMIN`).
- Action/subject permission gating uses `CheckAccess` / `withCheckAccess` (`src/components/hoc/CheckAccess.tsx`), accepting `action`, `subject`, and `children` (matched against backend `${subject}:${action}` effective permissions).

## 7. Common Utilities & Reusable UI
- Place all shared pure helper functions inside `src/utils/` and import them everywhere (no duplicated helpers).
- Place shared reusable UI components (`Button`, `Input`, `NumberInput`, `DataTable`, `PopupModalWrapper`, `IconWrapper`, `Sidebar`, `SidebarNavItem`, `ProtectedHeader`, `Card`, `Badge`, `Alert`, `PageLoader`) inside `src/components/common/`.
- Wrap every clickable icon button in `IconWrapper` (`src/components/common/IconWrapper.tsx`).
- Render all popup/modal content inside dedicated content components wrapped by `PopupModalWrapper` (`src/components/common/PopupModalWrapper.tsx`).
- `Button` must accept `children`, `loading?: boolean`, and customizable `className`/`variant`, and keep a fixed/preserved width while loading so the layout never shrinks or shifts.
- All data tables must use the reusable TanStack Table component in `src/components/common/DataTable.tsx`.
