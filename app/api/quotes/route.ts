import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quotes, quoteLineItems, settings } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Get settings for quote prefix
    const [appSettings] = await db.select().from(settings).limit(1);
    const prefix = appSettings?.quotePrefix || 'QUO-';
    
    // Get the last quote number to generate the next one
    const lastQuote = await db
      .select()
      .from(quotes)
      .orderBy(desc(quotes.id))
      .limit(1);
    
    const nextNumber = lastQuote.length > 0 ? lastQuote[0].id + 1 : 1;
    const quoteNumber = `${prefix}${String(nextNumber).padStart(4, '0')}`;
    
    // Create quote
    const quoteData = {
      projectId: body.projectId,
      quoteNumber,
      status: 'draft' as const,
      subtotal: body.subtotal,
      taxAmount: body.taxAmount,
      total: body.total,
      notes: body.notes || null,
    };
    
    const [quote] = await db.insert(quotes).values(quoteData).returning();
    
    // Create line items
    if (body.lineItems && body.lineItems.length > 0) {
      const lineItemsData = body.lineItems.map((item: any) => ({
        quoteId: quote.id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
        order: item.order,
      }));
      
      await db.insert(quoteLineItems).values(lineItemsData);
    }
    
    return NextResponse.json(quote);
  } catch (error) {
    console.error('Quote creation error:', error);
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}
