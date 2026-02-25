# Setup Guide

## Quick Start

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Set Up Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Create a new project
3. Copy your connection string

### 3. Configure Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`env
# Database - Get this from Neon Console
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# NextAuth - Generate secret with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret-here

# Admin Credentials - Change these!
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=changeme123
\`\`\`

### 4. Push Database Schema

\`\`\`bash
npm run db:push
\`\`\`

This will create all necessary tables in your Neon database.

### 5. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

### 6. Login

1. Open [http://localhost:3000](http://localhost:3000)
2. You'll be redirected to the login page
3. Use the credentials from your \`.env.local\` file

## Database Management

### View Database (Drizzle Studio)

\`\`\`bash
npm run db:studio
\`\`\`

This opens a GUI at [https://local.drizzle.studio](https://local.drizzle.studio) to view and edit your database.

### Generate Migrations

\`\`\`bash
npm run db:generate
\`\`\`

### Apply Migrations

\`\`\`bash
npm run db:migrate
\`\`\`

## Initial Configuration

After logging in for the first time:

1. Go to **Settings**
2. Fill in your company information
3. Set your branding colors
4. Configure invoice defaults (tax rate, payment terms, etc.)

## Workflow

1. **Create Clients**: Add your clients with contact information
2. **Create Projects**: Assign projects to clients
3. **Generate Quotes**: Create quotes with line items for projects
4. **Approve Quotes**: When approved, a deposit invoice (80%) is auto-generated
5. **Complete Projects**: When marked complete, a final invoice (20%) is auto-generated
6. **Track Invoices**: Monitor payment status and outstanding amounts

## Troubleshooting

### Database Connection Issues

- Ensure your DATABASE_URL is correct
- Check that your Neon project is active
- Verify SSL mode is included in the connection string

### Authentication Issues

- Make sure NEXTAUTH_SECRET is set
- Verify NEXTAUTH_URL matches your development URL
- Check that ADMIN_EMAIL and ADMIN_PASSWORD are set correctly

### Build Issues

- Clear \`.next\` folder: \`rm -rf .next\`
- Reinstall dependencies: \`rm -rf node_modules && npm install\`
- Check Node.js version (requires 18+)

## Production Deployment

### Environment Variables

Set these in your hosting platform (Vercel, etc.):

- \`DATABASE_URL\`
- \`NEXTAUTH_URL\` (your production URL)
- \`NEXTAUTH_SECRET\`
- \`ADMIN_EMAIL\`
- \`ADMIN_PASSWORD\`

### Deploy to Vercel

\`\`\`bash
npm run build
vercel deploy
\`\`\`

Or connect your GitHub repository to Vercel for automatic deployments.
