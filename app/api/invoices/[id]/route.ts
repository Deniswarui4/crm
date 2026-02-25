import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { invoices, invoiceLineItems, projects, clients, quotes } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const invoiceId = parseInt(id);

    const [invoice] = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        type: invoices.type,
        status: invoices.status,
        subtotal: invoices.subtotal,
        taxAmount: invoices.taxAmount,
        total: invoices.total,
        amountPaid: invoices.amountPaid,
        notes: invoices.notes,
        dueDate: invoices.dueDate,
        paidAt: invoices.paidAt,
        createdAt: invoices.createdAt,
        quoteId: invoices.quoteId,
        projectId: projects.id,
        projectName: projects.name,
        clientId: clients.id,
        clientName: clients.name,
        clientCompany: clients.company,
        clientEmail: clients.email,
        clientPhone: clients.phone,
        clientAddress: clients.billingAddress,
      })
      .from(invoices)
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(invoices.id, invoiceId));

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const lineItems = await db
      .select()
      .from(invoiceLineItems)
      .where(eq(invoiceLineItems.invoiceId, invoiceId))
      .orderBy(invoiceLineItems.order);

    // Get quote total if this invoice is linked to a quote
    let quoteTotal = null;
    if (invoice.quoteId) {
      const [quoteData] = await db
        .select({ total: quotes.total })
        .from(quotes)
        .where(eq(quotes.id, invoice.quoteId));
      quoteTotal = quoteData?.total;
    }

    return NextResponse.json({ ...invoice, lineItems, quoteTotal });
  } catch (error) {
    console.error('Invoice fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const invoiceId = parseInt(id);
    const body = await request.json();

    console.log('Updating invoice:', invoiceId, 'with data:', body);

    // Convert paidAt to Date if it's a string
    if (body.paidAt && typeof body.paidAt === 'string') {
      body.paidAt = new Date(body.paidAt);
    }

    const [updated] = await db
      .update(invoices)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(invoices.id, invoiceId))
      .returning();

    console.log('Invoice updated successfully:', updated);
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Invoice update error:', error);
    return NextResponse.json({ 
      error: 'Failed to update invoice',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
