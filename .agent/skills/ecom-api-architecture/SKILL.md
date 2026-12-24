---
name: ecom-api-architecture
description: Core folder structure, repository pattern, REST + gRPC separation, validation, and shared libs conventions for ecom-api microservices. Use when creating or extending any NestJS microservice or API in ecom-api.
---

# `ecom-api` Microservice Architecture & Conventions

## 1. Monorepo Layout

```text
ecom-api/
├── apps/
│   ├── api-gateway/
│   ├── auth-service/
│   └── product-service/
├── libs/
│   └── common/
│       └── src/
│           ├── constants/
│           ├── decorators/
│           ├── grpc/              # Shared .proto files (auth.proto, product.proto, ...)
│           ├── guards/            # Shared guards (PermissionGuard, ...)
│           ├── interfaces/
│           └── redis/             # Shared RedisModule, RedisService, CacheKeys
├── nest-cli.json
├── package.json
└── tsconfig.json                  # @app/common -> ./libs/common/src
```

## 2. Standard Service Structure (`apps/<service-name>/`)

```text
apps/<service-name>/
├── .env
├── prisma.config.ts
├── prisma/
│   └── schema.prisma
└── src/
    ├── main.ts                    # HTTP + gRPC bootstrap + global ValidationPipe
    ├── <service>.module.ts        # Root module (ConfigModule, PrismaModule, RepositoriesModule, RedisModule, ApiModule)
    ├── apis/                      # All API modules, controllers, services, DTOs
    │   ├── main/
    │   │   └── api.module.ts      # Aggregates all API controllers, services, JwtModule, gRPC ClientsModule
    │   └── <feature>/
    │       ├── dto/
    │       │   └── <feature>.dto.ts
    │       ├── <feature>.controller.ts
    │       ├── <feature>-grpc.controller.ts   # Separate controller for @GrpcMethod handlers
    │       └── <feature>.service.ts
    ├── auth/                      # Local JWT verification guard (JwtAuthGuard)
    ├── config/
    │   └── env.schema.ts          # Zod env validation
    ├── constants/
    │   ├── index.ts
    │   └── permissions.constants.ts
    ├── generated/
    │   └── prisma/                # Generated Prisma Client
    ├── prisma/
    │   ├── prisma.module.ts
    │   └── prisma.service.ts
    └── repositories/
        ├── base.repository.ts     # Abstract BaseRepository<TEntity, ..., TInclude>
        ├── <model>.repository.ts
        ├── repositories.module.ts # @Global() module exporting all repositories
        └── index.ts
```

## 3. Key Architectural Rules

1. **API Organization (`src/apis/`)**:
   - All feature controllers, services, and DTOs live under `src/apis/<feature>/`.
   - `src/apis/main/api.module.ts` (`ApiModule`) registers all feature controllers, services, `JwtModule`, and `ClientsModule` (gRPC), and is imported by the root `<service>.module.ts`.
2. **REST vs gRPC Separation**:
   - Never mix `@GrpcMethod` into HTTP REST controllers.
   - Place gRPC handlers in a dedicated `*-grpc.controller.ts` file and delegate to the feature service.
   - Store `.proto` files in `libs/common/src/grpc/`.
3. **Abstract Repository Pattern (`src/repositories/`)**:
   - Every Prisma model has a repository extending `BaseRepository`.
   - Do **not** hardcode `include` or complex `where` queries inside repository methods; pass `where`, `include`, `orderBy`, `skip`, `take` as options from the service layer.
4. **Authentication & Permissions**:
   - Each service verifies JWTs locally using `JwtAuthGuard` with `JWT_ACCESS_SECRET`.
   - `PermissionGuard` (from `@app/common`) checks `RedisService` cache first, and falls back to `auth-service` via gRPC (`GetUserPermissions`) if not cached.
   - Define permission constants in `src/constants/permissions.constants.ts` and use `@RequirePermissions(...)` on protected routes.
5. **Validation & Pagination**:
   - Enable `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` globally in `main.ts`.
   - Use `class-validator` and `class-transformer` DTOs for all request bodies.
   - Server-side paginated list endpoints use `POST /api/<resource>/list` returning `{ data, pagination: { per_page, page, found, total, total_pages } }`.
