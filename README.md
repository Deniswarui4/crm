# Invoice Management System

A full-stack invoice management web application built with Next.js, featuring client management, project tracking, quote generation, and automated invoice creation.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Database**: Neon PostgreSQL
- **ORM**: Drizzle ORM
- **Auth**: NextAuth.js v4
- **UI**: shadcn/ui + Tailwind CSS
- **Icons**: Lucide React

## Features

### 🔐 Authentication
- Single admin user authentication
- Protected routes with middleware
- Credentials-based login

### 👥 Client Management
- Create, edit, and archive clients
- Track client information and billing details
- View all projects and invoices per client

### 📁 Project Management
- Create projects assigned to clients
- Track project status (active, completed, archived)
- View project timeline with quotes and invoices

### 💰 Quote System
- Build quotes with line items
- Auto-calculate subtotals, tax, and totals
- Quote workflow: draft → sent → approved → rejected
- Automatic deposit invoice generation on approval (80%)

### 🧾 Invoice System
- Automated invoice generation:
  - Deposit invoice (80%) when quote approved
  - Final invoice (20%) when project completed
- Unique auto-incremented invoice numbers
- Invoice statuses: draft → sent → paid → overdue
- PDF-ready invoice preview

### ⚙️ Settings
- Company information management
- Branding customization (colors, logo)
- Invoice defaults (tax rate, payment terms, currency)
- Custom invoice/quote prefixes

### 📊 Dashboard
- Total paid and outstanding amounts
- Active projects count
- Recent invoices overview

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Neon PostgreSQL database

### Installation

1. Clone the repository and install dependencies:

\`\`\`bash
npm install
\`\`\`

2. Set up your environment variables in \`.env.local\`:

\`\`\`env
# Database
DATABASE_URL=your_neon_postgres_connection_string

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-generate-with-openssl-rand-base64-32

# Admin Credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
\`\`\`

3. Generate and push the database schema:

\`\`\`bash
npm run db:push
\`\`\`

4. Start the development server:

\`\`\`bash
npm run dev
\`\`\`

5. Open [http://localhost:3000](http://localhost:3000) and login with your admin credentials.

## Database Commands

- \`npm run db:generate\` - Generate migration files
- \`npm run db:push\` - Push schema changes to database
- \`npm run db:studio\` - Open Drizzle Studio (database GUI)

## Project Structure

\`\`\`
├── app/
│   ├── (dashboard)/          # Protected dashboard routes
│   │   ├── dashboard/        # Dashboard page
│   │   ├── clients/          # Client management
│   │   ├── projects/         # Project management
│   │   ├── quotes/           # Quote management
│   │   ├── invoices/         # Invoice management
│   │   └── settings/         # Settings page
│   ├── api/                  # API routes
│   │   ├── auth/             # NextAuth endpoints
│   │   ├── clients/          # Client API
│   │   ├── projects/         # Project API
│   │   └── settings/         # Settings API
│   └── login/                # Login page
├── components/
│   ├── ui/                   # shadcn/ui components
│   └── app-sidebar.tsx       # Main navigation sidebar
├── lib/
│   ├── db/
│   │   ├── schema.ts         # Database schema
│   │   └── index.ts          # Database client
│   ├── auth.ts               # NextAuth configuration
│   └── utils.ts              # Utility functions
└── middleware.ts             # Route protection
\`\`\`

## Usage

### Creating a Client

1. Navigate to **Clients** → **New Client**
2. Fill in client information
3. Click **Create Client**

### Creating a Project

1. Navigate to **Projects** → **New Project**
2. Select a client
3. Enter project details
4. Click **Create Project**

### Generating a Quote

1. Open a project
2. Click **Create Quote**
3. Add line items with descriptions, quantities, and prices
4. Review and send the quote

### Invoice Generation

Invoices are automatically generated:
- **Deposit Invoice (80%)**: Created when a quote is approved
- **Final Invoice (20%)**: Created when a project is marked as completed

## Customization

### Company Branding

Go to **Settings** → **Branding** to customize:
- Primary color
- Invoice accent color
- Company logo

### Invoice Defaults

Go to **Settings** → **Invoices** to configure:
- Invoice prefix (e.g., INV-)
- Quote prefix (e.g., QUO-)
- Tax rate
- Currency
- Payment terms
- Invoice footer text

## License

MIT
