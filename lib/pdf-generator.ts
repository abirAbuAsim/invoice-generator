import { formatCurrency, getCurrencySymbol, type CurrencyCode } from './currency-utils';
import { formatInvoiceDate } from './invoice-utils';

export async function generateInvoicePDF(invoice: any): Promise<Buffer> {
    // Using a simpler PDF generation approach with PDFKit or similar
    // For production, you'd use @react-pdf/renderer or jsPDF

    // This is a placeholder implementation
    // In a real scenario, you would:
    // 1. Import PDFDocument from 'pdfkit'
    // 2. Create a professional PDF layout
    // 3. Return the buffer

    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });

    const buffers: Buffer[] = [];
    doc.on('data', buffers.push.bind(buffers));

    return new Promise((resolve) => {
        doc.on('end', () => {
            const pdfBuffer = Buffer.concat(buffers);
            resolve(pdfBuffer);
        });

        // Header
        doc
            .fontSize(20)
            .text('INVOICE', 50, 50, { align: 'right' })
            .fontSize(10)
            .text(`Invoice #: ${invoice.invoice_number}`, { align: 'right' })
            .text(`Date: ${formatInvoiceDate(invoice.issue_date)}`, { align: 'right' })
            .text(`Due Date: ${formatInvoiceDate(invoice.due_date)}`, { align: 'right' })
            .moveDown();

        // Bill To
        doc
            .fontSize(12)
            .text('Bill To:', 50, 150)
            .fontSize(10)
            .text(invoice.clients.name)
            .text(invoice.clients.email);

        if (invoice.clients.phone) doc.text(invoice.clients.phone);
        if (invoice.clients.address) doc.text(invoice.clients.address);
        if (invoice.clients.city || invoice.clients.country) {
            doc.text([invoice.clients.city, invoice.clients.postal_code, invoice.clients.country]
                .filter(Boolean)
                .join(', '));
        }

        doc.moveDown(2);

        // Items Table
        const tableTop = 280;
        const itemCodeX = 50;
        const descriptionX = 150;
        const quantityX = 320;
        const priceX = 400;
        const amountX = 480;

        doc
            .fontSize(10)
            .text('Description', descriptionX, tableTop)
            .text('Qty', quantityX, tableTop)
            .text('Price', priceX, tableTop)
            .text('Amount', amountX, tableTop);

        doc
            .moveTo(50, tableTop + 15)
            .lineTo(550, tableTop + 15)
            .stroke();

        let position = tableTop + 25;

        invoice.invoice_items.forEach((item: any) => {
            doc
                .fontSize(9)
                .text(item.description, descriptionX, position, { width: 150 })
                .text(item.quantity, quantityX, position)
                .text(formatCurrency(item.unit_price, invoice.currency as CurrencyCode), priceX, position)
                .text(formatCurrency(item.amount, invoice.currency as CurrencyCode), amountX, position);

            position += 25;
        });

        // Totals
        const totalsX = 400;
        position += 20;

        doc
            .moveTo(50, position)
            .lineTo(550, position)
            .stroke();

        position += 15;

        doc
            .fontSize(10)
            .text('Subtotal:', totalsX, position)
            .text(formatCurrency(invoice.subtotal, invoice.currency as CurrencyCode), amountX, position);

        if (invoice.tax_rate > 0) {
            position += 20;
            doc
                .text(`Tax (${invoice.tax_rate}%):`, totalsX, position)
                .text(formatCurrency(invoice.tax_amount, invoice.currency as CurrencyCode), amountX, position);
        }

        position += 20;
        doc
            .fontSize(12)
            .text('Total:', totalsX, position)
            .text(formatCurrency(invoice.total, invoice.currency as CurrencyCode), amountX, position);

        // Notes
        if (invoice.notes) {
            position += 40;
            doc
                .fontSize(10)
                .text('Notes:', 50, position)
                .fontSize(9)
                .text(invoice.notes, 50, position + 15, { width: 500 });
        }

        // Footer
        doc
            .fontSize(8)
            .text('Thank you for your business!', 50, 700, { align: 'center' });

        doc.end();
    });
}
