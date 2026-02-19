import { format } from 'date-fns';

export const INVOICE_STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
};

export const generateInvoiceNumber = (prefix: string = 'INV'): string => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

    return `${prefix}-${year}${month}-${random}`;
};

export const calculateInvoiceTotals = (items: Array<{ quantity: number; unit_price: number }>, taxRate: number = 0) => {
    const subtotal = items.reduce((sum, item) => {
        return sum + (item.quantity * item.unit_price);
    }, 0);

    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return {
        subtotal: Number(subtotal.toFixed(2)),
        taxAmount: Number(taxAmount.toFixed(2)),
        total: Number(total.toFixed(2)),
    };
};

export const formatInvoiceDate = (date: string | Date): string => {
    return format(new Date(date), 'MMM dd, yyyy');
};

export const isInvoiceOverdue = (dueDate: string, status: string): boolean => {
    if (status === 'paid' || status === 'cancelled') {
        return false;
    }

    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return due < today;
};

export const getInvoiceStatusLabel = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
};
