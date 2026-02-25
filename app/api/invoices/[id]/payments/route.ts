import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { payments, invoices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const invoiceId = parseInt(id);

    const invoicePayments = await db
      .select()
      .from(payments)
      .where(eq(payments.invoiceId, invoiceId))
      .orderBy(payments.paymentDate);

    return NextResponse.json(invoicePayments);
  } catch (error) {
    console.error('Payments fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const invoiceId = parseInt(id);
    const body = await request.json();

    console.log('Recording payment for invoice:', invoiceId, 'data:', body);

    // Get current invoice
    const [invoice] = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, invoiceId));

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const currentPaid = parseFloat(invoice.amountPaid || '0');
    const invoiceTotal = parseFloat(invoice.total);
    const paymentAmount = parseFloat(body.amount);
    const newAmountPaid = currentPaid + paymentAmount;

    // Validate payment amount
    if (newAmountPaid > invoiceTotal) {
      return NextResponse.json({ 
        error: 'Payment amount exceeds remaining balance' 
      }, { status: 400 });
    }

    // Record the payment
    const [payment] = await db.insert(payments).values({
      invoiceId,
      amount: body.amount.toString(),
      paymentMethod: body.paymentMethod,
      referenceNumber: body.referenceNumber,
      notes: body.notes,
      paymentDate: new Date(body.paymentDate),
    }).returning();

    // Update invoice amountPaid and status
    const updateData: any = {
      amountPaid: newAmountPaid.toFixed(2),
      updatedAt: new Date(),
    };

    // If fully paid, update status and paidAt
    if (newAmountPaid >= invoiceTotal) {
      updateData.status = 'paid';
      updateData.paidAt = new Date();
    }

    await db
      .update(invoices)
      .set(updateData)
      .where(eq(invoices.id, invoiceId));

    console.log('Payment recorded successfully:', payment);
    return NextResponse.json(payment);
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json({ 
      error: 'Failed to record payment',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
