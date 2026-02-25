import Link from 'next/link';
import { db } from '@/lib/db';
import { invoices, projects, clients } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default async function InvoicesPage() {
  const allInvoices = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      type: invoices.type,
      status: invoices.status,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      createdAt: invoices.createdAt,
      projectId: projects.id,
      projectName: projects.name,
      clientName: clients.name,
    })
    .from(invoices)
    .leftJoin(projects, eq(invoices.projectId, projects.id))
    .leftJoin(clients, eq(projects.clientId, clients.id))
    .orderBy(desc(invoices.createdAt));

  // Group invoices by project
  const invoicesByProject: Record<string, any> = {};
  
  allInvoices.forEach((invoice) => {
    const key = `${invoice.projectId}-${invoice.projectName}`;
    if (!invoicesByProject[key]) {
      invoicesByProject[key] = {
        projectId: invoice.projectId,
        projectName: invoice.projectName,
        clientName: invoice.clientName,
        invoices: [],
      };
    }
    invoicesByProject[key].invoices.push(invoice);
  });

  const projectsList = Object.values(invoicesByProject);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'sent':
        return 'secondary';
      case 'overdue':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'Deposit (80%)';
      case 'final':
        return 'Final (20%)';
      case 'full':
        return 'Full Payment';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">Track and manage your invoices</p>
        </div>
      </div>

      {allInvoices.length > 0 ? (
        <div className="space-y-6">
          {projectsList.map((project: any) => {
            const totalInvoiced = project.invoices.reduce((sum: number, inv: any) => sum + parseFloat(inv.total), 0);
            const totalPaid = project.invoices.reduce((sum: number, inv: any) => sum + parseFloat(inv.amountPaid || '0'), 0);
            const allPaid = project.invoices.every((inv: any) => inv.status === 'paid');

            return (
              <Card key={`${project.projectId}-${project.projectName}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Link href={`/projects/${project.projectId}`} className="hover:underline">
                          {project.projectName}
                        </Link>
                        {allPaid && <Badge variant="default">Fully Paid</Badge>}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Client: {project.clientName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Invoiced</p>
                      <p className="text-xl font-bold">{formatCurrency(totalInvoiced)}</p>
                      <p className="text-xs text-muted-foreground">
                        Paid: {formatCurrency(totalPaid)} • Balance: {formatCurrency(totalInvoiced - totalPaid)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {project.invoices.map((invoice: any) => {
                      const amountPaid = parseFloat(invoice.amountPaid || '0');
                      const total = parseFloat(invoice.total);
                      const balance = total - amountPaid;

                      return (
                        <Link key={invoice.id} href={`/invoices/${invoice.id}`}>
                          <div className="flex items-center justify-between p-4 border rounded hover:bg-accent transition-colors">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium">{invoice.invoiceNumber}</p>
                                <Badge variant="outline">{getTypeLabel(invoice.type)}</Badge>
                                <Badge variant={getStatusColor(invoice.status)}>{invoice.status}</Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>Created: {formatDate(invoice.createdAt)}</span>
                                {invoice.dueDate && <span>Due: {formatDate(invoice.dueDate)}</span>}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold">{formatCurrency(total)}</p>
                              {amountPaid > 0 && (
                                <div className="text-sm">
                                  <span className="text-green-600">Paid: {formatCurrency(amountPaid)}</span>
                                  {balance > 0 && (
                                    <span className="text-orange-600 ml-2">Balance: {formatCurrency(balance)}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No invoices yet</p>
            <p className="text-sm text-muted-foreground">Invoices are automatically generated from approved quotes</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
