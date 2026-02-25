'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';

export default function ReceiptPage() {
  const params = useParams();
  const invoiceId = params.id as string;
  const paymentId = params.paymentId as string;

  const [invoice, setInvoice] = useState<any>(null);
  const [payment, setPayment] = useState<any>(null);
  const [appSettings, setAppSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [invoiceRes, paymentsRes, settingsRes] = await Promise.all([
          fetch(`/api/invoices/${invoiceId}`),
          fetch(`/api/invoices/${invoiceId}/payments`),
          fetch('/api/settings')
        ]);

        const invoiceData = await invoiceRes.json();
        const paymentsData = await paymentsRes.json();
        const settingsData = await settingsRes.json();

        setInvoice(invoiceData);
        setPayment(paymentsData.find((p: any) => p.id === parseInt(paymentId)));
        setAppSettings(settingsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [invoiceId, paymentId]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!invoice || !payment) {
    return <div className="flex items-center justify-center min-h-screen">Receipt not found</div>;
  }

  const paymentMethodLabels: Record<string, string> = {
    bank_transfer: 'Bank Transfer',
    mpesa: 'M-Pesa',
    cash: 'Cash',
    check: 'Check',
    other: 'Other',
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
          }
          .print-buttons {
            display: none !important;
          }
        }
      `}} />
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
          <div className="bg-white shadow-lg print:shadow-none rounded-lg print:rounded-none p-12 print:p-16">
            
            {/* Header */}
            <div className="flex justify-between items-start mb-12">
              <div>
                {appSettings?.logoUrl ? (
                  <img 
                    src={appSettings.logoUrl} 
                    alt={appSettings.companyName || 'Company Logo'} 
                    className="h-12 mb-3 object-contain"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    {appSettings?.companyName || 'Company Name'}
                  </h1>
                )}
                <p className="text-xs text-gray-600">{appSettings?.companyAddress?.split('\n')[0]}</p>
                <p className="text-xs text-gray-600">{appSettings?.companyPhone} | {appSettings?.companyEmail}</p>
              </div>
              <div className="text-right">
                <h2 className="text-5xl font-bold text-gray-200 mb-2">RECEIPT</h2>
                <p className="text-sm font-semibold text-gray-900">#{payment.id}</p>
                <p className="text-xs text-gray-600">{formatDate(payment.paymentDate)}</p>
              </div>
            </div>

            {/* Receipt Details */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">RECEIVED FROM</h3>
                <p className="text-sm font-semibold text-gray-900">{invoice.clientName}</p>
                {invoice.clientCompany && <p className="text-xs text-gray-600">{invoice.clientCompany}</p>}
                {invoice.clientAddress && <p className="text-xs text-gray-600 whitespace-pre-line">{invoice.clientAddress}</p>}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">PAYMENT DETAILS</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Invoice:</span>
                    <span className="font-medium">{invoice.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium">{paymentMethodLabels[payment.paymentMethod] || payment.paymentMethod}</span>
                  </div>
                  {payment.referenceNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Reference:</span>
                      <span className="font-medium">{payment.referenceNumber}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{formatDate(payment.paymentDate)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Amount Received */}
            <div className="bg-gray-50 p-6 rounded mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Amount Received</p>
                  <p className="text-4xl font-bold text-green-600">{formatCurrency(payment.amount, appSettings?.currency || undefined)}</p>
                </div>
              </div>
            </div>

            {/* Invoice Summary */}
            <div className="mb-8">
              <h3 className="text-xs font-semibold text-gray-500 mb-3">INVOICE SUMMARY</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invoice Total:</span>
                  <span className="font-medium">{formatCurrency(invoice.total, appSettings?.currency || undefined)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Paid:</span>
                  <span className="font-medium text-green-600">{formatCurrency(invoice.amountPaid, appSettings?.currency || undefined)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-gray-900 font-semibold">Balance Due:</span>
                  <span className="font-bold text-orange-600">
                    {formatCurrency(parseFloat(invoice.total) - parseFloat(invoice.amountPaid || '0'), appSettings?.currency || undefined)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {payment.notes && (
              <div className="mb-8">
                <h3 className="text-xs font-semibold text-gray-500 mb-2">NOTES</h3>
                <p className="text-xs text-gray-600 whitespace-pre-line">{payment.notes}</p>
              </div>
            )}

            {/* Footer */}
            <div className="text-center pt-8 border-t">
              <p className="text-xs text-gray-500">
                Thank you for your payment!
              </p>
              {appSettings?.invoiceFooter && (
                <p className="text-xs text-gray-500 mt-2">
                  {appSettings.invoiceFooter}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Fixed Action Buttons - Bottom Right */}
        <div className="print-buttons fixed bottom-8 right-8 flex gap-3 z-50">
          <Link href={`/invoices/${invoiceId}`}>
            <Button variant="outline" size="lg" className="shadow-lg">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <Button 
            size="lg" 
            className="shadow-lg"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4 mr-2" />
            Print Receipt
          </Button>
        </div>
      </div>
    </>
  );
}
