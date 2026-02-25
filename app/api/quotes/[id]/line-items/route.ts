import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quoteLineItems } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quoteId = parseInt(id);
    const body = await request.json();

    // Insert new line items
    if (body.lineItems && body.lineItems.length > 0) {
      const lineItemsData = body.lineItems.map((item: any) => ({
        quoteId: quoteId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
        order: item.order,
      }));

      await db.insert(quoteLineItems).values(lineItemsData);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Line items creation error:', error);
    return NextResponse.json({ error: 'Failed to create line items' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quoteId = parseInt(id);

    // Delete all line items for this quote
    await db.delete(quoteLineItems).where(eq(quoteLineItems.quoteId, quoteId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Line items deletion error:', error);
    return NextResponse.json({ error: 'Failed to delete line items' }, { status: 500 });
  }
}
