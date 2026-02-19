export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            clients: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    email: string
                    phone: string | null
                    address: string | null
                    city: string | null
                    country: string | null
                    postal_code: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    name: string
                    email: string
                    phone?: string | null
                    address?: string | null
                    city?: string | null
                    country?: string | null
                    postal_code?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    email?: string
                    phone?: string | null
                    address?: string | null
                    city?: string | null
                    country?: string | null
                    postal_code?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            invoices: {
                Row: {
                    id: string
                    user_id: string
                    client_id: string
                    invoice_number: string
                    issue_date: string
                    due_date: string
                    currency: string
                    status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
                    subtotal: number
                    tax_rate: number
                    tax_amount: number
                    total: number
                    notes: string | null
                    is_recurring: boolean
                    recurrence_interval: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
                    recurrence_end_date: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    client_id: string
                    invoice_number: string
                    issue_date: string
                    due_date: string
                    currency: string
                    status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
                    subtotal: number
                    tax_rate?: number
                    tax_amount?: number
                    total: number
                    notes?: string | null
                    is_recurring?: boolean
                    recurrence_interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
                    recurrence_end_date?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    client_id?: string
                    invoice_number?: string
                    issue_date?: string
                    due_date?: string
                    currency?: string
                    status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
                    subtotal?: number
                    tax_rate?: number
                    tax_amount?: number
                    total?: number
                    notes?: string | null
                    is_recurring?: boolean
                    recurrence_interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
                    recurrence_end_date?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            invoice_items: {
                Row: {
                    id: string
                    invoice_id: string
                    description: string
                    quantity: number
                    unit_price: number
                    amount: number
                    order_index: number
                    created_at: string
                }
                Insert: {
                    id?: string
                    invoice_id: string
                    description: string
                    quantity: number
                    unit_price: number
                    amount: number
                    order_index?: number
                    created_at?: string
                }
                Update: {
                    id?: string
                    invoice_id?: string
                    description?: string
                    quantity?: number
                    unit_price?: number
                    amount?: number
                    order_index?: number
                    created_at?: string
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
    }
}
