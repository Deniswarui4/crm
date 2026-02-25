'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [project, setProject] = useState<any>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id]);

  async function fetchProject() {
    try {
      const res = await fetch(`/api/projects/${id}`);
      const data = await res.json();
      setProject(data);
      setQuotes(data.quotes || []);
      setInvoices(data.invoices || []);
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAsCompleted() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });

      if (res.ok) {
        toast.success('Project marked as completed');
        fetchProject();
      } else {
        const error = await res.json();
        console.error('Update error:', error);
        toast.error('Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    } finally {
      setUpdating(false);
    }
  }

  async function handleMarkAsActive() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' }),
      });

      if (res.ok) {
        toast.success('Project marked as active');
        fetchProject();
      } else {
        const error = await res.json();
        console.error('Update error:', error);
        toast.error('Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!project) {
    return <div className="flex items-center justify-center min-h-screen">Project not found</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-muted-foreground">
            Client: <Link href={`/clients/${project.clientId}`} className="hover:underline">{project.clientName}</Link>
          </p>
        </div>
        <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
          {project.status}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {project.description && (
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p>{project.description}</p>
              </div>
            )}
            {project.startDate && (
              <div>
                <p className="text-sm text-muted-foreground">Start Date</p>
                <p>{formatDate(project.startDate)}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="capitalize">{project.status}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href={`/quotes/new?projectId=${project.id}`}>
              <Button className="w-full">Create Quote</Button>
            </Link>
            {project.status === 'active' && (
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleMarkAsCompleted}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Mark as Completed'}
              </Button>
            )}
            {project.status === 'completed' && (
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleMarkAsActive}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Mark as Active'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quotes ({quotes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {quotes.map((quote) => (
              <Link key={quote.id} href={`/quotes/${quote.id}`}>
                <div className="flex items-center justify-between p-2 rounded hover:bg-accent">
                  <div>
                    <p className="font-medium">{quote.quoteNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {quote.createdAt && formatDate(quote.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(quote.total)}</p>
                    <Badge>{quote.status}</Badge>
                  </div>
                </div>
              </Link>
            ))}
            {quotes.length === 0 && (
              <p className="text-sm text-muted-foreground">No quotes yet</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invoices ({invoices.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {invoices.map((invoice) => (
              <Link key={invoice.id} href={`/invoices/${invoice.id}`}>
                <div className="flex items-center justify-between p-2 rounded hover:bg-accent">
                  <div>
                    <p className="font-medium">{invoice.invoiceNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {invoice.createdAt && formatDate(invoice.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(invoice.total)}</p>
                    <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
            {invoices.length === 0 && (
              <p className="text-sm text-muted-foreground">No invoices yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
