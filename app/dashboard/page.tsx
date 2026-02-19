import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Users, Plus, DollarSign } from 'lucide-react';

export default async function DashboardPage() {
    const supabase = createClient();

    // Fetch summary data
    const [invoicesResult, clientsResult] = await Promise.all([
        supabase.from('invoices').select('status, total', { count: 'exact' }),
        supabase.from('clients').select('id', { count: 'exact' }),
    ]);

    const totalInvoices = invoicesResult.count || 0;
    const totalClients = clientsResult.count || 0;

    const paidInvoices = invoicesResult.data?.filter(inv => inv.status === 'paid').length || 0;
    const totalRevenue = invoicesResult.data
        ?.filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.total, 0) || 0;

    const stats = [
        {
            title: 'Total Invoices',
            value: totalInvoices,
            icon: FileText,
            description: `${paidInvoices} paid`,
        },
        {
            title: 'Total Clients',
            value: totalClients,
            icon: Users,
            description: 'Active clients',
        },
        {
            title: 'Total Revenue',
            value: `$${totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            description: 'From paid invoices',
        },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Welcome to your invoice management system
                    </p>
                </div>
                <Link href="/dashboard/invoices/new">
                    <Button size="lg">
                        <Plus className="h-5 w-5 mr-2" />
                        New Invoice
                    </Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
                {stats.map((stat) => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                            <stat.icon className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Get started with common tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <Link href="/dashboard/invoices/new">
                        <Button variant="outline" className="w-full justify-start h-auto py-4">
                            <FileText className="h-5 w-5 mr-3" />
                            <div className="text-left">
                                <div className="font-semibold">Create Invoice</div>
                                <div className="text-xs text-muted-foreground">
                                    Generate a new invoice for a client
                                </div>
                            </div>
                        </Button>
                    </Link>
                    <Link href="/dashboard/clients/new">
                        <Button variant="outline" className="w-full justify-start h-auto py-4">
                            <Users className="h-5 w-5 mr-3" />
                            <div className="text-left">
                                <div className="font-semibold">Add Client</div>
                                <div className="text-xs text-muted-foreground">
                                    Add a new client to your database
                                </div>
                            </div>
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
