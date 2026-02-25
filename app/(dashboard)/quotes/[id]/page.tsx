'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { toast } from 'sonner';

export default function QuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [quote, setQuote] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchQuote();
  }, [id]);

  async function fetchQuote() {
    try {
      const res = await fetch(`/api/quotes/${id}`);
      const data = await res.json();
      setQuote(data);
      setLineItems(data.lineItems || []);
    } catch (error) {
      console.error('Error fetching quote:', error);
      toast.error('Failed to load quote');
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAsSent() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sent' }),
      });

      if (res.ok) {
        toast.success('Quote marked as sent');
        fetchQuote();
      } else {
        toast.error('Failed to update quote');
      }
    } catch (error) {
      console.error('Error updating quote:', error);
      toast.error('Failed to update quote');
    } finally {
      setUpdating(false);
    }
  }

  async function handleApprove() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });

      if (res.ok) {
        toast.success('Quote approved! Deposit and final invoices have been generated.');
        fetchQuote();
        // Redirect to invoices page after a delay
        setTimeout(() => {
          router.push('/invoices');
        }, 2000);
      } else {
        toast.error('Failed to approve quote');
      }
    } catch (error) {
      console.error('Error approving quote:', error);
      toast.error('Failed to approve quote');
    } finally {
      setUpdating(false);
    }
  }

  async function handleReject() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      });

      if (res.ok) {
        toast.success('Quote rejected');
        fetchQuote();
      } else {
        toast.error('Failed to reject quote');
      }
    } catch (error) {
      console.error('Error rejecting quote:', error);
      toast.error('Failed to reject quote');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!quote) {
    return <div className="flex items-center justify-center min-h-screen">Quote not found</div>;
  }

  const statusColors: Record<string, 'secondary' | 'default' | 'destructive'> = {
    draft: 'secondary',
    sent: 'default',
    approved: 'default',
    rejected: 'destructive',
  };

  const statusVariant = quote.status && statusColors[quote.status] ? statusColors[quote.status] : 'secondary';

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{quote.quoteNumber}</h1>
          <p className="text-muted-foreground">
            Project: <Link href={`/projects/${quote.projectId}`} className="hover:underline">{quote.projectName}</Link>
          </p>
        </div>
        <Badge variant={statusVariant}>{quote.status || 'draft'}</Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-medium">
                <Link href={`/clients/${quote.clientId}`} className="hover:underline">
                  {quote.clientName}
                </Link>
              </p>
            </div>
            {quote.clientEmail && (
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p>{quote.clientEmail}</p>
              </div>
            )}
            {quote.clientPhone && (
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p>{quote.clientPhone}</p>
              </div>
            )}
            {quote.clientAddress && (
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="whitespace-pre-line">{quote.clientAddress}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quote Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Quote Number</p>
              <p className="font-medium">{quote.quoteNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p>{quote.createdAt && formatDate(quote.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={statusVariant}>{quote.status || 'draft'}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 font-medium text-sm text-muted-foreground pb-2 border-b">
              <div className="col-span-6">Description</div>
              <div className="col-span-2 text-right">Quantity</div>
              <div className="col-span-2 text-right">Unit Price</div>
              <div className="col-span-2 text-right">Amount</div>
            </div>
            {lineItems.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-4">
                <div className="col-span-6">{item.description}</div>
                <div className="col-span-2 text-right">{item.quantity}</div>
                <div className="col-span-2 text-right">{formatCurrency(item.unitPrice)}</div>
                <div className="col-span-2 text-right font-medium">{formatCurrency(item.amount)}</div>
              </div>
            ))}
            
            <div className="pt-4 border-t space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-medium">{formatCurrency(quote.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax:</span>
                <span className="font-medium">{formatCurrency(quote.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total:</span>
                <span>{formatCurrency(quote.total)}</span>
              </div>
            </div>
          </div>

          {quote.notes && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-muted-foreground mb-2">Notes</p>
              <p className="whitespace-pre-line">{quote.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        {quote.status === 'draft' && (
          <>
            <Button onClick={handleMarkAsSent} disabled={updating}>
              {updating ? 'Updating...' : 'Mark as Sent'}
            </Button>
            <Link href={`/quotes/${id}/edit`}>
              <Button variant="outline">Edit Quote</Button>
            </Link>
          </>
        )}
        {quote.status === 'sent' && (
          <>
            <Button onClick={handleApprove} disabled={updating}>
              {updating ? 'Updating...' : 'Approve Quote'}
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={updating}>
              {updating ? 'Updating...' : 'Reject Quote'}
            </Button>
          </>
        )}
        <Link href={`/quotes/${quote.id}/preview`}>
          <Button variant="outline">Preview / Print</Button>
        </Link>
      </div>
    </div>
  );
}
