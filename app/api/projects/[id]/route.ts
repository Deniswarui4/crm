import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { projects, clients, quotes, invoices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const projectId = parseInt(id);

    const [project] = await db
      .select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        status: projects.status,
        startDate: projects.startDate,
        createdAt: projects.createdAt,
        clientId: clients.id,
        clientName: clients.name,
        clientEmail: clients.email,
      })
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(projects.id, projectId));

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Get quotes for this project
    const projectQuotes = await db
      .select()
      .from(quotes)
      .where(eq(quotes.projectId, projectId))
      .orderBy(quotes.createdAt);

    // Get invoices for this project
    const projectInvoices = await db
      .select()
      .from(invoices)
      .where(eq(invoices.projectId, projectId))
      .orderBy(invoices.createdAt);

    return NextResponse.json({ 
      ...project, 
      quotes: projectQuotes,
      invoices: projectInvoices
    });
  } catch (error) {
    console.error('Project fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const projectId = parseInt(id);
    const body = await request.json();

    console.log('Updating project:', projectId, 'with data:', body);

    const [updated] = await db
      .update(projects)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(projects.id, projectId))
      .returning();

    console.log('Project updated successfully:', updated);
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Project update error:', error);
    return NextResponse.json({ 
      error: 'Failed to update project',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
