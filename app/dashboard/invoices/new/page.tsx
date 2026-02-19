'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import Link from 'next/link';
import { getAllCurrencies, type CurrencyCode, getCurrencySymbol } from '@/lib/currency-utils';
import { generateInvoiceNumber, calculateInvoiceTotals } from '@/lib/invoice-utils';

interface LineItem {
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
}

interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
}

export default function NewInvoicePage() {
    const router = useRouter();
    const supabase = createClient();

    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState<Client[]>([]);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [companySettings, setCompanySettings] = useState({
        company_name: '',
        company_email: '',
        company_phone: '',
        company_address: '',
    });

    const [formData, setFormData] = useState({
        client_id: '',
        invoice_number: generateInvoiceNumber(),
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        currency: 'USD' as CurrencyCode,
        status: 'draft' as const,
        tax_rate: 0,
        notes: '',
    });

    const [items, setItems] = useState<LineItem[]>([
        { description: '', quantity: 1, unit_price: 0, amount: 0 },
    ]);

    useEffect(() => {
        const fetchClients = async () => {
            const { data } = await supabase
                .from('clients')
                .select('*')
                .order('name');
            setClients(data || []);
        };
        fetchClients();

        // Load company settings
        const { data: { user } } = supabase.auth.getUser().then(({ data }) => {
            if (data.user) {
                const saved = localStorage.getItem(`settings_${data.user.id}`);
                if (saved) {
                    const settings = JSON.parse(saved);
                    setCompanySettings({
                        company_name: settings.company_name || '',
                        company_email: settings.company_email || '',
                        company_phone: settings.company_phone || '',
                        company_address: settings.company_address || '',
                    });
                    setFormData(prev => ({ ...prev, currency: settings.default_currency || 'USD', tax_rate: settings.tax_rate || 0 }));
                }
            }
            return data;
        });
    }, [supabase]);

    const addItem = () => {
        setItems([...items, { description: '', quantity: 1, unit_price: 0, amount: 0 }]);
    };

    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };

        if (field === 'quantity' || field === 'unit_price') {
            newItems[index].amount = newItems[index].quantity * newItems[index].unit_price;
        }

        setItems(newItems);
    };

    const handleClientChange = (clientId: string) => {
        const client = clients.find(c => c.id === clientId);
        setSelectedClient(client || null);
        setFormData({ ...formData, client_id: clientId });
    };

    const totals = calculateInvoiceTotals(items, formData.tax_rate);
    const currencySymbol = getCurrencySymbol(formData.currency);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const { data: invoice, error: invoiceError } = await supabase
                .from('invoices')
                .insert([
                    {
                        ...formData,
                        user_id: user.id,
                        subtotal: totals.subtotal,
                        tax_amount: totals.taxAmount,
                        total: totals.total,
                    },
                ])
                .select()
                .single();

            if (invoiceError) throw invoiceError;

            const { error: itemsError } = await supabase.from('invoice_items').insert(
                items.map((item, index) => ({
                    invoice_id: invoice.id,
                    ...item,
                    order_index: index,
                }))
            );

            if (itemsError) throw itemsError;

            router.push(`/dashboard/invoices/${invoice.id}`);
            router.refresh();
        } catch (error) {
            console.error('Error creating invoice:', error);
            alert('Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    const currencies = getAllCurrencies();

    return (
        <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
                <Link href="/dashboard/invoices">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                </Link>
                <div className="flex gap-2">
                    <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value as CurrencyCode })}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {currencies.map((currency) => (
                                <SelectItem key={currency.code} value={currency.code}>
                                    {currency.symbol} {currency.code}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Invoice Document */}
                <div className="bg-white shadow-lg rounded-lg p-8 md:p-12 border">
                    {/* Header */}
                    <div className="grid grid-cols-2 gap-8 mb-8">
                        {/* Company Info */}
                        <div>
                            <Input
                                className="text-3xl font-bold border-none p-0 mb-2 focus-visible:ring-0"
                                value={companySettings.company_name}
                                onChange={(e) => setCompanySettings({ ...companySettings, company_name: e.target.value })}
                                placeholder="Your Company Name"
                            />
                            <Input
                                className="border-none p-0 text-sm text-muted-foreground focus-visible:ring-0"
                                value={companySettings.company_email}
                                onChange={(e) => setCompanySettings({ ...companySettings, company_email: e.target.value })}
                                placeholder="email@company.com"
                            />
                            <Input
                                className="border-none p-0 text-sm text-muted-foreground focus-visible:ring-0"
                                value={companySettings.company_phone}
                                onChange={(e) => setCompanySettings({ ...companySettings, company_phone: e.target.value })}
                                placeholder="+1 (555) 000-0000"
                            />
                            <Textarea
                                className="border-none p-0 text-sm text-muted-foreground resize-none focus-visible:ring-0 min-h-[60px]"
                                value={companySettings.company_address}
                                onChange={(e) => setCompanySettings({ ...companySettings, company_address: e.target.value })}
                                placeholder="Street Address, City, State ZIP"
                            />
                        </div>

                        {/* Invoice Details */}
                        <div className="text-right">
                            <h1 className="text-4xl font-bold text-primary mb-4">INVOICE</h1>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-end gap-2">
                                    <span className="text-muted-foreground">Invoice #:</span>
                                    <Input
                                        className="w-40 h-7 text-right border-b border-transparent hover:border-input focus:border-input"
                                        value={formData.invoice_number}
                                        onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <span className="text-muted-foreground">Date:</span>
                                    <Input
                                        type="date"
                                        className="w-40 h-7 text-right border-b border-transparent hover:border-input focus:border-input"
                                        value={formData.issue_date}
                                        onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <span className="text-muted-foreground">Due Date:</span>
                                    <Input
                                        type="date"
                                        className="w-40 h-7 text-right border-b border-transparent hover:border-input focus:border-input"
                                        value={formData.due_date}
                                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bill To */}
                    <div className="mb-8">
                        <h3 className="text-sm font-semibold text-muted-foreground mb-2">BILL TO:</h3>
                        <Select value={formData.client_id} onValueChange={handleClientChange} required>
                            <SelectTrigger className="w-full max-w-sm border-b border-input rounded-none">
                                <SelectValue placeholder="Select a client" />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map((client) => (
                                    <SelectItem key={client.id} value={client.id}>
                                        {client.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {selectedClient && (
                            <div className="mt-2 text-sm text-muted-foreground">
                                <p>{selectedClient.email}</p>
                                {selectedClient.phone && <p>{selectedClient.phone}</p>}
                                {selectedClient.address && <p>{selectedClient.address}</p>}
                                {selectedClient.city && <p>{selectedClient.city}, {selectedClient.country}</p>}
                            </div>
                        )}
                    </div>

                    {/* Line Items Table */}
                    <div className="mb-8">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b-2 border-gray-300">
                                    <th className="text-left py-3 text-sm font-semibold text-muted-foreground">DESCRIPTION</th>
                                    <th className="text-right py-3 text-sm font-semibold text-muted-foreground w-24">QTY</th>
                                    <th className="text-right py-3 text-sm font-semibold text-muted-foreground w-32">RATE</th>
                                    <th className="text-right py-3 text-sm font-semibold text-muted-foreground w-32">AMOUNT</th>
                                    <th className="w-10"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={index} className="border-b border-gray-200">
                                        <td className="py-3">
                                            <Input
                                                className="border-none p-0 focus-visible:ring-0 h-auto"
                                                value={item.description}
                                                onChange={(e) => updateItem(index, 'description', e.target.value)}
                                                placeholder="Item description"
                                                required
                                            />
                                        </td>
                                        <td className="py-3">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="text-right border-none p-0 focus-visible:ring-0 h-auto"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                                                required
                                            />
                                        </td>
                                        <td className="py-3">
                                            <div className="flex items-center justify-end">
                                                <span className="text-muted-foreground mr-1">{currencySymbol}</span>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    className="text-right border-none p-0 focus-visible:ring-0 h-auto w-24"
                                                    value={item.unit_price}
                                                    onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                                                    required
                                                />
                                            </div>
                                        </td>
                                        <td className="py-3 text-right font-medium">
                                            {currencySymbol}{item.amount.toFixed(2)}
                                        </td>
                                        <td className="py-3 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => removeItem(index)}
                                                disabled={items.length === 1}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <Button type="button" variant="outline" size="sm" onClick={addItem} className="mt-3">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Line Item
                        </Button>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end mb-8">
                        <div className="w-80 space-y-2">
                            <div className="flex justify-between py-2 border-b">
                                <span className="text-muted-foreground">Subtotal:</span>
                                <span className="font-medium">{currencySymbol}{totals.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b">
                                <div className="flex items-center gap-2">
                                    <span className="text-muted-foreground">Tax:</span>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        className="w-16 h-7 text-right"
                                        value={formData.tax_rate}
                                        onChange={(e) => setFormData({ ...formData, tax_rate: parseFloat(e.target.value) || 0 })}
                                    />
                                    <span className="text-muted-foreground">%</span>
                                </div>
                                <span className="font-medium">{currencySymbol}{totals.taxAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between py-3 border-t-2 border-gray-300">
                                <span className="text-lg font-bold">Total:</span>
                                <span className="text-lg font-bold text-primary">{currencySymbol}{totals.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="border-t pt-6">
                        <h3 className="text-sm font-semibold text-muted-foreground mb-2">NOTES:</h3>
                        <Textarea
                            className="min-h-[80px] resize-none"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Payment terms, thank you message, or any other notes..."
                        />
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/invoices">
                        <Button type="button" variant="outline">
                            Cancel
                        </Button>
                    </Link>
                    <Button type="submit" disabled={loading || !formData.client_id}>
                        <Save className="h-4 w-4 mr-2" />
                        {loading ? 'Saving...' : 'Save Invoice'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
