# Vercel Deployment Troubleshooting

## Common Deployment Failures & Fixes

### 1. Build Script Issues
**Problem**: Build fails with esbuild or TypeScript errors

**Fix**: Use the updated `package.json` with proper scripts:
```json
{
  "scripts": {
    "build": "vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
    "start": "node dist/index.js",
    "vercel-build": "npm run build"
  }
}
```

### 2. Module Type Issues
**Problem**: "Cannot use import statement outside a module"

**Fix**: Ensure `package.json` has:
```json
{
  "type": "module"
}
```

### 3. Missing Dependencies
**Problem**: Build fails due to missing packages

**Fix**: Check these dependencies are in `package.json`:
- `esbuild`
- `tsx` 
- `typescript`
- `vite`

### 4. Route Configuration
**Problem**: API routes not working after deployment

**Fix**: Ensure `vercel.json` exists with proper routing:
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

### 5. Environment Variables Missing
**Problem**: App crashes due to missing secrets

**Fix**: Add these in Vercel dashboard → Settings → Environment Variables:
```
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_...
RESEND_API_KEY=re_...
SESSION_SECRET=random_string
NODE_ENV=production
```

### 6. Database Connection Issues
**Problem**: "Cannot connect to database"

**Fix**: 
1. Create PostgreSQL database in Vercel Storage
2. Copy exact `DATABASE_URL` from Vercel
3. Import data: `psql $DATABASE_URL < database_backup.sql`

## Alternative Deployment Method

If Vercel continues failing, try **Railway**:

1. Go to railway.app
2. Connect GitHub repository
3. Add PostgreSQL service
4. Set environment variables
5. Deploy automatically

**Railway is simpler** and may work better for your Express.js app.

## Quick Debug Steps

1. **Check build logs** in Vercel dashboard
2. **Verify all files** are in GitHub repository
3. **Test locally** with `npm run build && npm start`
4. **Check environment variables** are set correctly
5. **Try Railway** as backup platform

## What Error Are You Seeing?

Common error messages:
- "Build failed" → Check build scripts
- "Cannot find module" → Missing dependencies
- "Route not found" → Check vercel.json
- "Database error" → Check DATABASE_URL
- "Unauthorized" → Check environment variables

Share the specific error message and I'll provide the exact fix.