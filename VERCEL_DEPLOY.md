# Vercel Deployment Guide

## Prerequisites
- Node.js installed locally
- Vercel CLI (`npm i -g vercel`)
- GitHub account
- External MySQL database (PlanetScale, DigitalOcean, Railway, or any cloud MySQL)

---

## Step 1: Set Up External MySQL Database

### Option A: PlanetScale (Free Tier)
1. Go to https://planetscale.com
2. Sign up with GitHub
3. Create a new database
4. Get connection details from "Connect" tab
5. Run the SQL schema from `server/database/schema.sql`

### Option B: DigitalOcean MySQL
1. Create a MySQL droplet/database
2. Get connection details from the dashboard

### Option C: Railway MySQL
1. Go to https://railway.app
2. Create a new MySQL database
3. Get connection details

---

## Step 2: Prepare Your Database

1. Connect to your MySQL database
2. Run the schema SQL:
```bash
mysql -h your-host -u your-user -p your-database < server/database/schema.sql
```

Or manually execute the contents of `server/database/schema.sql`

---

## Step 3: Deploy to Vercel

### Option A: Via GitHub (Recommended)
1. Push your code to GitHub
2. Go to https://vercel.com
3. Click "Import Project"
4. Select your repository
5. Configure environment variables:
   - `DB_HOST` - Your MySQL host
   - `DB_USER` - Your MySQL username
   - `DB_PASSWORD` - Your MySQL password
   - `DB_NAME` - Database name (car_dealer)
   - `DB_SSL` - Set to "true" for cloud databases
6. Click "Deploy"

### Option B: Via Vercel CLI
1. Install Vercel CLI: `npm i -g vercel`
2. Login: `vercel login`
3. Navigate to project folder
4. Run: `vercel`
5. Set environment variables when prompted
6. Deploy: `vercel --prod`

---

## Step 4: Configure Environment Variables on Vercel

Go to your project dashboard → Settings → Environment Variables:

| Name | Value | Notes |
|------|-------|-------|
| DB_HOST | your-mysql-host | e.g., `aws.connect.psdb.cloud` |
| DB_USER | your-mysql-user | e.g., `your-username` |
| DB_PASSWORD | your-mysql-password | |
| DB_NAME | car_dealer | |
| DB_SSL | true | Required for PlanetScale |

---

## Important Notes

### Session Limitations
Vercel Serverless Functions are **stateless**. The current implementation:
- Admin authentication uses simple cookie checks
- For full admin auth, consider using Vercel's Edge Functions or external services

### Cold Starts
Serverless functions may have cold starts. This is normal for serverless architecture.

### Database Connection Limits
Serverless functions share database connections. Consider:
- Connection pooling (already using serverless-mysql)
- Read replicas for heavy read operations
- Caching with Vercel KV or Upstash

### Admin Panel Security
For production, consider:
- Adding rate limiting
- Using a proper auth service like Auth0 or Clerk
- Implementing CSRF protection

---

## Local Development

```bash
# Install dependencies
npm install

# Start local server (Express, not Vercel)
npm start

# Or use Vercel CLI for serverless simulation
npm i -g vercel
vercel dev
```

---

## Project Structure

```
car-dealer-website/
├── api/                    # Vercel Serverless Functions
│   ├── db.js              # Database configuration
│   ├── cars.js            # Cars API
│   ├── messages.js        # Messages API
│   ├── contact.js         # Contact API
│   └── admin/
│       ├── login.js       # Admin login
│       ├── logout.js      # Admin logout
│       ├── check.js       # Auth check
│       ├── stats.js       # Dashboard stats
│       └── change-password.js
├── public/                 # Static frontend files
│   ├── index.html
│   ├── inventory.html
│   ├── car-details.html
│   ├── admin/
│   ├── css/
│   └── js/
├── vercel.json            # Vercel configuration
└── package.json
```

---

## Troubleshooting

### Database Connection Error
- Verify environment variables are set correctly
- Check if DB_SSL is enabled for cloud databases
- Ensure your database allows external connections

### CORS Errors
- API routes include CORS headers by default
- Check browser console for specific errors

### Images Not Loading
- External images (Unsplash URLs) require internet access
- For local images, host them on a CDN or Vercel Blob
