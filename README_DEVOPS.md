# DevOps & Deployment Guide 🚀

Congratulations! Your CryptoVault app is ready to launch. Here is your step-by-step guide to setting up the **CI/CD Pipeline** and **Deployment**.

## 1. The CI Pipeline (Already Created!)
I have already created a **GitHub Actions** workflow file for you at `.github/workflows/ci.yml`.

**What it does:**
*   Every time you update your code and push to GitHub (`git push`), this robot wakes up.
*   It automatically installs your app, checks for code errors (linting), and verifies that it builds correctly.
*   If you break something, it will show a ❌ on GitHub. If it's good, you get a ✅.

## 2. Deployment (The "CD" Part)
For the absolute simplest and most reliable deployment for Next.js, we will use **Vercel**.

### Step 1: Push to GitHub
1.  Initialize git if you haven't:
    ```bash
    git init
    git add .
    git commit -m "Initial commit of CryptoVault"
    ```
2.  Create a new repository on GitHub.com.
3.  Link and push:
    ```bash
    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
    git branch -M main
    git push -u origin main
    ```

### Step 2: Connect Vercel
1.  Go to [Vercel.com](https://vercel.com) and Sign Up (you can use your GitHub account).
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your `CryptoVault` repository from GitHub.

### Step 3: Configure Environment
**CRITICAL**: Vercel needs your database environment variables to work!
In the Vercel Project Settings (during import or after):
1.  Copy the `DATABASE_URL` from your `.env` file.
2.  Add it to Vercel's **Environment Variables**.
3.  Add `NEXTAUTH_SECRET` (generate a random string or use `openssl rand -base64 32`).
4.  Add `NEXTAUTH_URL` (set it to your Vercel URL, e.g., `https://your-app.vercel.app`).

### Step 4: Deploy!
Click **Deploy**. Vercel will build your app. Once green, your app is live on the internet!

## 3. Database Note
If your database is currently on `localhost` (your laptop), Vercel **cannot** reach it.
*   **Recommended**: Create a free PostgreSQL database on [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
*   **Update**: Change your `DATABASE_URL` in `.env` (and Vercel) to this new cloud database URL.
*   **Migrate**: Run `npx prisma migrate deploy` locally to set up the new cloud database tables.
