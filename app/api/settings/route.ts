import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { settings } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    let [appSettings] = await db.select().from(settings).limit(1);
    
    if (!appSettings) {
      [appSettings] = await db.insert(settings).values({}).returning();
    }
    
    return NextResponse.json(appSettings);
  } catch (error) {
    console.error('Settings fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const [appSettings] = await db.select().from(settings).limit(1);
    
    if (appSettings) {
      const [updated] = await db
        .update(settings)
        .set({ ...body, updatedAt: new Date() })
        .where(eq(settings.id, appSettings.id))
        .returning();
      return NextResponse.json(updated);
    } else {
      const [created] = await db.insert(settings).values(body).returning();
      return NextResponse.json(created);
    }
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
