# Ready To Wear

Production-ready multi-tenant fashion marketplace with a NestJS API and Next.js storefront.

## Monorepo Structure

- `apps/api` NestJS backend (JWT auth, Prisma, Redis cart locks, Paystack, Chowdeck-style logistics, admin, Swagger)
- `apps/web` Next.js 15 frontend (App Router, TailwindCSS, Framer Motion, modern marketplace UX)
- `docker-compose.yml` local stack (Postgres, Redis, API, Web)
- `docs/render-deployment.md` Render deployment runbook

## Quick Start

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

## Services

- Web: `http://localhost:3000`
- API: `http://localhost:4000/api`
- Swagger: `http://localhost:4000/api/docs`

## Seed Accounts

- Platform admin: `admin@readytowear.com` / `Password123!`
- Brand admin: `brand@northline.com` / `Password123!`

## Routing

- Customer marketplace: `/`
- Merchant login/dashboard route: `/merchant`
- Admin login/dashboard route: `/admin`
- Brand storefront: `/:merchantSlug`
- Product page: `/product/:id`
- Order tracking: `/orders/:id/tracking`
