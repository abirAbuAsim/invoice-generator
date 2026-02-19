'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAllCurrencies, type CurrencyCode } from '@/lib/currency-utils';

interface UserSettings {
    default_currency: CurrencyCode;
    company_name: string;
    company_email: string;
    company_phone: string;
    company_address: string;
    tax_rate: number;
}

export default function SettingsPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(false);
    const [settings, setSettings] = useState<UserSettings>({
        default_currency: 'USD',
        company_name: '',
        company_email: '',
        company_phone: '',
        company_address: '',
        tax_rate: 0,
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Try to load from localStorage first (simple implementation)
            const saved = localStorage.getItem(`settings_${user.id}`);
            if (saved) {
                setSettings(JSON.parse(saved));
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // Save to localStorage (simple implementation)
            localStorage.setItem(`settings_${user.id}`, JSON.stringify(settings));

            alert('Settings saved successfully!');
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    const currencies = getAllCurrencies();

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground mt-1">
                    Configure your default preferences and company information
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Company Information</CardTitle>
                    <CardDescription>
                        This information will appear on your invoices
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="company_name">Company Name</Label>
                        <Input
                            id="company_name"
                            value={settings.company_name}
                            onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                            placeholder="Your Company Name"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="company_email">Company Email</Label>
                        <Input
                            id="company_email"
                            type="email"
                            value={settings.company_email}
                            onChange={(e) => setSettings({ ...settings, company_email: e.target.value })}
                            placeholder="company@example.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="company_phone">Company Phone</Label>
                        <Input
                            id="company_phone"
                            type="tel"
                            value={settings.company_phone}
                            onChange={(e) => setSettings({ ...settings, company_phone: e.target.value })}
                            placeholder="+1 (555) 000-0000"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="company_address">Company Address</Label>
                        <Input
                            id="company_address"
                            value={settings.company_address}
                            onChange={(e) => setSettings({ ...settings, company_address: e.target.value })}
                            placeholder="123 Main St, City, State, ZIP"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Invoice Defaults</CardTitle>
                    <CardDescription>
                        Set default values for new invoices
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="default_currency">Default Currency</Label>
                        <Select
                            value={settings.default_currency}
                            onValueChange={(value) => setSettings({ ...settings, default_currency: value as CurrencyCode })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {currencies.map((currency) => (
                                    <SelectItem key={currency.code} value={currency.code}>
                                        {currency.symbol} {currency.code} - {currency.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="tax_rate">Default Tax Rate (%)</Label>
                        <Input
                            id="tax_rate"
                            type="number"
                            step="0.01"
                            value={settings.tax_rate}
                            onChange={(e) => setSettings({ ...settings, tax_rate: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                        />
                    </div>
                </CardContent>
            </Card>

            <div className="flex gap-3">
                <Button onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : 'Save Settings'}
                </Button>
                <Button variant="outline" onClick={loadSettings}>
                    Reset
                </Button>
            </div>
        </div>
    );
}
