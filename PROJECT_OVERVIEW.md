# Invoice Management System - Project Overview

## 🎯 Project Summary

A professional, full-stack invoice management web application built with modern technologies. The system provides complete client and project management with automated invoice generation based on quote approvals.

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14+ (App Router), React 19
- **Backend**: Next.js API Routes, Server Actions
- **Database**: Neon PostgreSQL (serverless)
- **ORM**: Drizzle ORM
- **Authentication**: NextAuth.js v4 (credentials provider)
- **UI Framework**: shadcn/ui + Tailwind CSS v4
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)

### Key Design Decisions

1. **App Router**: Using Next.js 14+ App Router for better performance and modern patterns
2. **Server Components**: Leveraging React Server Components for data fetching
3. **shadcn/ui**: Component library for consistent, accessible UI
4. **Drizzle ORM**: Type-safe database queries with excellent TypeScript support
5. **Single Admin**: Simplified auth with one admin user (credentials in env)

## 📁 Project Structure

\`\`\`
ridge-crm/
├── app/
│   ├── (dashboard)/              # Protected routes group
│   │   ├── layout.tsx            # Dashboard layout with sidebar
│   │   ├── dashboard/            # Main dashboard
│   │   ├── clients/              # Client management
│   │   │   ├── page.tsx          # List all clients
│   │   │   ├── new/              # Create new client
│   │   │   └── [id]/             # Client detail page
│   │   ├── projects/             # Project management
│   │   │   ├── page.tsx          # List all projects
│   │   │   ├── new/              # Create new project
│   │   │   └── [id]/             # Project detail page
│   │   ├── quotes/               # Quote management
│   │   │   └── page.tsx          # List all quotes
│   │   ├── invoices/             # Invoice management
│   │   │   └── page.tsx          # List all invoices
│   │   └── settings/             # Application settings
│   │       └── page.tsx          # Settings page
│   ├── api/                      # API routes
│   │   ├── auth/[...nextauth]/   # NextAuth endpoints
│   │   ├── clients/              # Client CRUD operations
│   │   ├── projects/             # Project CRUD operations
│   │   └── settings/             # Settings CRUD operations
│   ├── login/                    # Login page
│   │   └── page.tsx
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home (redirects to dashboard)
├── components/
│   ├── ui/                       # shadcn/ui components (21 components)
│   ├── app-sidebar.tsx           # Main navigation sidebar
│   └── providers.tsx             # SessionProvider wrapper
├── lib/
│   ├── db/
│   │   ├── schema.ts             # Drizzle schema definitions
│   │   └── index.ts              # Database client
│   ├── auth.ts                   # NextAuth configuration
│   └── utils.ts                  # Utility functions
├── types/
│   └── next-auth.d.ts            # NextAuth TypeScript types
├── middleware.ts                 # Route protection middleware
├── drizzle.config.ts             # Drizzle configuration
├── .env.local                    # Environment variables (not committed)
└── package.json
\`\`\`

## 🗄️ Database Schema

### Tables

1. **settings** - Application configuration
   - Company info, branding, invoice defaults

2. **clients** - Client information
   - Name, company, email, phone, billing address
   - Archived flag for soft deletes

3. **projects** - Client projects
   - Belongs to a client
   - Status: active, completed, archived
   - Start date, description

4. **quotes** - Project quotes
   - Belongs to a project
   - Status: draft, sent, approved, rejected
   - Auto-calculated totals

5. **quote_line_items** - Quote line items
   - Description, quantity, unit price, amount
   - Ordered list

6. **invoices** - Generated invoices
   - Belongs to a project (and optionally a quote)
   - Type: deposit (80%), final (20%), full
   - Status: draft, sent, paid, overdue
   - Due date, paid date

7. **invoice_line_items** - Invoice line items
   - Description, quantity, unit price, amount
   - Ordered list

### Relations

- Client → Projects (one-to-many)
- Project → Quotes (one-to-many)
- Project → Invoices (one-to-many)
- Quote → Invoices (one-to-many)
- Quote → Line Items (one-to-many)
- Invoice → Line Items (one-to-many)

## 🔄 Business Logic

### Invoice Generation Flow

1. **Quote Created**: User creates quote with line items for a project
2. **Quote Approved**: Status changes to "approved"
3. **Deposit Invoice Auto-Generated**: 
   - 80% of quote total
   - Type: "deposit"
   - Status: "draft"
4. **Project Completed**: User marks project as completed
5. **Final Invoice Auto-Generated**:
   - 20% of quote total
   - Type: "final"
   - Status: "draft"

### Status Workflows

**Quote Statuses**:
- draft → sent → approved ✓
- draft → sent → rejected ✗

**Invoice Statuses**:
- draft → sent → paid ✓
- sent → overdue (if past due date)

**Project Statuses**:
- active → completed → archived

## 🎨 UI Components (shadcn/ui)

Installed components:
- button, card, input, label, form
- select, textarea, table, badge
- dialog, dropdown-menu, separator
- sidebar, avatar, sonner (toasts)
- tabs, sheet, switch, tooltip, skeleton

## 🔐 Authentication & Authorization

- **Single Admin User**: Credentials stored in environment variables
- **NextAuth.js v4**: JWT-based sessions
- **Protected Routes**: Middleware guards all dashboard routes
- **Login Flow**: Redirect to /login if unauthenticated

## 🚀 Getting Started

See [SETUP.md](./SETUP.md) for detailed setup instructions.

Quick start:
\`\`\`bash
npm install
# Configure .env.local with DATABASE_URL and credentials
npm run db:push
npm run dev
\`\`\`

## 📝 Available Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run start\` - Start production server
- \`npm run lint\` - Run ESLint
- \`npm run db:generate\` - Generate migrations
- \`npm run db:push\` - Push schema to database
- \`npm run db:studio\` - Open Drizzle Studio

## 🎯 Features Implemented

✅ Authentication with NextAuth.js
✅ Client management (CRUD)
✅ Project management (CRUD)
✅ Quote listing
✅ Invoice listing
✅ Settings management
✅ Dashboard with metrics
✅ Responsive sidebar navigation
✅ Dark mode support (via shadcn/ui)
✅ Toast notifications
✅ Protected routes
✅ Database schema with relations
✅ Type-safe database queries

## 🔮 Features To Implement

The following features are designed but not yet implemented:

- [ ] Quote creation with line items
- [ ] Quote approval workflow
- [ ] Automatic deposit invoice generation (80%)
- [ ] Automatic final invoice generation (20%)
- [ ] Invoice detail pages with preview
- [ ] Quote detail pages with preview
- [ ] PDF generation for invoices/quotes
- [ ] Mark invoice as paid
- [ ] Mark project as completed
- [ ] Edit client/project functionality
- [ ] Archive client functionality
- [ ] Logo upload for branding
- [ ] Overdue invoice detection
- [ ] Email sending for quotes/invoices

## 🎨 Design Philosophy

- **Minimal & Professional**: Clean interface inspired by Linear and Stripe
- **Type-Safe**: Full TypeScript coverage
- **Accessible**: Using shadcn/ui for WCAG compliance
- **Responsive**: Mobile-first design
- **Fast**: Server components and optimized queries
- **Maintainable**: Clear structure and separation of concerns

## 📊 Database Queries

All database queries use Drizzle ORM with:
- Type safety
- Relation loading
- Aggregations (SUM, COUNT)
- Filtering and ordering
- Joins for related data

## 🔧 Configuration

### Environment Variables

Required:
- \`DATABASE_URL\` - Neon PostgreSQL connection string
- \`NEXTAUTH_URL\` - Application URL
- \`NEXTAUTH_SECRET\` - Secret for JWT signing
- \`ADMIN_EMAIL\` - Admin login email
- \`ADMIN_PASSWORD\` - Admin login password

### Settings (Database)

Configurable via UI:
- Company information
- Branding colors
- Invoice/quote prefixes
- Tax rate
- Currency
- Payment terms
- Invoice footer

## 🚢 Deployment

Recommended: Vercel (zero-config deployment)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

Database: Neon (serverless PostgreSQL) - no additional setup needed

## 📚 Documentation

- [README.md](./README.md) - User-facing documentation
- [SETUP.md](./SETUP.md) - Setup instructions
- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - This file

## 🤝 Contributing

This is a complete starter template. To extend:

1. Add new routes in \`app/(dashboard)/\`
2. Create API routes in \`app/api/\`
3. Extend schema in \`lib/db/schema.ts\`
4. Add components in \`components/\`
5. Use shadcn CLI to add more UI components

## 📄 License

MIT
