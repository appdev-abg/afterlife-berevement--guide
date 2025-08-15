# Railway Deployment (Easier Alternative to Vercel)

## Why Railway Might Work Better

Railway is simpler for Express.js apps and requires less configuration than Vercel.

## Railway Deployment Steps

### 1. Upload to GitHub (Same as Before)
```bash
git init
git add .
git commit -m "Import Afterlife app"
git push origin main
```

### 2. Deploy to Railway
1. Go to **railway.app**
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `afterlife-app` repository
5. Railway will automatically detect Node.js and deploy

### 3. Add PostgreSQL Database
1. In Railway dashboard → **"New Service"**
2. Select **"Database"** → **"PostgreSQL"**
3. Copy the `DATABASE_URL` connection string

### 4. Import Your Database
```bash
psql "RAILWAY_DATABASE_URL" < database_backup.sql
```

### 5. Set Environment Variables
In Railway → **Variables** tab:
```
DATABASE_URL=postgresql://... (from step 3)
STRIPE_SECRET_KEY=sk_...
RESEND_API_KEY=re_...
SESSION_SECRET=random_string
NODE_ENV=production
```

### 6. Redeploy
Railway will automatically redeploy with new environment variables.

## Advantages of Railway

- **Simpler setup** (no vercel.json needed)
- **Better Express.js support** 
- **Automatic deployments**
- **Lower cost** ($5-25/month vs $40/month)
- **Less configuration required**

## Your App Will Be Live

- URL: `https://your-app-name.up.railway.app`
- All features working
- Database preserved
- Authentication system functional

**Total time**: 20-30 minutes
**Cost**: $5-25/month

## Comparison

| Platform | Setup Time | Configuration | Cost |
|----------|------------|---------------|------|
| **Railway** | 20 min | Minimal | $5-25/month |
| **Vercel** | 30 min | More complex | $40/month |

Railway is often easier for full-stack Node.js applications like your Afterlife app.