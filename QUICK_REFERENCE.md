# Quick Reference Guide

## 🚀 Common Commands

### Development
\`\`\`bash
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm run start            # Start production server
\`\`\`

### Database
\`\`\`bash
npm run db:push          # Push schema changes (use during development)
npm run db:generate      # Generate migration files
npm run db:migrate       # Run migrations (use in production)
npm run db:studio        # Open database GUI
\`\`\`

## 📁 File Locations

### Add a New Page
\`\`\`
app/(dashboard)/your-page/page.tsx
\`\`\`

### Add an API Route
\`\`\`
app/api/your-route/route.ts
\`\`\`

### Add a Component
\`\`\`
components/your-component.tsx
\`\`\`

### Modify Database Schema
\`\`\`
lib/db/schema.ts
\`\`\`

## 🎨 Adding shadcn/ui Components

\`\`\`bash
npx shadcn@latest add [component-name]
\`\`\`

Examples:
\`\`\`bash
npx shadcn@latest add calendar
npx shadcn@latest add popover
npx shadcn@latest add command
\`\`\`

## 🗄️ Database Queries

### Basic Query
\`\`\`typescript
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';

const allClients = await db.select().from(clients);
\`\`\`

### With Filter
\`\`\`typescript
import { eq } from 'drizzle-orm';

const client = await db
  .select()
  .from(clients)
  .where(eq(clients.id, clientId));
\`\`\`

### With Join
\`\`\`typescript
const projectsWithClients = await db
  .select({
    projectId: projects.id,
    projectName: projects.name,
    clientName: clients.name,
  })
  .from(projects)
  .leftJoin(clients, eq(projects.clientId, clients.id));
\`\`\`

### Insert
\`\`\`typescript
const [newClient] = await db
  .insert(clients)
  .values({ name: 'John Doe', email: 'john@example.com' })
  .returning();
\`\`\`

### Update
\`\`\`typescript
const [updated] = await db
  .update(clients)
  .set({ name: 'Jane Doe' })
  .where(eq(clients.id, clientId))
  .returning();
\`\`\`

### Delete
\`\`\`typescript
await db.delete(clients).where(eq(clients.id, clientId));
\`\`\`

## 🔐 Authentication

### Get Session (Server Component)
\`\`\`typescript
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const session = await getServerSession(authOptions);
\`\`\`

### Get Session (Client Component)
\`\`\`typescript
'use client';
import { useSession } from 'next-auth/react';

const { data: session, status } = useSession();
\`\`\`

### Sign Out
\`\`\`typescript
'use client';
import { signOut } from 'next-auth/react';

signOut({ callbackUrl: '/login' });
\`\`\`

## 🎯 API Routes

### GET Request
\`\`\`typescript
// app/api/items/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { items } from '@/lib/db/schema';

export async function GET() {
  const allItems = await db.select().from(items);
  return NextResponse.json(allItems);
}
\`\`\`

### POST Request
\`\`\`typescript
export async function POST(request: Request) {
  const body = await request.json();
  const [item] = await db.insert(items).values(body).returning();
  return NextResponse.json(item);
}
\`\`\`

### Dynamic Route
\`\`\`typescript
// app/api/items/[id]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const [item] = await db.select().from(items).where(eq(items.id, id));
  return NextResponse.json(item);
}
\`\`\`

## 🎨 UI Patterns

### Form with Toast
\`\`\`typescript
'use client';
import { toast } from 'sonner';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const res = await fetch('/api/endpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (res.ok) {
      toast.success('Success!');
    } else {
      toast.error('Failed');
    }
  } catch (error) {
    toast.error('An error occurred');
  }
};
\`\`\`

### Loading State
\`\`\`typescript
const [loading, setLoading] = useState(false);

const handleAction = async () => {
  setLoading(true);
  try {
    // do something
  } finally {
    setLoading(false);
  }
};

<Button disabled={loading}>
  {loading ? 'Loading...' : 'Submit'}
</Button>
\`\`\`

### Navigation
\`\`\`typescript
import { useRouter } from 'next/navigation';

const router = useRouter();
router.push('/dashboard');
router.refresh(); // Refresh server components
\`\`\`

## 🎨 Styling

### Tailwind Classes
\`\`\`typescript
<div className="flex items-center justify-between p-4 rounded-lg bg-accent">
  <span className="text-sm font-medium">Label</span>
  <Badge variant="default">Status</Badge>
</div>
\`\`\`

### Conditional Classes
\`\`\`typescript
import { cn } from '@/lib/utils';

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  isDisabled && "disabled-classes"
)}>
\`\`\`

## 🔧 Utility Functions

### Format Currency
\`\`\`typescript
import { formatCurrency } from '@/lib/utils';

formatCurrency(1234.56); // "$1,234.56"
formatCurrency(1234.56, 'EUR'); // "€1,234.56"
\`\`\`

### Format Date
\`\`\`typescript
import { formatDate } from '@/lib/utils';

formatDate(new Date()); // "January 1, 2024"
formatDate('2024-01-01'); // "January 1, 2024"
\`\`\`

## 🐛 Debugging

### Check Database Connection
\`\`\`bash
npm run db:studio
\`\`\`

### View Server Logs
Check terminal where \`npm run dev\` is running

### Clear Next.js Cache
\`\`\`bash
rm -rf .next
npm run dev
\`\`\`

### Check Environment Variables
\`\`\`typescript
console.log('DB URL exists:', !!process.env.DATABASE_URL);
\`\`\`

## 📦 Adding Dependencies

### Regular Dependency
\`\`\`bash
npm install package-name
\`\`\`

### Dev Dependency
\`\`\`bash
npm install -D package-name
\`\`\`

### Common Additions
\`\`\`bash
npm install date-fns          # Date utilities
npm install zod               # Schema validation
npm install @tanstack/react-query  # Data fetching
\`\`\`

## 🚀 Deployment Checklist

- [ ] Set all environment variables in hosting platform
- [ ] Run \`npm run build\` locally to test
- [ ] Push database schema: \`npm run db:push\`
- [ ] Test login with production credentials
- [ ] Configure custom domain (if applicable)
- [ ] Set up monitoring/error tracking
- [ ] Test all major workflows

## 📚 Helpful Links

- [Next.js Docs](https://nextjs.org/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [NextAuth.js Docs](https://next-auth.js.org/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Neon Docs](https://neon.tech/docs/introduction)
