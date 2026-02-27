# Tennis Lesson Tracker - Deployment Guide

## Deploy to Vercel (Frontend) + Render (Backend + Database)

### Prerequisites
1. Create accounts:
   - [GitHub](https://github.com) - to store your code
   - [Vercel](https://vercel.com) - for frontend hosting
   - [Render](https://render.com) - for backend + database hosting

2. Install Git (if not already installed):
   ```bash
   git --version
   ```

---

## Step 1: Push Code to GitHub

```bash
# In your project directory
cd /Users/r0f019u/workspace/tennis-lesson-tracker

# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Tennis Lesson Tracker"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/tennis-lesson-tracker.git
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy Backend to Render

### 2.1 Create PostgreSQL Database
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **PostgreSQL**
3. Settings:
   - **Name**: `tennis-tracker-db`
   - **Database**: `tennis_tracker`
   - **Region**: Choose closest to you
   - **Plan**: Free
4. Click **Create Database**
5. **SAVE the Internal Database URL** - you'll need it!

### 2.2 Create Web Service (Backend)
1. Click **New +** → **Web Service**
2. Connect your GitHub repository
3. Settings:
   - **Name**: `tennis-tracker-api`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run init-db`
   - **Start Command**: `npm start`
   - **Plan**: Free

4. **Environment Variables** (click Advanced):
   ```
   DATABASE_URL=<paste Internal Database URL from step 2.1>
   FRONTEND_URL=https://your-app-name.vercel.app
   NODE_ENV=production
   ```
   (You'll update FRONTEND_URL after deploying to Vercel)

5. Click **Create Web Service**
6. Wait for deployment (5-10 minutes)
7. **SAVE your backend URL**: `https://tennis-tracker-api.onrender.com`

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Create Environment Variable File
```bash
cd /Users/r0f019u/workspace/tennis-lesson-tracker/frontend
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_API_URL=https://tennis-tracker-api.onrender.com/api
```

Commit this change:
```bash
git add .
git commit -m "Add production API URL"
git push
```

### 3.2 Deploy to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. **Environment Variables**:
   ```
   VITE_API_URL=https://tennis-tracker-api.onrender.com/api
   ```

6. Click **Deploy**
7. Wait for deployment (2-3 minutes)
8. **Your frontend URL**: `https://your-app-name.vercel.app`

---

## Step 4: Update Backend CORS

1. Go back to Render Dashboard
2. Open your backend service
3. Click **Environment**
4. Update `FRONTEND_URL` to your Vercel URL:
   ```
   FRONTEND_URL=https://your-app-name.vercel.app
   ```
5. Save changes (backend will redeploy)

---

## Step 5: Test Your Deployment

1. Visit your Vercel URL: `https://your-app-name.vercel.app`
2. Try creating a client, lesson, etc.
3. Data will be saved in your Render PostgreSQL database

---

## Updating Your App

**When you make changes:**

```bash
# Make your changes locally
# Test with: npm run dev

# Commit and push
git add .
git commit -m "Description of changes"
git push

# Both Vercel and Render will auto-deploy!
```

---

## Free Tier Limits

**Vercel:**
- Unlimited deployments
- 100GB bandwidth/month
- Custom domains supported

**Render:**
- Database: 1GB storage, 90 days retention on free tier
- Backend: Spins down after 15 min of inactivity (wakes up in ~30 seconds)
- 750 hours/month free

**Important:** Render free tier databases expire after 90 days. Upgrade to paid plan ($7/month) for permanent storage.

---

## Troubleshooting

**Backend not connecting to database:**
- Check DATABASE_URL is correct in Render environment variables
- Ensure database and web service are in same region

**Frontend can't reach backend:**
- Check VITE_API_URL in Vercel environment variables
- Check FRONTEND_URL in Render backend environment variables
- Look for CORS errors in browser console

**Database tables not created:**
- Check Render backend logs
- Manually run: Go to Render dashboard → your service → Shell → `npm run init-db`

---

## Your URLs

- **Frontend (Vercel)**: `https://[your-app].vercel.app`
- **Backend (Render)**: `https://[your-api].onrender.com`
- **Database**: Internal Render PostgreSQL

**Local development still works:** Just run `npm run dev` in your project root!
