'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { toast } from 'sonner';
import { RecordPaymentDialog } from '@/components/record-payment-dialog';

export default function InvoiceDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [invoice, setInvoice] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

  useEffect(() => {
    fetchInvoice();
    fetchPayments();
  }, [id]);

  async function fetchInvoice() {
    try {
      const res = await fetch(`/api/invoices/${id}`);
      const data = await res.json();
      setInvoice(data);
      setLineItems(data.lineItems || []);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast.error('Failed to load invoice');
    } finally {
      setLoading(false);
    }
  }

  async function fetchPayments() {
    try {
      const res = await fetch(`/api/invoices/${id}/payments`);
      const data = await res.json();
      setPayments(data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  }

  async function handleMarkAsSent() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sent' }),
      });

      if (res.ok) {
        toast.success('Invoice marked as sent');
        fetchInvoice();
      } else {
        const error = await res.json();
        console.error('Update error:', error);
        toast.error('Failed to update invoice');
      }
    } catch (error) {
      console.error('Error updating invoice:', error);
      toast.error('Failed to update invoice');
    } finally {
      setUpdating(false);
    }
  }

  function handlePaymentSuccess() {
    fetchInvoice();
    fetchPayments();
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!invoice) {
    return <div className="flex items-center justify-center min-h-screen">Invoice not found</div>;
  }

  const statusColors: Record<string, 'secondary' | 'default' | 'destructive'> = {
    draft: 'secondary',
    sent: 'default',
    paid: 'default',
    overdue: 'destructive',
  };

  const statusVariant = invoice.status && statusColors[invoice.status] ? statusColors[invoice.status] : 'secondary';

  const totalAmount = parseFloat(invoice.total);
  const amountPaid = parseFloat(invoice.amountPaid || '0');
  const remainingBalance = totalAmount - amountPaid;

  const paymentMethodLabels: Record<string, string> = {
    bank_transfer: 'Bank Transfer',
    mpesa: 'M-Pesa',
    cash: 'Cash',
    check: 'Check',
    other: 'Other',
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{invoice.invoiceNumber}</h1>
          <p className="text-muted-foreground">
            Project: <Link href={`/projects/${invoice.projectId}`} className="hover:underline">{invoice.projectName}</Link>
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={statusVariant}>{invoice.status || 'draft'}</Badge>
          <Badge variant="outline" className="capitalize">{invoice.type}</Badge>
        </div>
      </div>

      {/* Payment Summary Card */}
      {invoice.status !== 'draft' && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Amount Paid</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(amountPaid)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Remaining Balance</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(remainingBalance)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-medium">
                <Link href={`/clients/${invoice.clientId}`} className="hover:underline">
                  {invoice.clientName}
                </Link>
              </p>
            </div>
            {invoice.clientEmail && (
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p>{invoice.clientEmail}</p>
              </div>
            )}
            {invoice.clientPhone && (
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p>{invoice.clientPhone}</p>
              </div>
            )}
            {invoice.clientAddress && (
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="whitespace-pre-line">{invoice.clientAddress}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Invoice Number</p>
              <p className="font-medium">{invoice.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="capitalize">{invoice.type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p>{invoice.createdAt && formatDate(invoice.createdAt)}</p>
            </div>
            {invoice.dueDate && (
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p>{formatDate(invoice.dueDate)}</p>
              </div>
            )}
            {invoice.paidAt && (
              <div>
                <p className="text-sm text-muted-foreground">Paid Date</p>
                <p>{formatDate(invoice.paidAt)}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={statusVariant}>{invoice.status || 'draft'}</Badge>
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
                <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax:</span>
                <span className="font-medium">{formatCurrency(invoice.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total:</span>
                <span>{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-muted-foreground mb-2">Notes</p>
              <p className="whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      {payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{formatCurrency(payment.amount)}</p>
                      <Badge variant="outline">{paymentMethodLabels[payment.paymentMethod] || payment.paymentMethod}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(payment.paymentDate)}
                      {payment.referenceNumber && ` • Ref: ${payment.referenceNumber}`}
                    </p>
                    {payment.notes && (
                      <p className="text-sm text-muted-foreground mt-1">{payment.notes}</p>
                    )}
                  </div>
                  <Link href={`/invoices/${id}/receipt/${payment.id}`}>
                    <Button variant="outline" size="sm">
                      View Receipt
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
        {invoice.status === 'draft' && (
          <Button onClick={handleMarkAsSent} disabled={updating}>
            {updating ? 'Updating...' : 'Mark as Sent'}
          </Button>
        )}
        {invoice.status !== 'paid' && invoice.status !== 'draft' && remainingBalance > 0 && (
          <Button onClick={() => setPaymentDialogOpen(true)}>
            Record Payment
          </Button>
        )}
        <Link href={`/invoices/${invoice.id}/preview`}>
          <Button variant="outline">Preview / Print</Button>
        </Link>
      </div>

      <RecordPaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        invoiceId={id}
        remainingAmount={remainingBalance}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
