import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil } from 'lucide-react';

export default async function ClientsPage() {
    const supabase = createClient();

    const { data: clients } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Clients</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your client database
                    </p>
                </div>
                <Link href="/dashboard/clients/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Client
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Clients</CardTitle>
                    <CardDescription>
                        {clients?.length || 0} total clients
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {clients && clients.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clients.map((client) => (
                                    <TableRow key={client.id}>
                                        <TableCell className="font-medium">{client.name}</TableCell>
                                        <TableCell>{client.email}</TableCell>
                                        <TableCell>{client.phone || '-'}</TableCell>
                                        <TableCell>
                                            {[client.city, client.country].filter(Boolean).join(', ') || '-'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/clients/${client.id}/edit`}>
                                                <Button variant="ghost" size="sm">
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-muted-foreground mb-4">No clients yet</p>
                            <Link href="/dashboard/clients/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Your First Client
                                </Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
