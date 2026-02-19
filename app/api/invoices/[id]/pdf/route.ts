import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateInvoicePDF } from '@/lib/pdf-generator';

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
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
            return new NextResponse('Invoice not found', { status: 404 });
        }

        const pdfBuffer = await generateInvoicePDF(invoice);

        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
            },
        });
    } catch (error) {
        console.error('Error generating PDF:', error);
        return new NextResponse('Error generating PDF', { status: 500 });
    }
}
