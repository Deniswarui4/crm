import Link from 'next/link';
import { db } from '@/lib/db';
import { quotes, projects, clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default async function QuotesPage() {
  const allQuotes = await db
    .select({
      id: quotes.id,
      quoteNumber: quotes.quoteNumber,
      status: quotes.status,
      total: quotes.total,
      createdAt: quotes.createdAt,
      projectName: projects.name,
      clientName: clients.name,
    })
    .from(quotes)
    .leftJoin(projects, eq(quotes.projectId, projects.id))
    .leftJoin(clients, eq(projects.clientId, clients.id))
    .orderBy(quotes.createdAt);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quotes</h1>
          <p className="text-muted-foreground">Manage your project quotes</p>
        </div>
        <Link href="/quotes/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Quote
          </Button>
        </Link>
      </div>

      {allQuotes.length > 0 ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quote #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allQuotes.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell>
                    <Link href={`/quotes/${quote.id}`} className="font-medium hover:underline">
                      {quote.quoteNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{quote.clientName}</TableCell>
                  <TableCell>{quote.projectName}</TableCell>
                  <TableCell>{formatCurrency(quote.total)}</TableCell>
                  <TableCell>
                    <Badge variant={quote.status === 'approved' ? 'default' : 'secondary'}>
                      {quote.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{quote.createdAt && formatDate(quote.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No quotes yet</p>
            <Link href="/quotes/new">
              <Button>Create your first quote</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
