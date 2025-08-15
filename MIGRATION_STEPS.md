# Step-by-Step Migration Instructions

## Prerequisites
- GitHub account
- New hosting platform account (Vercel recommended)
- PostgreSQL database access

## Step 1: Prepare GitHub Repository
```bash
# Extract this zip file
unzip afterlife-export.zip
cd afterlife-export

# Initialize git repository
git init
git add .
git commit -m "Initial import from Replit"

# Create GitHub repo and push
git branch -M main
git remote add origin https://github.com/yourusername/afterlife-app.git
git push -u origin main
```

## Step 2: Set Up Database
### Option A: Vercel PostgreSQL
1. Go to Vercel dashboard
2. Create new project from GitHub
3. Add PostgreSQL database in Storage tab
4. Copy `DATABASE_URL` from environment variables

### Option B: Neon Database
1. Go to neon.tech
2. Create new project
3. Copy connection string

## Step 3: Replace Authentication System
### Remove Replit Auth files:
```bash
rm server/replitAuth.ts
```

### Install NextAuth.js (recommended):
```bash
npm install next-auth @auth/express
```

### Update server/routes.ts:
Replace Replit Auth middleware with NextAuth or standard session management.

## Step 4: Configure Environment Variables
Add these to your hosting platform:
```
DATABASE_URL=your_new_postgresql_connection_string
STRIPE_SECRET_KEY=sk_live_or_test_...
RESEND_API_KEY=re_...
SESSION_SECRET=generate_random_string
NODE_ENV=production
```

## Step 5: Deploy
### Vercel (Recommended):
1. Connect GitHub repository
2. Configure build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables
4. Deploy

### Railway:
1. Connect GitHub
2. Add PostgreSQL service
3. Configure environment variables
4. Deploy

## Step 6: Initialize Database
After deployment, run:
```bash
npm run db:push
```

## Step 7: Test Application
1. Visit your new URL
2. Test login/authentication
3. Verify database connections
4. Test core features

## Troubleshooting
- **Build errors**: Check Node.js version compatibility
- **Database errors**: Verify connection string format
- **Auth issues**: Ensure auth provider is properly configured
- **API errors**: Check environment variables

## Estimated Timeline
- **Basic setup**: 1-2 hours
- **Auth replacement**: 2-4 hours
- **Testing & fixes**: 1-2 hours
- **Total**: 4-8 hours

## Cost Estimates
- **Vercel**: $20-50/month
- **Railway**: $5-25/month
- **DigitalOcean**: $12-30/month

Your app is ready for migration with these steps!