# Zoho Invoice Clone (Demo)

A fully client-side invoicing web app inspired by Zoho Invoice, built with React, Tailwind CSS, Recharts, and Lucide icons. All data lives in memory with realistic seed data—no backend required.

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically http://localhost:5173).

## Features

- **Dashboard** — KPIs, income vs expenses bar chart, invoice status donut, cash flow line chart, activity feed, quick actions
- **Customers** — List, search/filter/sort, detail tabs, create/edit forms, delete confirmation
- **Items** — Product/service catalog with taxes and pricing
- **Invoices** — Full list/detail/form flow, PDF preview, send modal, status badges, payments history
- **Estimates** — Same document workflow with convert-to-invoice
- **Recurring invoices**, **credit notes**, **payments received**, **expenses**
- **Reports** — AR aging, sales by customer, invoice details with export/print UI
- **Settings** — Organization, invoice defaults, taxes, gateways, email, users, currencies, reminders
- **Navigation stubs** — Sales orders, delivery challans, refunds, price lists, expense reports

## Architecture

The entire UI is implemented in a single React file: `src/App.jsx` (~2,100 lines), using:

- `useReducer` + `useContext` for global state
- Pre-loaded seed data (5 customers, 10 items, 15 invoices, etc.)
- Tailwind CSS v4 with a navy (`#1A2E4A`) / teal (`#0D9E8A`) palette and DM Sans typography

## Build

```bash
npm run build
npm run preview
```
