import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quotes, quoteLineItems, projects, clients, invoices, invoiceLineItems, settings } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quoteId = parseInt(id);

    const [quote] = await db
      .select({
        id: quotes.id,
        quoteNumber: quotes.quoteNumber,
        status: quotes.status,
        subtotal: quotes.subtotal,
        taxAmount: quotes.taxAmount,
        total: quotes.total,
        notes: quotes.notes,
        createdAt: quotes.createdAt,
        projectId: projects.id,
        projectName: projects.name,
        clientId: clients.id,
        clientName: clients.name,
        clientCompany: clients.company,
        clientEmail: clients.email,
        clientPhone: clients.phone,
        clientAddress: clients.billingAddress,
      })
      .from(quotes)
      .leftJoin(projects, eq(quotes.projectId, projects.id))
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(quotes.id, quoteId));

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    const lineItems = await db
      .select()
      .from(quoteLineItems)
      .where(eq(quoteLineItems.quoteId, quoteId))
      .orderBy(quoteLineItems.order);

    return NextResponse.json({ ...quote, lineItems });
  } catch (error) {
    console.error('Quote fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch quote' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quoteId = parseInt(id);
    const body = await request.json();

    const [updated] = await db
      .update(quotes)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(quotes.id, quoteId))
      .returning();

    // If quote is being approved, generate invoices
    if (body.status === 'approved') {
      await generateInvoicesFromQuote(quoteId);
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Quote update error:', error);
    return NextResponse.json({ error: 'Failed to update quote' }, { status: 500 });
  }
}

async function generateInvoicesFromQuote(quoteId: number) {
  try {
    // Get quote details
    const [quote] = await db
      .select()
      .from(quotes)
      .where(eq(quotes.id, quoteId));

    if (!quote) return;

    // Get settings for invoice prefix
    const [appSettings] = await db.select().from(settings).limit(1);
    const prefix = appSettings?.invoicePrefix || 'INV-';

    // Get quote line items
    const lineItems = await db
      .select()
      .from(quoteLineItems)
      .where(eq(quoteLineItems.quoteId, quoteId))
      .orderBy(quoteLineItems.order);

    // Calculate deposit (80% of total)
    const quoteTotal = parseFloat(quote.total);
    const depositAmount = quoteTotal * 0.8;
    const finalAmount = quoteTotal * 0.2;

    // Get next invoice numbers
    const lastInvoice = await db
      .select()
      .from(invoices)
      .orderBy(invoices.id)
      .limit(1);
    
    let nextNumber = lastInvoice.length > 0 ? lastInvoice[0].id + 1 : 1;

    // Create deposit invoice (80%)
    const depositInvoiceNumber = `${prefix}${String(nextNumber).padStart(4, '0')}`;
    const [depositInvoice] = await db.insert(invoices).values({
      projectId: quote.projectId,
      quoteId: quote.id,
      invoiceNumber: depositInvoiceNumber,
      type: 'deposit',
      status: 'draft',
      subtotal: (depositAmount / 1.16).toFixed(2), // Assuming 16% tax
      taxAmount: (depositAmount - (depositAmount / 1.16)).toFixed(2),
      total: depositAmount.toFixed(2),
      notes: 'Deposit invoice (80% of project total)',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    }).returning();

    // Create deposit invoice line items (80% of each line item)
    for (const item of lineItems) {
      const itemAmount = parseFloat(item.amount) * 0.8;
      await db.insert(invoiceLineItems).values({
        invoiceId: depositInvoice.id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: itemAmount.toFixed(2),
        order: item.order,
      });
    }

    // Create final invoice (20%)
    nextNumber++;
    const finalInvoiceNumber = `${prefix}${String(nextNumber).padStart(4, '0')}`;
    const [finalInvoice] = await db.insert(invoices).values({
      projectId: quote.projectId,
      quoteId: quote.id,
      invoiceNumber: finalInvoiceNumber,
      type: 'final',
      status: 'draft',
      subtotal: (finalAmount / 1.16).toFixed(2),
      taxAmount: (finalAmount - (finalAmount / 1.16)).toFixed(2),
      total: finalAmount.toFixed(2),
      notes: 'Final invoice (20% of project total)',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    }).returning();

    // Create final invoice line items (20% of each line item)
    for (const item of lineItems) {
      const itemAmount = parseFloat(item.amount) * 0.2;
      await db.insert(invoiceLineItems).values({
        invoiceId: finalInvoice.id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: itemAmount.toFixed(2),
        order: item.order,
      });
    }

    console.log(`Generated invoices for quote ${quoteId}: ${depositInvoiceNumber}, ${finalInvoiceNumber}`);
  } catch (error) {
    console.error('Error generating invoices:', error);
  }
}
