'use client';

import { useEffect, useState } from 'react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function InvoicePreviewPage() {
  const params = useParams();
  const id = params.id as string;
  const [invoice, setInvoice] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);
  const [appSettings, setAppSettings] = useState<any>(null);
  const [quoteTotal, setQuoteTotal] = useState<number | null>(null);
  const [allInvoices, setAllInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [invoiceRes, settingsRes] = await Promise.all([
          fetch(`/api/invoices/${id}`),
          fetch('/api/settings')
        ]);
        
        const invoiceData = await invoiceRes.json();
        const settingsData = await settingsRes.json();
        
        setInvoice(invoiceData);
        setLineItems(invoiceData.lineItems || []);
        setAppSettings(settingsData);
        setQuoteTotal(invoiceData.quoteTotal);

        // Fetch all invoices for this project to calculate remaining
        if (invoiceData.projectId) {
          const projectRes = await fetch(`/api/projects/${invoiceData.projectId}`);
          const projectData = await projectRes.json();
          setAllInvoices(projectData.invoices || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!invoice) {
    return <div className="flex items-center justify-center min-h-screen">Invoice not found</div>;
  }

  // Calculate remaining amount properly
  const projectBudget = quoteTotal ? parseFloat(quoteTotal.toString()) : parseFloat(invoice.total);
  const thisInvoice = parseFloat(invoice.total);
  
  // Calculate total of all invoices BEFORE this one (by date)
  const invoicesBeforeThis = allInvoices
    .filter(inv => new Date(inv.createdAt) < new Date(invoice.createdAt))
    .reduce((sum, inv) => sum + parseFloat(inv.total), 0);
  
  const remaining = projectBudget - invoicesBeforeThis - thisInvoice;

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
                <h2 className="text-5xl font-bold text-gray-200 mb-2">INVOICE</h2>
                <p className="text-sm font-semibold text-gray-900">#{invoice.invoiceNumber}</p>
                <p className="text-xs text-gray-600">{invoice.createdAt && formatDate(invoice.createdAt)}</p>
              </div>
            </div>

            {/* Bill To & Project Details */}
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">BILL TO</h3>
                <p className="text-sm font-semibold text-gray-900">{invoice.clientName}</p>
                {invoice.clientCompany && <p className="text-xs text-gray-600">{invoice.clientCompany}</p>}
                {invoice.clientAddress && <p className="text-xs text-gray-600 whitespace-pre-line">{invoice.clientAddress}</p>}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">PROJECT DETAILS</h3>
                <p className="text-sm font-semibold text-gray-900">{invoice.projectName}</p>
              </div>
            </div>

            {/* Budget Summary */}
            {quoteTotal && (
              <div className="grid grid-cols-4 gap-4 mb-8 bg-gray-50 p-4 rounded">
                <div>
                  <p className="text-xs text-gray-500 mb-1">PROJECT BUDGET</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(projectBudget, appSettings?.currency || undefined)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">THIS INVOICE</p>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(thisInvoice, appSettings?.currency || undefined)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">REMAINING</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(remaining, appSettings?.currency || undefined)}</p>
                </div>
                <div className="flex items-center justify-end">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                    {invoice.type === 'deposit' ? 'Deposit' : invoice.type === 'final' ? 'Final' : 'Full'}
                  </span>
                </div>
              </div>
            )}

            {/* Line Items Table */}
            <div className="mb-8">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900 text-white">
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase">Description</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase">Unit Cost</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase w-20">Qty</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.id} className="border-b border-gray-200">
                      <td className="py-3 px-4 text-sm text-gray-900">{item.description.split(' ')[0]}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{item.description}</td>
                      <td className="text-right py-3 px-4 text-sm text-gray-900">{formatCurrency(item.unitPrice, appSettings?.currency || undefined)}</td>
                      <td className="text-right py-3 px-4 text-sm text-gray-900">{item.quantity}</td>
                      <td className="text-right py-3 px-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(item.amount, appSettings?.currency || undefined)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grand Total */}
            <div className="flex justify-end mb-16">
              <div className="text-right">
                <p className="text-sm text-gray-600 mb-1">Grand Total</p>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(invoice.total, appSettings?.currency || undefined)}</p>
              </div>
            </div>

            {/* Payment Details */}
            {(appSettings?.bankName || appSettings?.bankAccount || appSettings?.mpesaTill || appSettings?.paybill) && (
              <div className="border-t border-gray-200 pt-8 mb-8">
                <h3 className="text-xs font-semibold text-gray-500 mb-4">PAYMENT DETAILS</h3>
                <div className="grid grid-cols-2 gap-8 text-xs text-gray-600">
                  <div>
                    {appSettings?.bankName && <p>Bank: {appSettings.bankName}</p>}
                    {appSettings?.bankAccount && <p>Account: {appSettings.bankAccount}</p>}
                    {appSettings?.mpesaTill && <p>M-Pesa Till: {appSettings.mpesaTill}</p>}
                    {appSettings?.paybill && <p>Paybill: {appSettings.paybill}</p>}
                  </div>
                  <div className="text-right">
                    <p>Authorized Signature:</p>
                    <div className="mt-8 border-t border-gray-300 w-48 ml-auto"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Notes */}
            {invoice.notes && (
              <div className="mb-8">
                <h3 className="text-xs font-semibold text-gray-500 mb-2">NOTES</h3>
                <p className="text-xs text-gray-600 whitespace-pre-line">{invoice.notes}</p>
              </div>
            )}

            {/* Footer */}
            <div className="text-center">
              <p className="text-xs text-gray-500">
                {appSettings?.invoiceFooter || 'Thank you for your business.'}
              </p>
            </div>
          </div>
        </div>

        {/* Fixed Action Buttons - Bottom Right */}
        <div className="print-buttons fixed bottom-8 right-8 flex gap-3 z-50">
          <Link href={`/invoices/${id}`}>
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
            Print
          </Button>
        </div>
      </div>
    </>
  );
}
