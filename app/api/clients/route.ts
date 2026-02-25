import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allClients = await db.select().from(clients).where(eq(clients.archived, false));
    return NextResponse.json(allClients);
  } catch (error) {
    console.error('Clients fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Check if a client with this email already exists
    const existingClient = await db
      .select()
      .from(clients)
      .where(eq(clients.email, body.email))
      .limit(1);
    
    if (existingClient.length > 0) {
      return NextResponse.json({ 
        error: 'A client with this email already exists' 
      }, { status: 409 });
    }
    
    const clientData = {
      name: body.name,
      company: body.company || null,
      email: body.email,
      phone: body.phone || null,
      billingAddress: body.billingAddress || null,
      archived: false,
    };
    
    const [client] = await db.insert(clients).values(clientData).returning();
    return NextResponse.json(client);
  } catch (error) {
    console.error('Client creation error:', error);
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500 });
  }
}
