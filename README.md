# Invoice Generator

A modern, feature-rich invoice generator application built with Next.js, TypeScript, and Supabase. Create professional invoices with PDF export, client management, multi-currency support, and more.

## Features

✅ **Client Management** - Add, edit, and manage client profiles  
✅ **Invoice Creation** - Create invoices with dynamic line items  
✅ **Multi-Currency Support** - Support for 25+ currencies (BDT, USD, GBP, EUR, INR, and more)  
✅ **PDF Generation** - Download invoices as professional PDFs  
✅ **Invoice Status Tracking** - Draft, Sent, Paid, Overdue, Cancelled  
✅ **Recurring Invoices** - Set up weekly, monthly, quarterly, or yearly recurring invoices  
✅ **Share Functionality** - Generate professional messages for sharing invoices  
✅ **Authentication** - Secure login with Supabase Auth  
✅ **Responsive Design** - Works great on all devices  

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Supabase Account** - [Sign up](https://supabase.com/)

## Installation

### 1. Install Node.js

If you don't have Node.js installed:

**macOS (using Homebrew):**
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install node
```

**Or download directly:**
Visit https://nodejs.org/ and download the LTS version.

### 2. Clone or Navigate to Project

```bash
cd /Users/abirkhan/Desktop/invoice-generator
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set Up Supabase

1. Go to [supabase.com](https://supabase.com/) and create a new project
2. Once created, go to **Project Settings** → **API**
3. Copy your **Project URL** and **anon public** key

### 5. Create Database Tables

In your Supabase project, go to the **SQL Editor** and run this SQL:

\`\`\`sql
-- Create clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  postal_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  client_id UUID REFERENCES clients NOT NULL,
  invoice_number TEXT UNIQUE NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  subtotal DECIMAL(10, 2) NOT NULL,
  tax_rate DECIMAL(5, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  notes TEXT,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_interval TEXT CHECK (recurrence_interval IN ('weekly', 'monthly', 'quarterly', 'yearly')),
  recurrence_end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invoice_items table
CREATE TABLE invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES invoices ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for clients
CREATE POLICY "Users can view their own clients"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own clients"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clients"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clients"
  ON clients FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS Policies for invoices
CREATE POLICY "Users can view their own invoices"
  ON invoices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own invoices"
  ON invoices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own invoices"
  ON invoices FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own invoices"
  ON invoices FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS Policies for invoice_items
CREATE POLICY "Users can view invoice items for their invoices"
  ON invoice_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create invoice items for their invoices"
  ON invoice_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update invoice items for their invoices"
  ON invoice_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete invoice items for their invoices"
  ON invoice_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );
\`\`\`

### 6. Configure Environment Variables

Copy the example environment file and add your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your values:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 7. Create Your User Account

Since you're the only user, you need to create your account in Supabase:

1. Go to your Supabase project
2. Navigate to **Authentication** → **Users**
3. Click **Add User** → **Create new user**
4. Enter your email and password
5. Confirm the user (auto-confirm if needed)

## Running the Application

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Usage

1. **Login**: Use the credentials you created in Supabase
2. **Add Clients**: Navigate to Clients → Add Client
3. **Create Invoices**: Navigate to Invoices → New Invoice
4. **Download PDF**: View any invoice and click "Download PDF"
5. **Share Invoice**: Click "Share Invoice" to copy a professional message

## Project Structure

```
invoice-generator/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   ├── dashboard/            # Dashboard pages
│   ├── clients/              # Client management
│   ├── invoices/             # Invoice management
│   ├── login/                # Authentication
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/               # React components
│   ├── ui/                   # UI components
│   └── invoices/             # Invoice-specific components
├── lib/                      # Utility functions
│   ├── supabase/             # Supabase clients
│   ├── currency-utils.ts     # Currency formatting
│   ├── invoice-utils.ts      # Invoice helpers
│   ├── pdf-generator.ts      # PDF generation
│   └── validations.ts        # Form validation schemas
└── public/                   # Static assets
```

## Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Supabase** - Backend as a Service (Database + Auth)
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality UI components
- **PDFKit** - PDF generation
- **Zod** - Schema validation
- **date-fns** - Date manipulation

## Support

For issues or questions on this project, refer to the implementation plan or check the Supabase documentation.

## License

MIT
