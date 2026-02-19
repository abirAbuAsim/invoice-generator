import { z } from 'zod';

export const clientSchema = z.object({
    name: z.string().min(1, 'Client name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    postal_code: z.string().optional(),
});

export type ClientFormData = z.infer<typeof clientSchema>;

export const invoiceItemSchema = z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.coerce.number().min(0.01, 'Quantity must be greater than 0'),
    unit_price: z.coerce.number().min(0, 'Unit price must be non-negative'),
    amount: z.number(),
    order_index: z.number().default(0),
});

export const invoiceSchema = z.object({
    client_id: z.string().min(1, 'Client is required'),
    invoice_number: z.string().min(1, 'Invoice number is required'),
    issue_date: z.string().min(1, 'Issue date is required'),
    due_date: z.string().min(1, 'Due date is required'),
    currency: z.string().min(1, 'Currency is required'),
    status: z.enum(['draft', 'sent', 'paid', 'overdue', 'cancelled']),
    tax_rate: z.coerce.number().min(0).max(100).default(0),
    notes: z.string().optional(),
    is_recurring: z.boolean().default(false),
    recurrence_interval: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']).optional(),
    recurrence_end_date: z.string().optional(),
    items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
});

export type InvoiceFormData = z.infer<typeof invoiceSchema>;
export type InvoiceItemFormData = z.infer<typeof invoiceItemSchema>;

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
