---
name: ecom-web-architecture
description: Core folder structure, file responsibilities, API vs hooks separation, routing, and state management conventions for ecom-web (Next.js App Router). Use when creating or extending any feature in ecom-web.
---

# `ecom-web` Frontend Architecture & Conventions

## 1. Root Layout (`ecom-web/`)

```text
ecom-web/
├── app/                           # Next.js App Router pages & layouts
│   ├── (guest)/                   # Unauthenticated routes (login, register, forgot/reset password)
│   ├── (protected)/               # Authenticated role-scoped routes
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── seller/
│   │   ├── seller-staff/
│   │   └── super-admin/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── next.config.ts                 # API proxy rewrites (/api/* -> backend services)
└── src/
    ├── components/                # UI components & feature modules
    │   ├── common/                # Reusable UI primitives (Button, Input, Card, Alert, Badge, Table, etc.)
    │   ├── hoc/                   # Route & permission guards (with-auth, with-guest, check-access)
    │   ├── layout/                # App shells (guest-shell, protected-shell)
    │   ├── providers/             # Global providers (QueryClient, AuthContext)
    │   └── <feature>/             # Feature-scoped modules (authentication, profile, products, etc.)
    ├── constants/                 # Static configuration & registries
    │   ├── endpoints/             # API endpoint path definitions per service
    │   ├── permissions/           # Permission code constants
    │   ├── query-keys/            # React Query cache key factories per service
    │   └── routes.ts              # Route paths & role-based navigation options
    ├── contexts/                  # React contexts (auth-context.tsx)
    ├── hooks/                     # Global reusable React hooks (useDebounce, useDisclosure, etc.)
    ├── lib/                       # Core infrastructure (axios-client, api-functions, query-client, env, token-storage)
    ├── types/                     # Shared TypeScript interfaces, DTOs, and enums
    └── utils/                     # Pure utility functions (cn, format, error, url, auth)
```

## 2. Feature Module Structure (`src/components/<feature>/`)

```text
src/components/<feature>/
├── api/                           # API calls & React Query hooks (useQuery / useMutation) ONLY
│   ├── index.ts
│   └── <feature>-api.ts / use-*.ts
├── hooks/                         # React UI state, form state, and filter/pagination hooks ONLY
│   ├── index.ts
│   └── use-*-state.ts / use-*-form.ts
├── schemas/                       # Optional Zod validation schemas
├── <feature>-*.tsx                # Feature UI components
└── index.ts
```

## 3. Key Architectural Rules

1. **Strict `api/` vs `hooks/` Separation**:
   - **`api/`**: Contains **only** API call functions (`fetcher`, `mutator`, `updater`, `deleter`) and React Query hooks (`useQuery`, `useMutation`) that talk to backend endpoints.
   - **`hooks/`**: Contains **only** React hooks for UI state, form state, pagination, filters, and modal/disclosure state. Never place raw Axios/fetch calls or `useQuery`/`useMutation` definitions directly inside `hooks/`.
2. **Endpoints & Query Keys (`src/constants/`)**:
   - Define all backend route paths in `src/constants/endpoints/<service>.ts`.
   - Define all React Query cache keys in `src/constants/query-keys/<service>.ts`.
   - Never hardcode API URLs or query key arrays inside components or hooks.
3. **Types (`src/types/`)**:
   - Mirror backend DTOs, enums, and response shapes in `src/types/<feature>.ts` and re-export from `src/types/index.ts`.
4. **Proxy Rewrites (`next.config.ts`)**:
   - Browser requests use same-origin `/api/*` via `NEXT_PUBLIC_API_BASE_URL=/api` so HttpOnly cookies work cleanly.
   - `next.config.ts` rewrites `/api/<prefix>/*` to the appropriate backend service (`PRODUCT_SERVICE_URL`, `AUTH_SERVICE_URL`, or `API_GATEWAY_URL`).
5. **Routes & Navigation (`src/constants/routes.ts`)**:
   - Register new protected pages under `app/(protected)/<role>/<feature>/page.tsx` and add their route constants and `NAVIGATION_OPTIONS` entries in `src/constants/routes.ts`.

## 4. Checklist for Integrating a New Backend Service

When adding a new microservice (e.g., `order-service`, `inventory-service`) to `ecom-web`, follow these steps in order:

1. **Proxy Rewrites (`next.config.ts`)**:
   - Add the service URL env var (e.g., `ORDER_SERVICE_URL ?? apiGatewayUrl`) and its route prefixes to `next.config.ts` `rewrites()`.
2. **Endpoints (`src/constants/endpoints/<service>.ts`)**:
   - Use `createServiceEndpoints(API_BASE_URL)` to export `<SERVICE>_API_ENDPOINTS` alongside individual `<RESOURCE>_ENDPOINTS` objects (matching `auth-service.ts` and `product-service.ts`).
   - Re-export from `src/constants/endpoints/index.ts`.
3. **Query Keys (`src/constants/query-keys/<service>.ts`)**:
   - Define `<SERVICE>_QUERY_KEYS` and re-export from `src/constants/query-keys/index.ts`.
4. **Types (`src/types/<feature>.ts`)**:
   - Mirror backend DTOs, enums, and response shapes, and re-export from `src/types/index.ts`.
5. **Feature `api/` & `hooks/` (`src/components/<feature>/`)**:
   - `api/`: Create `<feature>-api.ts` (raw `fetcher`/`mutator`/`updater`/`deleter` calls) and split React Query hooks into small feature-specific files (`use-<resource>.ts`), re-exported from `api/index.ts`.
   - `hooks/`: Create UI/form/filter state hooks (`use-*-state.ts`) only, re-exported from `hooks/index.ts`.
6. **UI, Routes & Navigation**:
   - Build feature UI components, add App Router pages under `app/(protected)/<role>/<feature>/page.tsx`, and register them in `src/constants/routes.ts`.

## 5. Local Cache & Pagination Updates (No Unnecessary Refetches)

When creating, updating, or deleting items in paginated or non-paginated lists, **do not** trigger unnecessary backend `GET`/`POST list` refetches via `invalidateQueries` when the mutation response already returns the created/updated entity. Instead, update the React Query cache directly using the helpers in `src/hooks/use-pagination.ts`:

- **Paginated Lists** (`PaginatedResponse<T>`):
  - **Create**: `queryClient.setQueriesData({ queryKey }, (old) => applyPaginatedCreate(old, created))` — prepends the new item and increments `total` and `totalPages`.
  - **Update**: `queryClient.setQueriesData({ queryKey }, (old) => applyPaginatedUpdate(old, updated))` — updates the matching item by `id`.
  - **Delete**: `queryClient.setQueriesData({ queryKey }, (old) => applyPaginatedDelete(old, id))` — removes the item by `id` and decrements `total` and `totalPages`.
- **Non-Paginated Lists** (`T[]`):
  - **Create / Update**: `queryClient.setQueryData(queryKey, (old) => upsertItemInList(old, item))` — inserts or replaces by `id`.
  - **Delete**: `queryClient.setQueryData(queryKey, (old) => removeItemFromList(old, id))` — removes by `id`.
- **Local Pagination State**:
  - Use `usePagination(per_page)` from `src/hooks` when managing `PaginationMeta` (`incrementPagination`, `decrementPagination`, `getPaginationData`).
