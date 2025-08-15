# Export Checklist for Afterlife App

## Files to Download/Export

### Core Application Code
- [ ] `client/` - React frontend (complete folder)
- [ ] `server/` - Express backend (complete folder) 
- [ ] `shared/` - Shared TypeScript schemas
- [ ] `package.json` - Dependencies
- [ ] `package-lock.json` - Dependency versions
- [ ] `tsconfig.json` - TypeScript configuration
- [ ] `vite.config.ts` - Vite build configuration
- [ ] `tailwind.config.ts` - Tailwind CSS configuration
- [ ] `postcss.config.js` - PostCSS configuration
- [ ] `components.json` - Shadcn UI configuration

### Database Export
```bash
# Run this command in Replit shell to export your data:
pg_dump $DATABASE_URL > afterlife_database_backup.sql

# Download this file before migrating
```

### Environment Variables to Recreate
```
DATABASE_URL=your_new_postgresql_url
STRIPE_SECRET_KEY=your_stripe_key
RESEND_API_KEY=your_resend_key
SESSION_SECRET=random_secret_string
NODE_ENV=production
```

## Current App Statistics
- **Total Source Files**: ~50+ TypeScript/React files
- **Database Tables**: 8+ tables with relationships
- **Features**: Authentication, payments, document management, regional tasks
- **Dependencies**: 80+ npm packages

## Quick Migration Steps

1. **Download all files** from this Replit
2. **Export database** using the pg_dump command above
3. **Choose hosting platform** (Vercel recommended)
4. **Upload to GitHub** (required for most platforms)
5. **Replace authentication** (remove Replit Auth)
6. **Deploy and test**

## Recommended Migration Path: Vercel

**Why Vercel**: 
- Seamless GitHub integration
- Built-in PostgreSQL database
- Automatic deployments
- Good React/Node.js support

**Cost**: ~$20/month for hobby projects with database

**Time**: 2-4 hours for complete migration

Would you like help with any specific step?