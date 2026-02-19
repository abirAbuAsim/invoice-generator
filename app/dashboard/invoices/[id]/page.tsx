import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Download, Share2 } from 'lucide-react';
import { formatCurrency, type CurrencyCode } from '@/lib/currency-utils';
import { formatInvoiceDate, INVOICE_STATUS_COLORS } from '@/lib/invoice-utils';
import ShareInvoiceButton from '@/components/invoices/share-invoice-button';
import DownloadPDFButton from '@/components/invoices/download-pdf-button';

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient();

    const { data: invoice } = await supabase
        .from('invoices')
        .select(`
      *,
      clients (*),
      invoice_items (*)
    `)
        .eq('id', params.id)
        .single();

    if (!invoice) {
        notFound();
    }

    const items = invoice.invoice_items || [];

    return (
        <div className="max-w-4xl space-y-6">
            <div>
                <Link href="/dashboard/invoices">
                    <Button variant="ghost" size="sm" className="mb-4">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Invoices
                    </Button>
                </Link>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Invoice {invoice.invoice_number}</h1>
                        <p className="text-muted-foreground mt-1">
                            Created on {formatInvoiceDate(invoice.created_at)}
                        </p>
                    </div>
                    <Badge className={INVOICE_STATUS_COLORS[invoice.status as keyof typeof INVOICE_STATUS_COLORS]}>
                        {invoice.status}
                    </Badge>
                </div>
            </div>

            <div className="flex gap-3">
                <DownloadPDFButton invoice={invoice} />
                <ShareInvoiceButton invoice={invoice} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Bill To</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <p className="font-semibold">{invoice.clients.name}</p>
                        <p className="text-sm text-muted-foreground">{invoice.clients.email}</p>
                        {invoice.clients.phone && (
                            <p className="text-sm text-muted-foreground">{invoice.clients.phone}</p>
                        )}
                        {invoice.clients.address && (
                            <p className="text-sm text-muted-foreground">{invoice.clients.address}</p>
                        )}
                        {(invoice.clients.city || invoice.clients.country) && (
                            <p className="text-sm text-muted-foreground">
                                {[invoice.clients.city, invoice.clients.postal_code, invoice.clients.country]
                                    .filter(Boolean)
                                    .join(', ')}
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Invoice Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Invoice Number:</span>
                            <span className="font-semibold">{invoice.invoice_number}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Issue Date:</span>
                            <span>{formatInvoiceDate(invoice.issue_date)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Due Date:</span>
                            <span>{formatInvoiceDate(invoice.due_date)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Currency:</span>
                            <span>{invoice.currency}</span>
                        </div>
                        {invoice.is_recurring && (
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Recurring:</span>
                                <span className="capitalize">{invoice.recurrence_interval}</span>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Qty</TableHead>
                                <TableHead className="text-right">Unit Price</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.map((item: any) => (
                                <TableRow key={item.id}>
                                    <TableCell>{item.description}</TableCell>
                                    <TableCell className="text-right">{item.quantity}</TableCell>
                                    <TableCell className="text-right">
                                        {formatCurrency(item.unit_price, invoice.currency as CurrencyCode)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {formatCurrency(item.amount, invoice.currency as CurrencyCode)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    <div className="mt-6 space-y-2 border-t pt-4">
                        <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>{formatCurrency(invoice.subtotal, invoice.currency as CurrencyCode)}</span>
                        </div>
                        {invoice.tax_rate > 0 && (
                            <div className="flex justify-between">
                                <span>Tax ({invoice.tax_rate}%):</span>
                                <span>{formatCurrency(invoice.tax_amount, invoice.currency as CurrencyCode)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-lg font-bold border-t pt-2">
                            <span>Total:</span>
                            <span>{formatCurrency(invoice.total, invoice.currency as CurrencyCode)}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {invoice.notes && (
                <Card>
                    <CardHeader>
                        <CardTitle>Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm whitespace-pre-wrap">{invoice.notes}</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
