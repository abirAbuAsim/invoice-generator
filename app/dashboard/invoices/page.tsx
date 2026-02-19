import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye } from 'lucide-react';
import { formatCurrency } from '@/lib/currency-utils';
import { formatInvoiceDate, INVOICE_STATUS_COLORS } from '@/lib/invoice-utils';
import type { CurrencyCode } from '@/lib/currency-utils';

export default async function InvoicesPage() {
    const supabase = createClient();

    const { data: invoices } = await supabase
        .from('invoices')
        .select(`
      *,
      clients (
        name
      )
    `)
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Invoices</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage and track your invoices
                    </p>
                </div>
                <Link href="/dashboard/invoices/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        New Invoice
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Invoices</CardTitle>
                    <CardDescription>
                        {invoices?.length || 0} total invoices
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {invoices && invoices.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Invoice #</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Issue Date</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.map((invoice: any) => (
                                    <TableRow key={invoice.id}>
                                        <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                                        <TableCell>{invoice.clients?.name || 'Unknown'}</TableCell>
                                        <TableCell>{formatInvoiceDate(invoice.issue_date)}</TableCell>
                                        <TableCell>{formatInvoiceDate(invoice.due_date)}</TableCell>
                                        <TableCell>
                                            {formatCurrency(invoice.total, invoice.currency as CurrencyCode)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={INVOICE_STATUS_COLORS[invoice.status as keyof typeof INVOICE_STATUS_COLORS]}>
                                                {invoice.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/invoices/${invoice.id}`}>
                                                <Button variant="ghost" size="sm">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-muted-foreground mb-4">No invoices yet</p>
                            <Link href="/dashboard/invoices/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Your First Invoice
                                </Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
