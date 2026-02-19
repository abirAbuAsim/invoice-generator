'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Share2, Copy, Check } from 'lucide-react';
import { formatCurrency, type CurrencyCode } from '@/lib/currency-utils';
import { formatInvoiceDate } from '@/lib/invoice-utils';

interface ShareInvoiceButtonProps {
    invoice: any;
}

export default function ShareInvoiceButton({ invoice }: ShareInvoiceButtonProps) {
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const shareMessage = `Dear ${invoice.clients.name},

Please find attached Invoice #${invoice.invoice_number} dated ${formatInvoiceDate(invoice.issue_date)} for ${formatCurrency(invoice.total, invoice.currency as CurrencyCode)}.

Payment is due by ${formatInvoiceDate(invoice.due_date)}.

${invoice.notes ? `\nNote: ${invoice.notes}\n` : ''}
If you have any questions, please don't hesitate to reach out.

Best regards`;

    const handleCopy = async () => {
        await navigator.clipboard.writeText(shareMessage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Invoice
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Share Invoice</DialogTitle>
                    <DialogDescription>
                        Copy this professional message to share with your client
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <Textarea
                        value={shareMessage}
                        readOnly
                        rows={12}
                        className="font-mono text-sm"
                    />
                    <div className="flex gap-3">
                        <Button onClick={handleCopy} className="flex-1">
                            {copied ? (
                                <>
                                    <Check className="h-4 w-4 mr-2" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copy to Clipboard
                                </>
                            )}
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        After copying, you can paste this message into your email client along with the invoice PDF.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
