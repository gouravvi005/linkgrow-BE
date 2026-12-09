# LinkGrow Backend (NestJS + Prisma + PostgreSQL + Redis)

## Architecture
- **Framework:** NestJS 11 + TypeScript
- **ORM & DB:** Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL
- **Auth & RBAC:** Better Auth + `AuthGuard` + `RolesGuard` (`SUPER_ADMIN`, `ADMIN`, `USER`) + `RbacGuard`
- **Queues & Cache:** Redis + BullMQ (`email`, `analytics-processing`, `webhooks`, `image-processing`, `whatsapp`)
- **Storage & Email:** Cloudflare R2 (`@aws-sdk/client-s3`) + Resend
- **API Docs:** Swagger/OpenAPI at `/api/docs`
- **Logging & Security:** Pino (`nestjs-pino`), Helmet, CORS, XSS middleware, Zod validation, Rate Limiting

## Setup & Installation
```bash
npm install
cp .env.example .env
```

## Database Migrations & Seeding
Ensure PostgreSQL is running (or start via Docker Compose):
```bash
docker compose up -d postgres redis
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

## Running the Backend
```bash
# Development
npm run start:dev

# Production build & start
npm run build
npm run start:prod
```

## Testing
```bash
npm test
```

## Required Environment Variables (`.env.example`)
- `PORT`, `NODE_ENV`
- `DATABASE_URL`
- `REDIS_URL`
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
- `RESEND_API_KEY`, `EMAIL_FROM`
- `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_R2_BUCKET_NAME`, `CLOUDFLARE_R2_ENDPOINT`, `CLOUDFLARE_R2_PUBLIC_URL`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (optional)
