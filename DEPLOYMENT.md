# Deployment Guide

## Prerequisites

- A Neon PostgreSQL database
- A hosting platform account (Vercel recommended)
- Git repository (GitHub, GitLab, or Bitbucket)

## Option 1: Deploy to Vercel (Recommended)

Vercel is the easiest deployment option for Next.js applications.

### Step 1: Prepare Your Repository

1. Initialize git (if not already done):
\`\`\`bash
git init
git add .
git commit -m "Initial commit"
\`\`\`

2. Push to GitHub:
\`\`\`bash
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
\`\`\`

### Step 2: Set Up Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Create a new project (or use existing)
3. Copy your connection string
4. Keep it handy for the next step

### Step 3: Deploy to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New" → "Project"
3. Import your Git repository
4. Configure your project:
   - Framework Preset: Next.js (auto-detected)
   - Root Directory: ./
   - Build Command: `npm run build` (default)
   - Output Directory: .next (default)

### Step 4: Configure Environment Variables

In the Vercel project settings, add these environment variables:

\`\`\`env
DATABASE_URL=your_neon_connection_string
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_password
\`\`\`

**Important**: 
- Generate NEXTAUTH_SECRET with: `openssl rand -base64 32`
- Use a strong password for ADMIN_PASSWORD
- NEXTAUTH_URL should be your production URL

### Step 5: Deploy

1. Click "Deploy"
2. Wait for the build to complete
3. Your app will be live at `https://your-project.vercel.app`

### Step 6: Initialize Database

After deployment, you need to push your database schema:

\`\`\`bash
# Set your production DATABASE_URL temporarily
export DATABASE_URL="your_neon_connection_string"

# Push the schema
npm run db:push
\`\`\`

Or use Drizzle Studio to verify:
\`\`\`bash
npm run db:studio
\`\`\`

### Step 7: Test Your Deployment

1. Visit your deployed URL
2. You should be redirected to `/login`
3. Login with your admin credentials
4. Verify all pages load correctly

## Option 2: Deploy to Other Platforms

### Netlify

1. Connect your Git repository
2. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
3. Add environment variables (same as Vercel)
4. Deploy

### Railway

1. Create new project from GitHub repo
2. Add PostgreSQL database (or use Neon)
3. Add environment variables
4. Deploy automatically

### DigitalOcean App Platform

1. Create new app from GitHub
2. Configure build settings
3. Add environment variables
4. Deploy

### Self-Hosted (VPS)

Requirements:
- Node.js 18+
- PM2 or similar process manager
- Nginx (reverse proxy)
- SSL certificate (Let's Encrypt)

Steps:
\`\`\`bash
# Clone repository
git clone your-repo-url
cd your-repo

# Install dependencies
npm install

# Set environment variables
cp .env.example .env
# Edit .env with your values

# Build
npm run build

# Start with PM2
pm2 start npm --name "invoice-app" -- start

# Configure Nginx reverse proxy
# Point to localhost:3000
\`\`\`

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string | `postgresql://user:pass@host/db` |
| `NEXTAUTH_URL` | Your production URL | `https://yourdomain.com` |
| `NEXTAUTH_SECRET` | Secret for JWT signing | Generate with openssl |
| `ADMIN_EMAIL` | Admin login email | `admin@company.com` |
| `ADMIN_PASSWORD` | Admin login password | Use a strong password |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |

## Post-Deployment Checklist

- [ ] Database schema pushed successfully
- [ ] Can login with admin credentials
- [ ] All pages load without errors
- [ ] Can create a client
- [ ] Can create a project
- [ ] Settings page loads and saves
- [ ] Dashboard shows correct data
- [ ] No console errors in browser
- [ ] Mobile responsive design works
- [ ] Dark mode works (if enabled)

## Custom Domain Setup

### Vercel

1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXTAUTH_URL` environment variable
5. Redeploy

### Other Platforms

Follow platform-specific instructions for custom domains.

## Database Migrations

### Development to Production

When you make schema changes:

1. Generate migration:
\`\`\`bash
npm run db:generate
\`\`\`

2. Commit migration files:
\`\`\`bash
git add drizzle/
git commit -m "Add migration"
git push
\`\`\`

3. Run migration in production:
\`\`\`bash
npm run db:migrate
\`\`\`

Or use `db:push` for quick schema updates (development only):
\`\`\`bash
npm run db:push
\`\`\`

## Monitoring & Maintenance

### Recommended Tools

- **Error Tracking**: Sentry
- **Analytics**: Vercel Analytics, Google Analytics
- **Uptime Monitoring**: UptimeRobot, Pingdom
- **Performance**: Vercel Speed Insights

### Database Backups

Neon provides automatic backups. Configure:
1. Go to Neon Console
2. Project Settings → Backups
3. Enable automatic backups
4. Set retention period

### Logs

View logs in your hosting platform:
- **Vercel**: Project → Deployments → View Logs
- **Railway**: Project → Deployments → Logs
- **Self-hosted**: `pm2 logs invoice-app`

## Scaling Considerations

### Database

Neon scales automatically. For high traffic:
- Enable connection pooling
- Add read replicas
- Optimize queries with indexes

### Application

- Vercel scales automatically
- For self-hosted: Use load balancer + multiple instances
- Enable caching where appropriate

## Security Best Practices

1. **Environment Variables**
   - Never commit `.env.local` to git
   - Use strong passwords
   - Rotate secrets regularly

2. **Database**
   - Use SSL connections (Neon default)
   - Limit database user permissions
   - Regular backups

3. **Application**
   - Keep dependencies updated
   - Enable HTTPS only
   - Set secure headers
   - Implement rate limiting

4. **Monitoring**
   - Set up error alerts
   - Monitor failed login attempts
   - Track API usage

## Troubleshooting

### Build Fails

- Check Node.js version (18+)
- Verify all dependencies installed
- Check for TypeScript errors: `npm run build`

### Database Connection Issues

- Verify DATABASE_URL is correct
- Check Neon project is active
- Ensure SSL mode is enabled
- Test connection with Drizzle Studio

### Authentication Issues

- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches deployment URL
- Ensure ADMIN_EMAIL and ADMIN_PASSWORD are set
- Clear browser cookies and try again

### Pages Not Loading

- Check deployment logs for errors
- Verify all environment variables are set
- Check database schema is pushed
- Look for console errors in browser

## Rollback Procedure

If deployment fails:

1. **Vercel**: Go to Deployments → Previous deployment → Promote to Production
2. **Git**: Revert commit and redeploy
3. **Database**: Restore from backup if needed

## Support

For issues:
1. Check deployment logs
2. Review error messages
3. Verify environment variables
4. Test locally with production env vars
5. Check database connectivity

## Updates & Maintenance

### Updating Dependencies

\`\`\`bash
# Check for updates
npm outdated

# Update all dependencies
npm update

# Update specific package
npm install package@latest

# Test thoroughly before deploying
npm run build
npm run dev
\`\`\`

### Deploying Updates

1. Make changes locally
2. Test thoroughly
3. Commit and push to git
4. Automatic deployment (if configured)
5. Verify deployment successful
6. Test production site

## Performance Optimization

1. **Enable Caching**
   - Use Next.js ISR for static pages
   - Cache API responses where appropriate

2. **Optimize Images**
   - Use Next.js Image component
   - Compress images before upload

3. **Database Optimization**
   - Add indexes on frequently queried columns
   - Use database connection pooling
   - Optimize complex queries

4. **CDN**
   - Vercel includes CDN automatically
   - For self-hosted: Use Cloudflare

## Cost Estimation

### Vercel (Hobby Plan - Free)
- Unlimited deployments
- 100GB bandwidth
- Serverless functions
- Automatic SSL

### Vercel (Pro Plan - $20/month)
- Everything in Hobby
- More bandwidth
- Team features
- Priority support

### Neon (Free Tier)
- 0.5GB storage
- Shared compute
- Automatic backups

### Neon (Paid Plans - Starting $19/month)
- More storage
- Dedicated compute
- Better performance

**Total Cost**: $0-40/month depending on usage

## Conclusion

Your invoice management system is now deployed and ready to use! Remember to:
- Keep dependencies updated
- Monitor for errors
- Backup regularly
- Scale as needed

For questions or issues, refer to the documentation files in the repository.
