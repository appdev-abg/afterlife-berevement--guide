# Afterlife App - Platform Migration Guide

## Overview
This guide helps you transfer your Afterlife bereavement guide application from Replit to another hosting platform.

## What You Have
- **Frontend**: React + TypeScript with Vite
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Currently using Replit Auth (needs replacement)

## Required Files to Export
- All source code in this repository
- Database schema and data
- Environment variables and secrets

## Platform Options

### 1. Vercel (Recommended for Full-Stack)
**Why**: Excellent for React + Node.js apps, built-in PostgreSQL

**Steps**:
1. Create Vercel account
2. Connect your GitHub repository
3. Add Neon PostgreSQL database
4. Configure environment variables
5. Deploy with automatic CI/CD

**Estimated Cost**: $20-50/month with database

### 2. Railway
**Why**: Simple deployment, good for full-stack apps

**Steps**:
1. Connect GitHub to Railway
2. Deploy both frontend and backend
3. Add PostgreSQL service
4. Configure environment variables

**Estimated Cost**: $5-20/month

### 3. DigitalOcean App Platform
**Why**: Reliable, good pricing

**Steps**:
1. Connect GitHub repository
2. Configure build/run commands
3. Add managed PostgreSQL database
4. Set environment variables

**Estimated Cost**: $12-25/month

## Pre-Migration Steps

### 1. Export Your Database
```bash
# Get your current database URL from Replit secrets
# Run this to export your data:
pg_dump $DATABASE_URL > afterlife_backup.sql
```

### 2. Replace Authentication System
Since Replit Auth won't work elsewhere, you'll need to implement:
- **Option A**: NextAuth.js with Google/GitHub OAuth
- **Option B**: Auth0
- **Option C**: Supabase Auth
- **Option D**: Simple email/password with JWT

### 3. Update Environment Variables
You'll need to recreate these secrets on your new platform:
- `DATABASE_URL` (new PostgreSQL connection)
- `STRIPE_SECRET_KEY` (if using Stripe)
- `RESEND_API_KEY` (for emails)
- New authentication provider keys

## Code Changes Needed

### 1. Remove Replit-Specific Code
- Remove `server/replitAuth.ts`
- Update authentication middleware in `server/routes.ts`
- Remove Replit-specific imports and dependencies

### 2. Update Package.json Scripts
```json
{
  "scripts": {
    "build": "tsc && vite build",
    "start": "node dist/server/index.js",
    "dev": "concurrently \"tsc -w\" \"vite\" \"nodemon dist/server/index.js\"",
    "db:push": "drizzle-kit push:pg"
  }
}
```

### 3. Add Build Configuration
Create `vercel.json` (for Vercel):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server/index.ts",
      "use": "@vercel/node"
    },
    {
      "src": "package.json",
      "use": "@vercel/static-build"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server/index.ts"
    },
    {
      "src": "/(.*)",
      "dest": "/dist/$1"
    }
  ]
}
```

## Migration Checklist

- [ ] Choose hosting platform
- [ ] Export database backup
- [ ] Set up new PostgreSQL database
- [ ] Create new authentication system
- [ ] Update environment variables
- [ ] Test locally with new setup
- [ ] Deploy to new platform
- [ ] Import database data
- [ ] Configure custom domain (optional)
- [ ] Set up monitoring/backups

## Estimated Timeline
- **Simple migration**: 2-4 hours
- **With authentication replacement**: 4-8 hours
- **With custom domain/SSL**: +1 hour

## Support Resources
- Vercel docs: https://vercel.com/docs
- Railway docs: https://docs.railway.app
- DigitalOcean docs: https://docs.digitalocean.com/products/app-platform/

Would you like me to help with any specific step of this migration process?