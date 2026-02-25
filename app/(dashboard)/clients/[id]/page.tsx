import { db } from '@/lib/db';
import { clients, projects, quotes, invoices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientId = parseInt(id);
  
  const [client] = await db.select().from(clients).where(eq(clients.id, clientId));
  
  if (!client) {
    notFound();
  }

  const clientProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.clientId, clientId));

  const projectIds = clientProjects.map(p => p.id);
  
  const clientInvoices = projectIds.length > 0
    ? await db.select().from(invoices).where(eq(invoices.projectId, projectIds[0]))
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{client.name}</h1>
        <p className="text-muted-foreground">{client.company}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p>{client.email}</p>
            </div>
            {client.phone && (
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p>{client.phone}</p>
              </div>
            )}
            {client.billingAddress && (
              <div>
                <p className="text-sm text-muted-foreground">Billing Address</p>
                <p className="whitespace-pre-line">{client.billingAddress}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projects ({clientProjects.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {clientProjects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="flex items-center justify-between p-2 rounded hover:bg-accent">
                    <span>{project.name}</span>
                    <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                      {project.status}
                    </Badge>
                  </div>
                </Link>
              ))}
              {clientProjects.length === 0 && (
                <p className="text-sm text-muted-foreground">No projects yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {clientInvoices.slice(0, 5).map((invoice) => (
              <Link key={invoice.id} href={`/invoices/${invoice.id}`}>
                <div className="flex items-center justify-between p-2 rounded hover:bg-accent">
                  <div>
                    <p className="font-medium">{invoice.invoiceNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {invoice.createdAt && formatDate(invoice.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(invoice.total)}</p>
                    <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
            {clientInvoices.length === 0 && (
              <p className="text-sm text-muted-foreground">No invoices yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
