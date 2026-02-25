# Troubleshooting Guide

## Preview Pages Not Loading (styled-jsx / Printer error)

If you're seeing errors about `styled-jsx`, `Printer is not defined`, or event handlers in Server Components when accessing preview pages, this is a Next.js caching issue.

### Solution:

1. **Stop the development server** (Ctrl+C or Cmd+C)

2. **Clear the Next.js cache:**
   ```bash
   rm -rf .next
   ```
   
   On Windows PowerShell:
   ```powershell
   Remove-Item -Recurse -Force .next
   ```

3. **Restart the development server:**
   ```bash
   npm run dev
   ```

4. **Hard refresh your browser:**
   - Chrome/Edge: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Firefox: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)

### Why This Happens

Next.js caches compiled pages in the `.next` directory. When we make significant changes to Server Components (like removing event handlers), the cache can sometimes serve old versions of the code.

## Other Common Issues

### Database Connection Errors

**Symptom:** `Failed to connect to database` or `Connection refused`

**Solution:**
1. Check your `.env.local` file has the correct `DATABASE_URL`
2. Verify your Neon database is active
3. Test connection with Drizzle Studio: `npm run db:studio`

### Authentication Not Working

**Symptom:** Can't login or redirected to login repeatedly

**Solution:**
1. Verify `NEXTAUTH_SECRET` is set in `.env.local`
2. Check `NEXTAUTH_URL` matches your development URL
3. Verify `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set
4. Clear browser cookies for localhost

### TypeScript Errors

**Symptom:** Red squiggly lines or build errors

**Solution:**
1. Restart TypeScript server in VS Code: Cmd/Ctrl+Shift+P → "TypeScript: Restart TS Server"
2. Check `tsconfig.json` paths are correct
3. Run `npm install` to ensure all types are installed

### Port Already in Use

**Symptom:** `Port 3000 is already in use`

**Solution:**

Windows:
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

Mac/Linux:
```bash
lsof -ti:3000 | xargs kill -9
```

Or use a different port:
```bash
npm run dev -- -p 3001
```

### Build Errors

**Symptom:** `npm run build` fails

**Solution:**
1. Clear cache: `rm -rf .next`
2. Delete node_modules: `rm -rf node_modules`
3. Reinstall: `npm install`
4. Try build again: `npm run build`

### Slow Performance

**Symptom:** Pages load slowly or queries take too long

**Solution:**
1. Check database indexes (add to frequently queried columns)
2. Use Drizzle Studio to analyze query performance
3. Enable connection pooling in Neon
4. Consider adding caching for static data

### Missing Environment Variables

**Symptom:** `process.env.VARIABLE is undefined`

**Solution:**
1. Ensure `.env.local` exists in project root
2. Restart dev server after adding variables
3. Don't commit `.env.local` to git
4. Use `.env.example` as template

## Getting Help

If you're still experiencing issues:

1. Check the error message carefully
2. Look in the browser console (F12)
3. Check the terminal where `npm run dev` is running
4. Review the relevant documentation files:
   - README.md - General usage
   - SETUP.md - Initial setup
   - PROJECT_OVERVIEW.md - Technical details
   - QUICK_REFERENCE.md - Common patterns

## Reporting Bugs

When reporting issues, include:
- Error message (full stack trace)
- Steps to reproduce
- Your environment (OS, Node version, browser)
- Relevant code snippets
- What you've already tried
