import Link from 'next/link';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default async function ClientsPage() {
  const allClients = await db.select().from(clients).where(eq(clients.archived, false));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground">Manage your client relationships</p>
        </div>
        <Link href="/clients/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Client
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {allClients.map((client) => (
          <Link key={client.id} href={`/clients/${client.id}`}>
            <Card className="hover:bg-accent transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">{client.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {client.company && <p className="text-muted-foreground">{client.company}</p>}
                  <p>{client.email}</p>
                  {client.phone && <p>{client.phone}</p>}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {allClients.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No clients yet</p>
            <Link href="/clients/new">
              <Button>Create your first client</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
