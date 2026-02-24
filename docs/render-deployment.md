# Render Deployment Guide (Ready To Wear)

## Target Architecture (Render)

- `rtw-api` as a Render Web Service (NestJS)
- `rtw-web` as a Render Web Service (Next.js)
- Render PostgreSQL (managed)
- Render Redis (managed)
- S3-compatible object storage for product images (AWS S3, Cloudflare R2, etc.)
- Custom domain: `readytowear.com`

## 1. Create Managed Data Services

1. In Render Dashboard, create a PostgreSQL instance.
2. Create a Redis instance.
3. Copy connection strings:
   - Postgres internal URL for `DATABASE_URL`
   - Redis internal URL for `REDIS_URL`

## 2. Create API Service (`apps/api`)

1. Create a new Web Service from your repo.
2. Root directory: `apps/api`
3. Build command:
   ```bash
   npm install && npm run prisma:generate && npm run build
   ```
4. Start command:
   ```bash
   npm run start
   ```
5. Set environment variables:
   - `NODE_ENV=production`
   - `API_PORT=10000`
   - `DATABASE_URL=<render-postgres-url>`
   - `REDIS_URL=<render-redis-url>`
   - `JWT_SECRET=<strong-secret>`
   - `CORS_ORIGIN=https://readytowear.com`
   - `APP_DOMAIN=readytowear.com`
   - `PAYSTACK_SECRET_KEY=<live-key>`
   - `OPENAI_API_KEY=<key>`
   - `CHOWDECK_API_BASE_URL=<chowdeck-base-url>`
   - `CHOWDECK_API_KEY=<chowdeck-key>`
   - storage vars for image uploads (`AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)

## 3. Create Web Service (`apps/web`)

1. Create a new Web Service from the same repo.
2. Root directory: `apps/web`
3. Build command:
   ```bash
   npm install && npm run build
   ```
4. Start command:
   ```bash
   npm run start
   ```
5. Set environment variables:
   - `NODE_ENV=production`
   - `APP_DOMAIN=readytowear.com`
   - `NEXT_PUBLIC_API_BASE_URL=https://<your-api-service>.onrender.com/api`

## 4. Run Prisma Migrations on Render

After API deploy succeeds, open API Shell and run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

## 5. Configure Custom Domains

1. Attach `readytowear.com` and `www.readytowear.com` to web service.
2. Configure DNS records from your domain provider to Render.
3. Keep API on Render subdomain or attach `api.readytowear.com`.
4. Set webhook URLs:
   - Paystack webhook: `https://<api-domain>/api/payments/webhook/paystack`

## 6. Production Checklist

- Verify `GET /api/health` is healthy.
- Confirm signup/login endpoints for customer/merchant/admin.
- Test checkout with Paystack test/live mode.
- Test delivery quote/book/track flow.
- Validate storefront route: `https://readytowear.com/<merchantSlug>`.

## 7. Scale on Render

- Upgrade service instance sizes for API and Web.
- Add horizontal scaling for API when traffic grows.
- Monitor logs, response time, and memory in Render dashboard.
