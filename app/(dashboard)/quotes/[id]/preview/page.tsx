'use client';

import { useEffect, useState } from 'react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function QuotePreviewPage() {
  const params = useParams();
  const id = params.id as string;
  const [quote, setQuote] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);
  const [appSettings, setAppSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [quoteRes, settingsRes] = await Promise.all([
          fetch(`/api/quotes/${id}`),
          fetch('/api/settings')
        ]);
        
        const quoteData = await quoteRes.json();
        const settingsData = await settingsRes.json();
        
        setQuote(quoteData);
        setLineItems(quoteData.lineItems || []);
        setAppSettings(settingsData);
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

  if (!quote) {
    return <div className="flex items-center justify-center min-h-screen">Quote not found</div>;
  }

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
        {/* Quote Document */}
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
                <h2 className="text-5xl font-bold text-gray-200 mb-2">QUOTE</h2>
                <p className="text-sm font-semibold text-gray-900">#{quote.quoteNumber}</p>
                <p className="text-xs text-gray-600">{quote.createdAt && formatDate(quote.createdAt)}</p>
              </div>
            </div>

            {/* Bill To & Project Details */}
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">BILL TO</h3>
                <p className="text-sm font-semibold text-gray-900">{quote.clientName}</p>
                {quote.clientCompany && <p className="text-xs text-gray-600">{quote.clientCompany}</p>}
                {quote.clientAddress && <p className="text-xs text-gray-600 whitespace-pre-line">{quote.clientAddress}</p>}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2">PROJECT DETAILS</h3>
                <p className="text-sm font-semibold text-gray-900">{quote.projectName}</p>
                {appSettings?.paymentTerms && (
                  <p className="text-xs text-gray-600 mt-1">Payment Terms: {appSettings.paymentTerms}</p>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mb-8">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900 text-white">
                    <th className="text-left py-3 px-4 text-xs font-semibold uppercase">Description</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase w-20">Qty</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase">Unit Price</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.id} className="border-b border-gray-200">
                      <td className="py-3 px-4 text-sm text-gray-900">{item.description}</td>
                      <td className="text-right py-3 px-4 text-sm text-gray-900">{item.quantity}</td>
                      <td className="text-right py-3 px-4 text-sm text-gray-900">{formatCurrency(item.unitPrice, appSettings?.currency || undefined)}</td>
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
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(quote.total, appSettings?.currency || undefined)}</p>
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
            {quote.notes && (
              <div className="mb-8">
                <h3 className="text-xs font-semibold text-gray-500 mb-2">NOTES</h3>
                <p className="text-xs text-gray-600 whitespace-pre-line">{quote.notes}</p>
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
          <Link href={`/quotes/${id}`}>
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
