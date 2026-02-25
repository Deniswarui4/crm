import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { projects, clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allProjects = await db
      .select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        status: projects.status,
        startDate: projects.startDate,
        clientId: projects.clientId,
        clientName: clients.name,
      })
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id));
    
    return NextResponse.json(allProjects);
  } catch (error) {
    console.error('Projects fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Transform the data to match schema expectations
    const projectData = {
      clientId: body.clientId,
      name: body.name,
      description: body.description || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      status: body.status || 'active',
    };
    
    const [project] = await db.insert(projects).values(projectData).returning();
    return NextResponse.json(project);
  } catch (error) {
    console.error('Project creation error:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
