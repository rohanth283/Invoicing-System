import { writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const out = join(__dirname, '../src/App.jsx')

// Generator produces the full single-file app
const content = `/* Zoho Invoice Clone — single-file React app */
import { useState, useReducer, useContext, useEffect, useMemo, useCallback, createContext } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  LayoutDashboard, Users, FileText, Repeat, CreditCard, ShoppingCart, Truck,
  Wallet, RotateCcw, Package, Tags, Receipt, ClipboardList, BarChart3, Settings,
  Bell, Search, ChevronRight, Plus, Edit, Trash2, Mail, Download, Send, Eye,
  X, Check, AlertCircle, FilePlus, DollarSign, TrendingUp, Clock, Filter,
  ArrowUpDown, ChevronDown, MoreHorizontal, Copy, Ban, GripVertical, Upload,
  Building2, User, LogOut, Home, ChevronLeft, Printer, FileSpreadsheet,
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS & HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

const COLORS = { navy: '#1A2E4A', teal: '#0D9E8A', page: '#F4F6F9' }
const CHART_COLORS = ['#94a3b8', '#3b82f6', '#22c55e', '#ef4444', '#64748b']
const STATUS_STYLES = {
  Draft: 'bg-slate-100 text-slate-700',
  Sent: 'bg-blue-100 text-blue-700',
  'Partially Paid': 'bg-orange-100 text-orange-700',
  Paid: 'bg-green-100 text-green-700',
  Overdue: 'bg-red-100 text-red-700',
  Void: 'bg-slate-700 text-white',
  Open: 'bg-amber-100 text-amber-800',
  Closed: 'bg-green-100 text-green-700',
  Active: 'bg-green-100 text-green-700',
  Inactive: 'bg-slate-100 text-slate-600',
  Accepted: 'bg-green-100 text-green-700',
  Declined: 'bg-red-100 text-red-700',
  Invoiced: 'bg-purple-100 text-purple-700',
  Stopped: 'bg-slate-100 text-slate-600',
  Unbilled: 'bg-amber-100 text-amber-800',
  Reimbursed: 'bg-green-100 text-green-700',
}

const uid = () => Math.random().toString(36).slice(2, 10)
const today = () => new Date().toISOString().slice(0, 10)
const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x.toISOString().slice(0, 10)
}
const fmt = (n, c = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).format(n || 0)
const fmtDate = (d) =>
  d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
const relTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return m + 'm ago'
  const h = Math.floor(m / 60)
  if (h < 24) return h + 'h ago'
  return Math.floor(h / 24) + 'd ago'
}

const PAYMENT_TERMS = ['Due on Receipt', 'Net 15', 'Net 30', 'Net 45', 'Net 60']
const termDays = { 'Due on Receipt': 0, 'Net 15': 15, 'Net 30': 30, 'Net 45': 45, 'Net 60': 60 }
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD']
const TAX_OPTIONS = [
  { id: 'none', name: 'None', rate: 0 },
  { id: 'gst18', name: 'GST 18%', rate: 18 },
  { id: 'igst18', name: 'IGST 18%', rate: 18 },
  { id: 'vat10', name: 'VAT 10%', rate: 10 },
]

function calcLineTotal(line) {
  const sub = (line.qty || 0) * (line.rate || 0)
  const disc = line.discountType === '%' ? sub * ((line.discount || 0) / 100) : (line.discount || 0)
  const after = sub - disc
  const taxRate = TAX_OPTIONS.find((t) => t.id === line.taxId)?.rate || 0
  return { sub, after, tax: after * (taxRate / 100), total: after * (1 + taxRate / 100) }
}

function calcDocTotals(lines, opts = {}) {
  let subtotal = 0
  const taxMap = {}
  lines.forEach((l) => {
    if (l.type === 'note') return
    const { after, tax } = calcLineTotal(l)
    subtotal += after
    const t = TAX_OPTIONS.find((x) => x.id === l.taxId)
    if (t && t.rate) {
      taxMap[t.name] = (taxMap[t.name] || 0) + tax
    }
  })
  const globalDisc =
    opts.discountType === '%'
      ? subtotal * ((opts.discount || 0) / 100)
      : opts.discount || 0
  const afterDisc = subtotal - globalDisc
  const taxTotal = Object.values(taxMap).reduce((a, b) => a + b, 0)
  const shipping = opts.shipping || 0
  const adjustment = opts.adjustment || 0
  const total = afterDisc + taxTotal + shipping + adjustment
  return { subtotal, taxMap, taxTotal, total, globalDisc }
}

function invoiceStatus(inv) {
  if (inv.status === 'Void' || inv.status === 'Draft') return inv.status
  const bal = inv.total - (inv.amountPaid || 0)
  if (bal <= 0.01) return 'Paid'
  if (inv.dueDate < today() && bal > 0) return 'Overdue'
  if ((inv.amountPaid || 0) > 0) return 'Partially Paid'
  return inv.status || 'Sent'
}

// ═══════════════════════════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════════════════════════

function buildSeed() {
  const taxes = TAX_OPTIONS
  const settings = {
    org: {
      name: 'Acme Solutions Inc.',
      address: '123 Business Park, Suite 400\\nSan Francisco, CA 94107',
      phone: '+1 (415) 555-0100',
      website: 'www.acmesolutions.com',
      currency: 'USD',
      fiscalMonth: 1,
      timezone: 'America/Los_Angeles',
    },
    invoice: {
      prefix: 'INV-',
      nextNum: 24,
      defaultTerms: 'Net 30',
      defaultNotes: 'Thank you for your business!',
      defaultTC: 'Payment is due within the specified terms. Late payments may incur fees.',
      lateFeePercent: 1.5,
    },
    taxes: taxes.map((t) => ({ ...t, type: 'Single' })),
    taxInclusive: false,
    gateways: { stripe: false, paypal: true, razorpay: false, square: false },
    email: {
      fromName: 'Acme Billing',
      replyTo: 'billing@acmesolutions.com',
      templates: {
        invoice: { subject: 'Invoice {InvoiceNumber} from {CompanyName}', body: 'Dear {CustomerName},\\n\\nPlease find invoice {InvoiceNumber} for {Amount}. Due: {DueDate}.\\n{PortalLink}' },
        estimate: { subject: 'Estimate {InvoiceNumber}', body: 'Dear {CustomerName}, please review estimate {InvoiceNumber}.' },
        payment: { subject: 'Payment Receipt', body: 'Thank you for your payment of {Amount}.' },
        reminder: { subject: 'Payment Reminder', body: 'Reminder: Invoice {InvoiceNumber} is due on {DueDate}.' },
      },
    },
    users: [
      { id: 'u1', name: 'Alex Morgan', email: 'alex@acmesolutions.com', role: 'Admin', status: 'Active' },
      { id: 'u2', name: 'Jamie Lee', email: 'jamie@acmesolutions.com', role: 'Staff', status: 'Active' },
      { id: 'u3', name: 'Pat Chen', email: 'pat@acmesolutions.com', role: 'Accountant', status: 'Active' },
    ],
    customFields: { customers: [], invoices: [], items: [] },
    currencies: [
      { code: 'USD', rate: 1, enabled: true },
      { code: 'EUR', rate: 0.92, enabled: true },
      { code: 'GBP', rate: 0.79, enabled: true },
      { code: 'INR', rate: 83.2, enabled: true },
    ],
    reminders: [
      { id: 'r1', days: -3, when: 'before', enabled: true },
      { id: 'r2', days: 7, when: 'after', enabled: true },
    ],
  }

  const customers = [
    { id: 'c1', type: 'Business', salutation: 'Mr.', firstName: 'John', lastName: 'Smith', company: 'Acme Corp', displayName: 'Acme Corp', email: 'john@acmecorp.com', phone: '+1 555-1001', website: 'acmecorp.com', currency: 'USD', paymentTerms: 'Net 30', billing: { street: '100 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'USA' }, shipping: { street: '100 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'USA' }, portal: true, notes: 'Key account', customFields: [], active: true, createdAt: '2024-01-15' },
    { id: 'c2', type: 'Business', salutation: 'Ms.', firstName: 'Sarah', lastName: 'Johnson', company: 'TechStart Ltd', displayName: 'TechStart Ltd', email: 'sarah@techstart.io', phone: '+44 20 7946 0958', website: 'techstart.io', currency: 'GBP', paymentTerms: 'Net 15', billing: { street: '42 Innovation Way', city: 'London', state: '', zip: 'EC1A', country: 'UK' }, shipping: { street: '42 Innovation Way', city: 'London', state: '', zip: 'EC1A', country: 'UK' }, portal: false, notes: '', customFields: [], active: true, createdAt: '2024-02-20' },
    { id: 'c3', type: 'Individual', salutation: 'Dr.', firstName: 'Raj', lastName: 'Patel', company: '', displayName: 'Dr. Raj Patel', email: 'raj.patel@gmail.com', phone: '+91 98765 43210', website: '', currency: 'INR', paymentTerms: 'Due on Receipt', billing: { street: '15 MG Road', city: 'Mumbai', state: 'MH', zip: '400001', country: 'India' }, shipping: { street: '15 MG Road', city: 'Mumbai', state: 'MH', zip: '400001', country: 'India' }, portal: true, notes: '', customFields: [], active: true, createdAt: '2024-03-10' },
    { id: 'c4', type: 'Business', salutation: 'Mr.', firstName: 'Michael', lastName: 'Brown', company: 'Global Retail Co', displayName: 'Global Retail Co', email: 'm.brown@globalretail.com', phone: '+1 555-2002', website: 'globalretail.com', currency: 'USD', paymentTerms: 'Net 45', billing: { street: '500 Commerce Blvd', city: 'Chicago', state: 'IL', zip: '60601', country: 'USA' }, shipping: { street: 'Warehouse 7', city: 'Chicago', state: 'IL', zip: '60602', country: 'USA' }, portal: true, notes: 'Volume discount eligible', customFields: [{ key: 'Account Manager', value: 'Alex' }], active: true, createdAt: '2024-04-05' },
    { id: 'c5', type: 'Individual', salutation: 'Ms.', firstName: 'Emma', lastName: 'Wilson', company: '', displayName: 'Emma Wilson', email: 'emma.w@outlook.com', phone: '+61 2 9876 5432', website: '', currency: 'AUD', paymentTerms: 'Net 30', billing: { street: '88 Harbour St', city: 'Sydney', state: 'NSW', zip: '2000', country: 'Australia' }, shipping: { street: '88 Harbour St', city: 'Sydney', state: 'NSW', zip: '2000', country: 'Australia' }, portal: false, notes: 'Inactive since Q3', customFields: [], active: false, createdAt: '2023-11-01' },
  ]

  const items = [
    { id: 'i1', type: 'Product', name: 'Wireless Keyboard', sku: 'KB-001', unit: 'pcs', rate: 79.99, purchasePrice: 45, account: 'Sales', taxId: 'gst18', description: 'Ergonomic wireless keyboard', salesEnabled: true, purchaseEnabled: true },
    { id: 'i2', type: 'Product', name: 'USB-C Hub', sku: 'HUB-002', unit: 'pcs', rate: 49.99, purchasePrice: 28, account: 'Sales', taxId: 'gst18', description: '7-in-1 USB-C hub', salesEnabled: true, purchaseEnabled: true },
    { id: 'i3', type: 'Service', name: 'Consulting — Hourly', sku: 'SVC-CON', unit: 'hrs', rate: 150, purchasePrice: 0, account: 'Service Revenue', taxId: 'none', description: 'Professional consulting', salesEnabled: true, purchaseEnabled: false },
    { id: 'i4', type: 'Service', name: 'Website Maintenance', sku: 'SVC-WEB', unit: 'mo', rate: 299, purchasePrice: 0, account: 'Service Revenue', taxId: 'vat10', description: 'Monthly maintenance', salesEnabled: true, purchaseEnabled: false },
    { id: 'i5', type: 'Product', name: '27\\" Monitor', sku: 'MON-027', unit: 'pcs', rate: 349.99, purchasePrice: 220, account: 'Sales', taxId: 'gst18', description: '4K IPS monitor', salesEnabled: true, purchaseEnabled: true },
    { id: 'i6', type: 'Product', name: 'Laptop Stand', sku: 'STD-001', unit: 'pcs', rate: 39.99, purchasePrice: 18, account: 'Sales', taxId: 'none', description: 'Aluminum stand', salesEnabled: true, purchaseEnabled: true },
    { id: 'i7', type: 'Service', name: 'Training Session', sku: 'SVC-TRN', unit: 'session', rate: 500, purchasePrice: 0, account: 'Service Revenue', taxId: 'vat10', description: 'On-site training', salesEnabled: true, purchaseEnabled: false },
    { id: 'i8', type: 'Product', name: 'Webcam HD', sku: 'CAM-HD', unit: 'pcs', rate: 89.99, purchasePrice: 55, account: 'Sales', taxId: 'gst18', description: '1080p webcam', salesEnabled: true, purchaseEnabled: true },
    { id: 'i9', type: 'Service', name: 'Cloud Hosting', sku: 'SVC-CLD', unit: 'mo', rate: 99, purchasePrice: 40, account: 'Service Revenue', taxId: 'none', description: 'Managed hosting', salesEnabled: true, purchaseEnabled: true },
    { id: 'i10', type: 'Product', name: 'Docking Station', sku: 'DOC-001', unit: 'pcs', rate: 199.99, purchasePrice: 120, account: 'Sales', taxId: 'igst18', description: 'Universal dock', salesEnabled: true, purchaseEnabled: true },
  ]

  const mkLines = (specs) =>
    specs.map(([itemId, qty, rate]) => {
      const item = items.find((x) => x.id === itemId)
      return { id: uid(), itemId, description: item?.description || '', qty, unit: item?.unit || 'pcs', rate: rate ?? item?.rate ?? 0, discount: 0, discountType: '%', taxId: item?.taxId || 'none', type: 'item' }
    })

  const invoices = [
    { id: 'inv1', number: 'INV-0001', customerId: 'c1', date: '2025-01-10', dueDate: '2025-02-09', reference: 'PO-1001', salesperson: 'Alex Morgan', lines: mkLines([['i1', 5], ['i2', 3]]), discount: 0, discountType: '%', shipping: 25, adjustment: 0, amountPaid: 0, status: 'Sent', notes: '', terms: '', history: [{ at: '2025-01-10T10:00:00Z', text: 'Created' }, { at: '2025-01-10T11:00:00Z', text: 'Emailed to john@acmecorp.com' }] },
    { id: 'inv2', number: 'INV-0002', customerId: 'c1', date: '2024-12-01', dueDate: '2024-12-31', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i3', 10]]), discount: 5, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 1425, status: 'Paid', notes: '', terms: '', history: [{ at: '2024-12-01T09:00:00Z', text: 'Created' }, { at: '2024-12-15T14:00:00Z', text: 'Payment recorded $1,425' }] },
    { id: 'inv3', number: 'INV-0003', customerId: 'c2', date: '2025-02-01', dueDate: '2025-02-16', reference: 'UK-22', salesperson: 'Jamie Lee', lines: mkLines([['i4', 1], ['i7', 2]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Sent', notes: '', terms: '', history: [{ at: '2025-02-01T08:00:00Z', text: 'Created' }] },
    { id: 'inv4', number: 'INV-0004', customerId: 'c3', date: '2024-11-01', dueDate: '2024-11-01', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i5', 2]]), discount: 0, discountType: '%', shipping: 50, adjustment: 0, amountPaid: 0, status: 'Overdue', notes: '', terms: '', history: [{ at: '2024-11-01T08:00:00Z', text: 'Created' }] },
    { id: 'inv5', number: 'INV-0005', customerId: 'c4', date: '2025-03-01', dueDate: '2025-04-15', reference: 'GR-500', salesperson: 'Jamie Lee', lines: mkLines([['i5', 10], ['i6', 20], ['i8', 15]]), discount: 100, discountType: '$', shipping: 200, adjustment: 0, amountPaid: 2500, status: 'Partially Paid', notes: '', terms: '', history: [{ at: '2025-03-01T08:00:00Z', text: 'Created' }, { at: '2025-03-10T10:00:00Z', text: 'Payment recorded $2,500' }] },
    { id: 'inv6', number: 'INV-0006', customerId: 'c2', date: '2025-04-10', dueDate: '2025-04-25', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i9', 3]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Draft', notes: '', terms: '', history: [{ at: '2025-04-10T08:00:00Z', text: 'Created' }] },
    { id: 'inv7', number: 'INV-0007', customerId: 'c4', date: '2025-01-20', dueDate: '2025-03-06', reference: '', salesperson: 'Jamie Lee', lines: mkLines([['i10', 5]]), discount: 0, discountType: '%', shipping: 75, adjustment: 0, amountPaid: 0, status: 'Sent', notes: '', terms: '', history: [{ at: '2025-01-20T08:00:00Z', text: 'Created' }] },
    { id: 'inv8', number: 'INV-0008', customerId: 'c1', date: '2025-03-15', dueDate: '2025-04-14', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i3', 4], ['i4', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: -50, amountPaid: 0, status: 'Sent', notes: '', terms: '', history: [{ at: '2025-03-15T08:00:00Z', text: 'Created' }] },
    { id: 'inv9', number: 'INV-0009', customerId: 'c3', date: '2025-02-20', dueDate: '2025-02-20', reference: '', salesperson: 'Pat Chen', lines: mkLines([['i6', 2], ['i8', 1]]), discount: 0, discountType: '%', shipping: 20, adjustment: 0, amountPaid: 249.97, status: 'Paid', notes: '', terms: '', history: [{ at: '2025-02-20T08:00:00Z', text: 'Created' }, { at: '2025-02-21T09:00:00Z', text: 'Payment recorded $249.97' }] },
    { id: 'inv10', number: 'INV-0010', customerId: 'c5', date: '2024-08-01', dueDate: '2024-08-31', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i4', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Void', notes: '', terms: '', history: [{ at: '2024-08-01T08:00:00Z', text: 'Created' }, { at: '2024-08-05T10:00:00Z', text: 'Voided' }] },
    { id: 'inv11', number: 'INV-0011', customerId: 'c1', date: '2025-04-01', dueDate: '2025-05-01', reference: 'PO-1020', salesperson: 'Alex Morgan', lines: mkLines([['i1', 10], ['i2', 10]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Sent', notes: '', terms: '', history: [{ at: '2025-04-01T08:00:00Z', text: 'Created' }] },
    { id: 'inv12', number: 'INV-0012', customerId: 'c4', date: '2024-10-15', dueDate: '2024-11-29', reference: '', salesperson: 'Jamie Lee', lines: mkLines([['i7', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Overdue', notes: '', terms: '', history: [{ at: '2024-10-15T08:00:00Z', text: 'Created' }] },
    { id: 'inv13', number: 'INV-0013', customerId: 'c2', date: '2025-03-20', dueDate: '2025-04-04', reference: '', salesperson: 'Jamie Lee', lines: mkLines([['i5', 1]]), discount: 0, discountType: '%', shipping: 30, adjustment: 0, amountPaid: 0, status: 'Draft', notes: '', terms: '', history: [{ at: '2025-03-20T08:00:00Z', text: 'Created' }] },
    { id: 'inv14', number: 'INV-0014', customerId: 'c1', date: '2025-02-28', dueDate: '2025-03-30', reference: '', salesperson: 'Alex Morgan', lines: mkLines([['i9', 12]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 1188, status: 'Paid', notes: '', terms: '', history: [{ at: '2025-02-28T08:00:00Z', text: 'Created' }, { at: '2025-03-05T11:00:00Z', text: 'Payment recorded $1,188' }] },
    { id: 'inv15', number: 'INV-0015', customerId: 'c3', date: '2025-04-18', dueDate: '2025-04-18', reference: '', salesperson: 'Pat Chen', lines: mkLines([['i3', 2]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0, status: 'Draft', notes: '', terms: '', history: [{ at: '2025-04-18T08:00:00Z', text: 'Created' }] },
  ].map((inv) => {
    const { total } = calcDocTotals(inv.lines, inv)
    return { ...inv, total }
  })

  const estimates = [
    { id: 'est1', number: 'EST-0001', customerId: 'c2', date: '2025-03-01', expiryDate: '2025-04-01', lines: mkLines([['i5', 2]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, status: 'Accepted', notes: '', terms: '', history: [] },
    { id: 'est2', number: 'EST-0002', customerId: 'c4', date: '2025-04-10', expiryDate: '2025-05-10', lines: mkLines([['i10', 3], ['i6', 5]]), discount: 0, discountType: '%', shipping: 50, adjustment: 0, status: 'Sent', notes: '', terms: '', history: [] },
    { id: 'est3', number: 'EST-0003', customerId: 'c1', date: '2025-04-15', expiryDate: '2025-05-15', lines: mkLines([['i3', 20]]), discount: 10, discountType: '%', shipping: 0, adjustment: 0, status: 'Draft', notes: '', terms: '', history: [] },
    { id: 'est4', number: 'EST-0004', customerId: 'c3', date: '2025-02-01', expiryDate: '2025-03-01', lines: mkLines([['i7', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, status: 'Declined', notes: '', terms: '', history: [] },
    { id: 'est5', number: 'EST-0005', customerId: 'c5', date: '2025-01-10', expiryDate: '2025-02-10', lines: mkLines([['i4', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, status: 'Invoiced', notes: '', terms: '', history: [], convertedInvoiceId: 'inv10' },
  ].map((e) => ({ ...e, total: calcDocTotals(e.lines, e).total }))

  const recurring = [
    { id: 'rec1', customerId: 'c1', profileName: 'Monthly Hosting', frequency: 1, frequencyUnit: 'Months', startDate: '2025-01-01', endDate: null, recurrences: null, autoSend: true, autoCharge: false, nextDate: '2025-06-01', status: 'Active', lines: mkLines([['i9', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0 },
    { id: 'rec2', customerId: 'c4', profileName: 'Quarterly Maintenance', frequency: 3, frequencyUnit: 'Months', startDate: '2024-07-01', endDate: '2026-07-01', recurrences: 8, autoSend: false, autoCharge: false, nextDate: '2025-07-01', status: 'Active', lines: mkLines([['i4', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0 },
  ].map((r) => ({ ...r, total: calcDocTotals(r.lines, r).total }))

  const creditNotes = [
    { id: 'cn1', number: 'CN-0001', customerId: 'c1', date: '2025-03-20', lines: mkLines([['i1', 1]]), discount: 0, discountType: '%', shipping: 0, adjustment: 0, reason: 'Damaged goods return', appliedInvoiceId: 'inv1', amountPaid: 79.99, status: 'Closed', notes: '', history: [] },
  ].map((c) => ({ ...c, total: calcDocTotals(c.lines, c).total, balance: 0 }))

  const payments = [
    { id: 'pay1', number: 'PAY-0001', date: '2024-12-15', customerId: 'c1', mode: 'Bank Transfer', reference: 'TXN-88421', amount: 1425, depositTo: 'Business Checking', applications: [{ invoiceId: 'inv2', amount: 1425 }], notes: '' },
    { id: 'pay2', number: 'PAY-0002', date: '2025-03-10', customerId: 'c4', mode: 'Check', reference: 'CHK-4521', amount: 2500, depositTo: 'Business Checking', applications: [{ invoiceId: 'inv5', amount: 2500 }], notes: 'Partial payment' },
    { id: 'pay3', number: 'PAY-0003', date: '2025-02-21', customerId: 'c3', mode: 'Credit Card', reference: 'CC-9912', amount: 249.97, depositTo: 'Stripe Clearing', applications: [{ invoiceId: 'inv9', amount: 249.97 }], notes: '' },
    { id: 'pay4', number: 'PAY-0004', date: '2025-03-05', customerId: 'c1', mode: 'Stripe', reference: 'pi_3abc', amount: 1188, depositTo: 'Stripe Clearing', applications: [{ invoiceId: 'inv14', amount: 1188 }], notes: '' },
    { id: 'pay5', number: 'PAY-0005', date: '2025-01-25', customerId: 'c2', mode: 'PayPal', reference: 'PP-7721', amount: 500, depositTo: 'PayPal', applications: [], notes: 'Unapplied credit' },
    { id: 'pay6', number: 'PAY-0006', date: '2024-11-20', customerId: 'c4', mode: 'Bank Transfer', reference: 'TXN-77200', amount: 800, depositTo: 'Business Checking', applications: [], notes: '' },
    { id: 'pay7', number: 'PAY-0007', date: '2025-02-10', customerId: 'c1', mode: 'Cash', reference: '', amount: 200, depositTo: 'Petty Cash', applications: [], notes: 'Advance' },
    { id: 'pay8', number: 'PAY-0008', date: '2025-04-05', customerId: 'c3', mode: 'Bank Transfer', reference: 'NEFT-4421', amount: 350, depositTo: 'Business Checking', applications: [], notes: '' },
  ]

  const expenses = [
    { id: 'exp1', date: '2025-04-01', account: 'Office Supplies', vendor: 'Staples', reference: 'ST-4421', paidThrough: 'Credit Card', amount: 156.5, currency: 'USD', taxId: 'none', billable: false, customerId: null, status: 'Unbilled', description: 'Printer paper and toner' },
    { id: 'exp2', date: '2025-03-15', account: 'Travel', vendor: 'United Airlines', reference: 'UA-8821', paidThrough: 'Credit Card', amount: 420, currency: 'USD', taxId: 'none', billable: true, customerId: 'c1', status: 'Unbilled', description: 'Client visit NYC' },
    { id: 'exp3', date: '2025-02-20', account: 'Meals', vendor: 'Local Bistro', reference: '', paidThrough: 'Petty Cash', amount: 85, currency: 'USD', taxId: 'none', billable: true, customerId: 'c4', status: 'Invoiced', description: 'Client lunch' },
    { id: 'exp4', date: '2025-01-10', account: 'Software', vendor: 'Adobe', reference: 'ADO-001', paidThrough: 'Bank Account', amount: 54.99, currency: 'USD', taxId: 'vat10', billable: false, customerId: null, status: 'Reimbursed', description: 'Creative Cloud' },
    { id: 'exp5', date: '2024-12-05', account: 'Office Supplies', vendor: 'Amazon', reference: 'AMZ-9921', paidThrough: 'Credit Card', amount: 234, currency: 'USD', taxId: 'gst18', billable: false, customerId: null, status: 'Unbilled', description: 'Equipment cables' },
  ]

  const activity = [
    { id: 'a1', at: new Date(Date.now() - 3600000).toISOString(), icon: 'invoice', text: 'Invoice #INV-0011 sent to Acme Corp' },
    { id: 'a2', at: new Date(Date.now() - 7200000).toISOString(), icon: 'payment', text: 'Payment of $1,188.00 received from Acme Corp' },
    { id: 'a3', at: new Date(Date.now() - 86400000).toISOString(), icon: 'customer', text: 'New customer TechStart Ltd added' },
    { id: 'a4', at: new Date(Date.now() - 172800000).toISOString(), icon: 'estimate', text: 'Estimate EST-0002 sent to Global Retail Co' },
    { id: 'a5', at: new Date(Date.now() - 259200000).toISOString(), icon: 'expense', text: 'Expense recorded: Travel — $420.00' },
    { id: 'a6', at: new Date(Date.now() - 345600000).toISOString(), icon: 'invoice', text: 'Invoice #INV-0005 marked partially paid' },
  ]

  return { settings, customers, items, invoices, estimates, recurring, creditNotes, payments, expenses, activity, paymentCounter: 9, estimateCounter: 6, creditCounter: 2 }
}

// PLACEHOLDER_MODULES

const AppContext = createContext(null)
function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside provider')
  return ctx
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }
    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, action.payload], activity: [{ id: uid(), at: new Date().toISOString(), icon: 'customer', text: 'Customer ' + action.payload.displayName + ' added' }, ...state.activity] }
    case 'UPDATE_CUSTOMER':
      return { ...state, customers: state.customers.map((c) => (c.id === action.payload.id ? action.payload : c)) }
    case 'DELETE_CUSTOMERS':
      return { ...state, customers: state.customers.filter((c) => !action.ids.includes(c.id)) }
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] }
    case 'UPDATE_ITEM':
      return { ...state, items: state.items.map((i) => (i.id === action.payload.id ? action.payload : i)) }
    case 'DELETE_ITEMS':
      return { ...state, items: state.items.filter((i) => !action.ids.includes(i.id)) }
    case 'UPSERT_INVOICE': {
      const inv = { ...action.payload, total: calcDocTotals(action.payload.lines, action.payload).total }
      const exists = state.invoices.find((x) => x.id === inv.id)
      const invoices = exists ? state.invoices.map((x) => (x.id === inv.id ? inv : x)) : [...state.invoices, inv]
      return { ...state, invoices }
    }
    case 'DELETE_INVOICES':
      return { ...state, invoices: state.invoices.filter((i) => !action.ids.includes(i.id)) }
    case 'UPSERT_ESTIMATE': {
      const est = { ...action.payload, total: calcDocTotals(action.payload.lines, action.payload).total }
      const exists = state.estimates.find((x) => x.id === est.id)
      const estimates = exists ? state.estimates.map((x) => (x.id === est.id ? est : x)) : [...state.estimates, est]
      return { ...state, estimates }
    }
    case 'UPSERT_RECURRING':
      return { ...state, recurring: state.recurring.some((r) => r.id === action.payload.id) ? state.recurring.map((r) => (r.id === action.payload.id ? action.payload : r)) : [...state.recurring, action.payload] }
    case 'UPSERT_CREDIT':
      return { ...state, creditNotes: state.creditNotes.some((c) => c.id === action.payload.id) ? state.creditNotes.map((c) => (c.id === action.payload.id ? action.payload : c)) : [...state.creditNotes, action.payload] }
    case 'ADD_PAYMENT': {
      const pay = action.payload
      let invoices = [...state.invoices]
      pay.applications?.forEach((app) => {
        invoices = invoices.map((inv) => {
          if (inv.id !== app.invoiceId) return inv
          const amountPaid = (inv.amountPaid || 0) + app.amount
          return { ...inv, amountPaid, history: [...(inv.history || []), { at: new Date().toISOString(), text: 'Payment recorded ' + fmt(app.amount) }] }
        })
      })
      return {
        ...state,
        payments: [...state.payments, pay],
        invoices,
        paymentCounter: state.paymentCounter + 1,
        activity: [{ id: uid(), at: new Date().toISOString(), icon: 'payment', text: 'Payment of ' + fmt(pay.amount) + ' received' }, ...state.activity],
      }
    }
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] }
    case 'UPDATE_EXPENSE':
      return { ...state, expenses: state.expenses.map((e) => (e.id === action.payload.id ? action.payload : e)) }
    case 'ADD_ACTIVITY':
      return { ...state, activity: [{ id: uid(), at: new Date().toISOString(), ...action.payload }, ...state.activity] }
    case 'INCREMENT_INV_NUM':
      return { ...state, settings: { ...state.settings, invoice: { ...state.settings.invoice, nextNum: state.settings.invoice.nextNum + 1 } } }
    default:
      return state
  }
}

// PLACEHOLDER_UI

export default function App() {
  const [state, dispatch] = useReducer(appReducer, null, buildSeed)
  const [view, setView] = useState('dashboard')
  const [subView, setSubView] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [toasts, setToasts] = useState([])
  const [loading, setLoading] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  const toast = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const navigate = useCallback((v, sub = null, id = null) => {
    setLoading(true)
    setView(v)
    setSubView(sub)
    setSelectedId(id)
    setTimeout(() => setLoading(false), 280)
  }, [])

  const ctx = useMemo(
    () => ({ state, dispatch, view, subView, selectedId, navigate, toast, globalSearch, setGlobalSearch }),
    [state, view, subView, selectedId, navigate, toast, globalSearch]
  )

  return (
    <AppContext.Provider value={ctx}>
      <div className="flex h-screen overflow-hidden bg-[#F4F6F9] text-slate-800">
        <p className="p-8">Loading modules…</p>
      </div>
    </AppContext.Provider>
  )
}
`

writeFileSync(out, content)
console.log('Wrote', out, 'bytes:', content.length)
