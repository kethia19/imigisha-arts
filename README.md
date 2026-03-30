# Imigisha Arts Platform

**Empowering African Women Artists** — A full-stack web platform where African women artists can showcase their work, connect with investors, and access funding opportunities.

**Live URL:** [https://imigisha-arts.vercel.app](https://imigisha-arts.vercel.app)

**Tech Stack:** Next.js 14 · Prisma ORM · Neon PostgreSQL · NextAuth.js · Cloudinary · Resend · Tailwind CSS · Vercel

---

## Features

### Artists
- Register with email OTP verification (via Resend)
- Build a digital portfolio (bio, country, art style)
- Upload artworks to Cloudinary (JPEG, PNG, WebP)
- Edit, delete, manage artwork status

### Investors / Buyers
- Browse & search artworks by category, keyword, price
- Save artworks to favourites
- Shopping cart with checkout flow

### Administrators
- Dashboard with platform statistics
- Manage users (suspend, activate, remove)
- Review and resolve content reports

### Security
- NextAuth.js JWT sessions
- Bcrypt password hashing (12 rounds)
- OTP email verification via Resend
- Role-based access (ARTIST, INVESTOR, ADMIN)
- Server-side route protection

---

## Prerequisites

Before you begin, make sure you have the following installed on your computer:

1. **Node.js** (version 18 or higher) — Download from https://nodejs.org
2. **npm** (comes with Node.js)
3. **Git** — Download from https://git-scm.com

```bash
node --version
npm --version
git --version
```

Each command should print a version number. If any command fails, install that tool first.

---

## Quick Start

### Step 1: Clone the Repository

Open your terminal and run:

```bash
git clone https://github.com/YOUR_USERNAME/imigisha-arts.git
cd imigisha-arts
```

### Step 2: Install Dependencies

Run this command inside the project folder:

```bash
npm install
```

This will install all required packages. Wait until it finishes completely.

### Step 3: Create a Neon PostgreSQL Database

1. Go to https://neon.tech and create a free account
2. Click **"Create Project"**
3. Set the project name to `imigisha-arts`
4. Keep PostgreSQL version as **17** and region as **AWS US East 1**
5. Click **"Create project"**
6. On the next screen, you will see a **connection string** that looks like this:

```
postgresql://neondb_owner:abc123@ep-cool-name-12345.us-east-1.aws.neon.tech/neondb?sslmode=require
```

7. **Copy this entire string** — you will need it in Step 6

### Step 4: Create a Resend Account (for email OTP)

1. Go to https://resend.com and create a free account
2. In the left sidebar, click **"API Keys"**
3. Click **"Create API Key"**
4. Name it `imigisha-arts`, set permission to **Full access**, click **Create**
5. **Copy the API key** (starts with `re_`) — you only see it once!

> **Note:** On the free plan without a verified domain, Resend can only send emails to the email address you signed up with. For testing, use that same email when registering on the platform.

### Step 5: Create a Cloudinary Account (for image uploads)

1. Go to https://cloudinary.com and create a free account
2. On your **Dashboard**, copy these three values:
   - **Cloud Name** (e.g., `dxyz1abc`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (a long string)
3. Now create an **upload preset**:
   - Click the **Settings** icon in the bottom-left
   - Click **"Upload"** in the left menu
   - Scroll down to **"Upload presets"**
   - Click **"Add upload preset"**
   - Set **Upload preset name** to: `imigisha_unsigned`
   - Set **Signing Mode** to: **Unsigned**
   - Optionally set **Folder** to: `imigisha-arts`
   - Click **Save**

### Step 6: Configure Environment Variables

1. In the project root folder, copy the example file:

```bash
cp .env.example .env
```

2. Open the `.env` file in a text editor and fill in every value:

```env
# Paste your Neon connection string from Step 3
DATABASE_URL="postgresql://neondb_owner:abc123@ep-cool-name-12345.us-east-1.aws.neon.tech/neondb?sslmode=require"

# Generate a secret by running this command in your terminal:
# node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# Then paste the output here:
NEXTAUTH_SECRET="paste-your-generated-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Paste your Resend API key from Step 4
RESEND_API_KEY="re_your_api_key_here"
EMAIL_FROM="Imigisha Arts <onboarding@resend.dev>"

# Paste your Cloudinary values from Step 5
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="imigisha_unsigned"
```

3. Save the file.

> **Important:** The `.env` file is in `.gitignore` so your secrets will NOT be pushed to GitHub.

### Step 7: Set Up the Database Tables

Run this command to create all tables in your Neon database:

```bash
npx prisma db push
```

You should see output ending with: `Your database is now in sync with your Prisma schema.`

### Step 8: Seed the Database with Test Data

Run this command to create the default admin, artist, and investor accounts:

```bash
npm run db:seed
```

You should see:

```
✓ Admin created: admin@imigisha.rw
✓ Sample artist created: amina@example.com
✓ Sample investor created: alex@example.com
✅ Seeding complete!
```

---

## Running the Project

Start the development server:

```bash
npm run dev
```

Open your browser and go to: **http://localhost:3000**

You should see the Imigisha Arts landing page. You can now sign in with any of the test accounts below.

---

## Test Accounts

These accounts are created by the seed script. Use them to test all features:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@imigisha.rw | Admin@123 |
| Artist | amina@example.com | Artist@123 |
| Investor | alex@example.com | Invest@123 |

---


## Project Structure

```
imigisha-arts/
├── prisma/
│   ├── schema.prisma       # Database schema (7 models)
│   └── seed.js             # Test data
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/  # NextAuth config
│   │   │   ├── register/            # Registration
│   │   │   ├── verify-otp/          # OTP verification
│   │   │   ├── resend-otp/          # Resend OTP
│   │   │   ├── artworks/            # CRUD artworks
│   │   │   ├── artists/             # Browse artists
│   │   │   ├── favourites/          # Favourites toggle
│   │   │   ├── cart/                # Cart + checkout
│   │   │   ├── profile/             # Profile update
│   │   │   ├── reports/             # Report content
│   │   │   └── admin/               # Admin management
│   │   ├── login/page.js
│   │   ├── register/page.js
│   │   ├── explore/page.js
│   │   ├── dashboard/page.js        # Artist studio
│   │   ├── artists/page.js
│   │   ├── artist/[id]/page.js
│   │   ├── artwork/[id]/page.js
│   │   ├── favourites/page.js
│   │   ├── cart/page.js
│   │   ├── profile/page.js
│   │   ├── admin/page.js
│   │   ├── layout.js
│   │   ├── page.js                  # Landing page
│   │   └── globals.css
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Footer.js
│   │   ├── ArtworkCard.js
│   │   └── Providers.js
│   └── lib/
│       ├── prisma.js                # Prisma singleton
│       ├── email.js                 # Resend OTP
│       ├── cloudinary.js            # Cloudinary config
│       └── auth-helpers.js          # Session helpers
├── .env.example
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/register | — | Register user |
| POST | /api/verify-otp | — | Verify email |
| POST | /api/resend-otp | — | Resend code |
| GET | /api/artworks | — | Browse artworks |
| POST | /api/artworks | Artist | Upload artwork |
| GET/PUT/DELETE | /api/artworks/[id] | Varies | Single artwork |
| GET | /api/artists | — | Browse artists |
| GET | /api/artists/[id] | — | Artist profile |
| GET/POST | /api/favourites | Auth | Toggle favourite |
| GET/POST/DELETE | /api/cart | Auth | Cart management |
| POST | /api/cart/checkout | Auth | Checkout |
| GET/PUT | /api/profile | Auth | User profile |
| POST | /api/reports | Auth | Report content |
| GET/PUT | /api/admin | Admin | Admin operations |

---

## Compliance
- Rwanda Law No. 058/2021 (Data Protection & Privacy)
- Bilingual ready (English + Kinyarwanda)
- Low-bandwidth optimized images via Cloudinary
- HTTPS via Vercel

---

**Kethia Kayigire Ngabire — African Leadership University © 2026**
