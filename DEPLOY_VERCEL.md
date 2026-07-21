# Vercel Deployment Guide (exp)

## 1) Keep environment variables private

- `.env` is ignored by git via `.gitignore`.
- `.env` is also excluded from Vercel uploads via `.vercelignore`.
- Never commit real credentials.

## 2) Required environment variable in Vercel

Set **MONGODB_URI** in Vercel for all environments (`production`, `preview`, `development`).

Use Vercel CLI:

```bash
cd exp
vercel env add MONGODB_URI production
vercel env add MONGODB_URI preview
vercel env add MONGODB_URI development
```

Then paste your MongoDB URI when prompted.

## 3) Preflight before deploy

Your Mongo URI must:

- start with `mongodb://` or `mongodb+srv://`
- include a database name in the path (example: `/expense_tracker`)
- point to a user that has permissions for that DB

MongoDB Atlas checks:

- Database user exists and password is correct
- Network access allows Vercel traffic (commonly `0.0.0.0/0` for quick setup)

## 4) Deploy

```bash
cd exp
vercel
```

For production deployment:

```bash
vercel --prod
```

## 5) Validate after deploy

- Health check: `https://<your-domain>/health`
- Expenses API: `https://<your-domain>/expenses`

If DB config is wrong, API now returns a clear message with deployment-specific hints.
