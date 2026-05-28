// ─── SHARED UI ───────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const s = status || 'Draft'
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[s] || STATUS_STYLES.Draft}`}>
      {s}
    </span>
  )
}

function Btn({ children, variant = 'primary', className = '', ...props }) {
  const v = {
    primary: 'bg-[#0D9E8A] hover:bg-[#0b8776] text-white',
    secondary: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-700',
    danger: 'border border-red-300 text-red-600 hover:bg-red-50 bg-white',
    ghost: 'hover:bg-slate-100 text-slate-600',
  }
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${v[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className={`bg-white rounded-xl shadow-xl max-h-[90vh] overflow-auto animate-fade-in ${wide ? 'w-full max-w-4xl' : 'w-full max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function Confirm({ open, title, message, onConfirm, onCancel, danger }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-slate-600 mb-5">{message}</p>
      <div className="flex justify-end gap-2">
        <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        <Btn variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>Confirm</Btn>
      </div>
    </Modal>
  )
}

function Toasts({ items }) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm animate-fade-in ${t.type === 'error' ? 'bg-red-600' : 'bg-[#0D9E8A]'}`}
        >
          {t.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          {t.message}
        </div>
      ))}
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="h-8 w-48 skeleton rounded" />
      <div className="h-64 skeleton rounded-xl" />
    </div>
  )
}

function EmptyState({ title, description, action, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <FileText className="w-10 h-10 text-slate-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
      <p className="text-slate-500 mt-1 max-w-sm">{description}</p>
      {action && <Btn className="mt-4" onClick={onAction}>{action}</Btn>}
    </div>
  )
}

function usePagination(data, perPage = 10) {
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(perPage)
  const totalPages = Math.max(1, Math.ceil(data.length / rows))
  const safePage = Math.min(page, totalPages)
  const slice = data.slice((safePage - 1) * rows, safePage * rows)
  return { page: safePage, setPage, rows, setRows, totalPages, slice }
}

function useSort(data, defaultKey = 'date', defaultDir = 'desc') {
  const [sortKey, setSortKey] = useState(defaultKey)
  const [sortDir, setSortDir] = useState(defaultDir)
  const sorted = useMemo(() => {
    const arr = [...data]
    arr.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey]
      if (sortKey === 'customer') {
        av = a.customerName
        bv = b.customerName
      }
      if (av == null) av = ''
      if (bv == null) bv = ''
      if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av))
    })
    return arr
  }, [data, sortKey, sortDir])
  const toggle = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }
  return { sorted, sortKey, sortDir, toggle }
}

function PaginationBar({ page, setPage, totalPages, rows, setRows, total }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-sm text-slate-600">
      <span>{total} records</span>
      <div className="flex items-center gap-3">
        <select value={rows} onChange={(e) => { setRows(+e.target.value); setPage(1) }} className="border rounded px-2 py-1">
          {[10, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
        </select>
        <Btn variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Btn>
        <span>{page} / {totalPages}</span>
        <Btn variant="ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Btn>
      </div>
    </div>
  )
}

function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-lg shadow-sm border border-slate-100/80 ${className}`}>{children}</div>
}

function customerReceivables(customerId, invoices) {
  return invoices
    .filter((i) => i.customerId === customerId && i.status !== 'Void' && i.status !== 'Draft')
    .reduce((s, i) => s + Math.max(0, (i.total || 0) - (i.amountPaid || 0)), 0)
}

function enrichInvoices(invoices, customers) {
  return invoices.map((inv) => {
    const c = customers.find((x) => x.id === inv.customerId)
    const status = invoiceStatus(inv)
    const balance = Math.max(0, (inv.total || 0) - (inv.amountPaid || 0))
    return { ...inv, status, balance, customerName: c?.displayName || '—' }
  })
}

// ─── PDF PREVIEW ─────────────────────────────────────────────────────────────

function InvoicePDF({ invoice, customer, settings, onClose }) {
  const { taxMap, subtotal, taxTotal, total } = calcDocTotals(invoice.lines, invoice)
  const balance = total - (invoice.amountPaid || 0)
  return (
    <Modal open onClose={onClose} title="Invoice Preview" wide>
      <div className="print-area bg-white p-8 max-w-[210mm] mx-auto border border-slate-200 text-sm" style={{ minHeight: '297mm' }}>
        <div className="flex justify-between mb-8">
          <div>
            <div className="w-12 h-12 bg-[#1A2E4A] rounded-lg flex items-center justify-center text-white font-bold text-lg mb-2">A</div>
            <h1 className="text-xl font-bold text-slate-800">{settings.org.name}</h1>
            <pre className="text-slate-500 whitespace-pre-wrap font-sans text-xs mt-1">{settings.org.address}</pre>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-[#0D9E8A]">INVOICE</h2>
            <p className="font-mono text-slate-700 mt-2">#{invoice.number}</p>
            <p className="text-slate-500">Date: {fmtDate(invoice.date)}</p>
            <p className="text-slate-500">Due: {fmtDate(invoice.dueDate)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Bill To</p>
            <p className="font-semibold">{customer?.displayName}</p>
            <p className="text-slate-600 text-xs">{customer?.billing?.street}, {customer?.billing?.city}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Ship To</p>
            <p className="text-slate-600 text-xs">{customer?.shipping?.street}, {customer?.shipping?.city}</p>
          </div>
        </div>
        <table className="w-full border-collapse mb-6">
          <thead>
            <tr className="bg-slate-50 border-y border-slate-200">
              <th className="text-left p-2">Item</th>
              <th className="text-right p-2">Qty</th>
              <th className="text-right p-2">Rate</th>
              <th className="text-right p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.filter((l) => l.type !== 'note').map((l) => (
              <tr key={l.id} className="border-b border-slate-100">
                <td className="p-2">{l.description || l.itemId}</td>
                <td className="p-2 text-right">{l.qty}</td>
                <td className="p-2 text-right">{fmt(l.rate)}</td>
                <td className="p-2 text-right">{fmt(calcLineTotal(l).total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-end">
          <div className="w-56 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            {Object.entries(taxMap).map(([k, v]) => <div key={k} className="flex justify-between"><span>{k}</span><span>{fmt(v)}</span></div>)}
            <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>{fmt(total)}</span></div>
            <div className="flex justify-between text-[#0D9E8A] font-semibold"><span>Balance Due</span><span>{fmt(balance)}</span></div>
          </div>
        </div>
        {invoice.notes && <p className="mt-8 text-xs text-slate-500"><strong>Notes:</strong> {invoice.notes}</p>}
        {invoice.terms && <p className="mt-2 text-xs text-slate-500"><strong>Terms:</strong> {invoice.terms}</p>}
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <Btn variant="secondary" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print</Btn>
        <Btn onClick={onClose}>Close</Btn>
      </div>
    </Modal>
  )
}
// ─── SHELL ───────────────────────────────────────────────────────────────────

const NAV = [
  { group: 'Dashboard', items: [{ id: 'dashboard', label: 'Home / Overview', icon: LayoutDashboard }] },
  { group: 'Sales', items: [
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'estimates', label: 'Estimates / Quotes', icon: FileText },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'recurring', label: 'Recurring Invoices', icon: Repeat },
    { id: 'credit-notes', label: 'Credit Notes', icon: CreditCard },
    { id: 'sales-orders', label: 'Sales Orders', icon: ShoppingCart },
    { id: 'delivery-challans', label: 'Delivery Challans', icon: Truck },
  ]},
  { group: 'Payments', items: [
    { id: 'payments', label: 'Payments Received', icon: Wallet },
    { id: 'refunds', label: 'Refunds', icon: RotateCcw },
  ]},
  { group: 'Items', items: [
    { id: 'items', label: 'Items / Products', icon: Package },
    { id: 'price-lists', label: 'Price Lists', icon: Tags },
  ]},
  { group: 'Expenses', items: [
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'expense-reports', label: 'Expense Reports', icon: ClipboardList },
  ]},
  { group: 'Reports', items: [
    { id: 'reports', label: 'Business Overview', icon: BarChart3, sub: 'overview' },
    { id: 'reports', label: 'Sales Reports', icon: BarChart3, sub: 'sales' },
    { id: 'reports', label: 'Receivables', icon: BarChart3, sub: 'receivables' },
    { id: 'reports', label: 'Payments Received Reports', icon: BarChart3, sub: 'payments' },
    { id: 'activity-logs', label: 'Activity Logs', icon: Clock },
  ]},
]

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  estimates: 'Estimates / Quotes',
  invoices: 'Invoices',
  recurring: 'Recurring Invoices',
  'credit-notes': 'Credit Notes',
  'sales-orders': 'Sales Orders',
  'delivery-challans': 'Delivery Challans',
  payments: 'Payments Received',
  refunds: 'Refunds',
  items: 'Items / Products',
  'price-lists': 'Price Lists',
  expenses: 'Expenses',
  'expense-reports': 'Expense Reports',
  reports: 'Reports',
  'activity-logs': 'Activity Logs',
  settings: 'Settings',
}

function Sidebar({ view, subView, navigate }) {
  return (
    <aside className="w-60 flex-shrink-0 bg-[#1A2E4A] text-slate-300 flex flex-col h-full">
      <div className="px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#0D9E8A] flex items-center justify-center text-white font-bold text-sm">ZI</div>
          <span className="font-semibold text-white text-sm">Invoice</span>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV.map((g) => (
          <div key={g.group} className="mb-4">
            <p className="px-3 text-[10px] uppercase tracking-wider text-slate-500 mb-1">{g.group}</p>
            {g.items.map((item) => {
              const active = view === item.id && (item.sub ? subView === item.sub : !subView || subView === item.sub)
              const Icon = item.icon
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.id, item.sub || null)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm mb-0.5 transition-colors ${
                    active ? 'bg-white/10 text-[#0D9E8A] border-l-2 border-[#0D9E8A]' : 'hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-left">{item.label}</span>
                </button>
              )
            })}
          </div>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => navigate('settings')}
        className={`mx-2 mb-2 flex items-center gap-2 px-3 py-2 rounded text-sm ${view === 'settings' ? 'text-[#0D9E8A]' : 'hover:bg-white/5'}`}
      >
        <Settings className="w-4 h-4" /> Settings
      </button>
      <div className="px-4 py-4 border-t border-white/10 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[#0D9E8A] flex items-center justify-center text-white text-xs font-bold">AM</div>
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate">Acme Solutions</p>
          <p className="text-xs text-slate-500 truncate">alex@acme.com</p>
        </div>
      </div>
    </aside>
  )
}

function Header({ view, subView, globalSearch, setGlobalSearch }) {
  const title = PAGE_TITLES[view] || 'Invoice'
  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4 flex-shrink-0">
      <div className="flex items-center gap-1 text-sm text-slate-500">
        <Home className="w-4 h-4" />
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-800 font-medium">{title}</span>
        {subView && <><ChevronRight className="w-3 h-3" /><span className="capitalize">{subView}</span></>}
      </div>
      <div className="flex-1 max-w-md mx-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search customers, invoices…"
            className="w-full pl-9 pr-3 py-2 bg-[#F4F6F9] border-0 rounded-lg text-sm focus:ring-2 focus:ring-[#0D9E8A]/30 outline-none"
          />
        </div>
      </div>
      <button type="button" className="p-2 rounded-lg hover:bg-slate-100 relative">
        <Bell className="w-5 h-5 text-slate-600" />
        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
      </button>
      <button type="button" className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100">
        <div className="w-8 h-8 rounded-full bg-[#1A2E4A] text-white text-xs flex items-center justify-center font-medium">AM</div>
        <ChevronDown className="w-4 h-4 text-slate-500" />
      </button>
    </header>
  )
}

// ─── DASHBOARD ─────────────────────────────────────────────────────────────────

function Dashboard() {
  const { state, navigate } = useApp()
  const invoices = enrichInvoices(state.invoices, state.customers)
  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const outstanding = invoices.filter((i) => !['Paid', 'Void', 'Draft'].includes(i.status))
  const thirtyAgo = addDays(today(), -30)
  const sent30 = invoices.filter((i) => i.date >= thirtyAgo && i.status !== 'Draft')
  const collected30 = state.payments.filter((p) => p.date >= thirtyAgo).reduce((s, p) => s + p.amount, 0)

  const statusCounts = { Draft: 0, Sent: 0, Paid: 0, Overdue: 0, Void: 0 }
  invoices.forEach((i) => { if (statusCounts[i.status] != null) statusCounts[i.status]++ })

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }))
  const barData = [
    { month: 'Dec', income: 12400, expenses: 3200 },
    { month: 'Jan', income: 15800, expenses: 4100 },
    { month: 'Feb', income: 14200, expenses: 3800 },
    { month: 'Mar', income: 18900, expenses: 4500 },
    { month: 'Apr', income: 16500, expenses: 3900 },
    { month: 'May', income: 19200, expenses: 4200 },
  ]
  const cashData = [
    { m: 'Jan', in: 12000, out: 4000 },
    { m: 'Feb', in: 14000, out: 3800 },
    { m: 'Mar', in: 16000, out: 4500 },
    { m: 'Apr', in: 15000, out: 3900 },
    { m: 'May', in: 18000, out: 4200 },
    { m: 'Jun', in: 17000, out: 4100 },
  ]

  const kpis = [
    { label: 'Total Outstanding', value: fmt(outstanding.reduce((s, i) => s + i.balance, 0)), sub: overdue.length + ' overdue', color: '' },
    { label: 'Total Overdue', value: fmt(overdue.reduce((s, i) => s + i.balance, 0)), sub: overdue.length + ' invoices', color: 'text-red-600' },
    { label: 'Invoices Sent (30d)', value: String(sent30.length), sub: 'Last 30 days', color: '' },
    { label: 'Amount Collected (30d)', value: fmt(collected30), sub: 'Last 30 days', color: 'text-[#0D9E8A]' },
  ]

  const iconMap = { invoice: FileText, payment: DollarSign, customer: Users, estimate: FileText, expense: Receipt }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          ['New Invoice', () => navigate('invoices', 'new')],
          ['New Customer', () => navigate('customers', 'new')],
          ['Record Payment', () => navigate('payments', 'new')],
          ['New Estimate', () => navigate('estimates', 'new')],
        ].map(([label, fn]) => (
          <Btn key={label} onClick={fn} title={label === 'New Invoice' ? '⌘N' : ''}><Plus className="w-4 h-4" />{label}</Btn>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <p className="text-xs text-slate-500 uppercase tracking-wide">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${k.color}`}>{k.value}</p>
            <p className="text-xs text-slate-400 mt-1">{k.sub}</p>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2 p-5">
          <h3 className="font-semibold mb-4">Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#0D9E8A" name="Income" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#94a3b8" name="Expenses" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold mb-4">Activity</h3>
          <ul className="space-y-3 max-h-[240px] overflow-y-auto">
            {state.activity.slice(0, 8).map((a) => {
              const Icon = iconMap[a.icon] || FileText
              return (
                <li key={a.id} className="flex gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-[#0D9E8A]" />
                  </div>
                  <div>
                    <p className="text-slate-700">{a.text}</p>
                    <p className="text-xs text-slate-400">{relTime(a.at)}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="font-semibold mb-4">Invoice Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold mb-4">Cash Flow</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={cashData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="m" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="in" stroke="#0D9E8A" name="Cash In" strokeWidth={2} />
              <Line type="monotone" dataKey="out" stroke="#ef4444" name="Cash Out" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}
// ─── CUSTOMERS ─────────────────────────────────────────────────────────────────

function CustomersModule() {
  const { state, dispatch, subView, selectedId, navigate, toast } = useApp()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState([])
  const [confirm, setConfirm] = useState(null)
  const [form, setForm] = useState(null)

  if (subView === 'new' || subView === 'edit') {
    const c = subView === 'edit' ? state.customers.find((x) => x.id === selectedId) : null
    return <CustomerForm initial={c} onSave={(data) => {
      if (c) dispatch({ type: 'UPDATE_CUSTOMER', payload: data })
      else dispatch({ type: 'ADD_CUSTOMER', payload: { ...data, id: uid(), createdAt: today(), active: true } })
      toast(c ? 'Customer updated' : 'Customer created')
      navigate('customers', null, data.id || c?.id)
    }} onCancel={() => navigate('customers')} />
  }

  if (subView === 'detail' && selectedId) {
    const c = state.customers.find((x) => x.id === selectedId)
    if (!c) return <EmptyState title="Not found" description="" action="Back" onAction={() => navigate('customers')} />
    return <CustomerDetail customer={c} />
  }

  const rows = state.customers
    .filter((c) => {
      if (filter === 'Active' && !c.active) return false
      if (filter === 'Inactive' && c.active) return false
      const q = search.toLowerCase()
      return !q || c.displayName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    })
    .map((c) => ({
      ...c,
      receivables: customerReceivables(c.id, state.invoices),
    }))

  const { sorted, toggle, sortKey, sortDir } = useSort(rows, 'displayName')
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(sorted)

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="border rounded-lg px-3 py-2 text-sm w-56" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
            {['All', 'Active', 'Inactive'].map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
        <Btn onClick={() => navigate('customers', 'new')} title="⌘⇧C"><Plus className="w-4 h-4" /> New Customer</Btn>
      </div>
      {selected.length > 0 && (
        <div className="flex gap-2 text-sm">
          <Btn variant="danger" onClick={() => setConfirm({ ids: selected })}>Delete</Btn>
          <Btn variant="secondary">Export</Btn>
          <Btn variant="secondary">Email Statement</Btn>
        </div>
      )}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 sticky top-0">
              <tr>
                <th className="p-3 w-8"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? slice.map((c) => c.id) : [])} /></th>
                {[
                  ['displayName', 'Customer Name'],
                  ['company', 'Company'],
                  ['email', 'Email'],
                  ['phone', 'Phone'],
                  ['receivables', 'Receivables'],
                  ['createdAt', 'Created'],
                ].map(([k, label]) => (
                  <th key={k} className="text-left p-3 font-medium text-slate-600 cursor-pointer" onClick={() => toggle(k)}>
                    <span className="inline-flex items-center gap-1">{label}<ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((c, i) => (
                <tr key={c.id} className={`border-t border-slate-100 hover:bg-teal-50/30 cursor-pointer ${i % 2 ? 'bg-slate-50/50' : ''}`} onClick={() => navigate('customers', 'detail', c.id)}>
                  <td className="p-3" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selected.includes(c.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, c.id] : selected.filter((x) => x !== c.id))} />
                  </td>
                  <td className="p-3 font-medium">{c.displayName}</td>
                  <td className="p-3">{c.company || '—'}</td>
                  <td className="p-3">{c.email}</td>
                  <td className="p-3">{c.phone}</td>
                  <td className="p-3">{fmt(c.receivables)}</td>
                  <td className="p-3">{fmtDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
      <Confirm open={!!confirm} title="Delete customers?" message="This cannot be undone." danger onCancel={() => setConfirm(null)} onConfirm={() => {
        dispatch({ type: 'DELETE_CUSTOMERS', ids: confirm.ids })
        toast('Deleted', 'success')
        setSelected([])
        setConfirm(null)
      }} />
    </div>
  )
}

function CustomerDetail({ customer: c }) {
  const { state, navigate, dispatch, toast } = useApp()
  const [tab, setTab] = useState('overview')
  const [confirm, setConfirm] = useState(false)
  const invs = enrichInvoices(state.invoices.filter((i) => i.customerId === c.id), state.customers)
  const pays = state.payments.filter((p) => p.customerId === c.id)

  return (
    <div className="animate-fade-in space-y-4">
      <button type="button" onClick={() => navigate('customers')} className="text-sm text-[#0D9E8A] flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back</button>
      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-full bg-[#1A2E4A] text-white flex items-center justify-center text-lg font-bold">
            {(c.displayName || '??').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{c.displayName}</h2>
            <p className="text-slate-500">{c.company || 'Individual'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" onClick={() => navigate('customers', 'edit', c.id)}><Edit className="w-4 h-4" /> Edit</Btn>
          <Btn variant="danger" onClick={() => setConfirm(true)}><Trash2 className="w-4 h-4" /></Btn>
          <Btn variant="secondary"><Mail className="w-4 h-4" /> Statement</Btn>
        </div>
      </div>
      <div className="flex gap-1 border-b border-slate-200">
        {['overview', 'invoices', 'estimates', 'credits', 'payments', 'comments'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 py-2 text-sm capitalize border-b-2 -mb-px ${tab === t ? 'border-[#0D9E8A] text-[#0D9E8A] font-medium' : 'border-transparent text-slate-500'}`}>{t}</button>
        ))}
      </div>
      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-5">
            <h3 className="font-semibold mb-3">Contact</h3>
            <dl className="text-sm space-y-2">
              <div><dt className="text-slate-500">Email</dt><dd>{c.email}</dd></div>
              <div><dt className="text-slate-500">Phone</dt><dd>{c.phone}</dd></div>
              <div><dt className="text-slate-500">Currency</dt><dd>{c.currency}</dd></div>
              <div><dt className="text-slate-500">Payment Terms</dt><dd>{c.paymentTerms}</dd></div>
              <div><dt className="text-slate-500">Portal</dt><dd>{c.portal ? 'Enabled' : 'Disabled'}</dd></div>
            </dl>
          </Card>
          <Card className="p-5">
            <h3 className="font-semibold mb-3">Addresses</h3>
            <p className="text-xs text-slate-500 uppercase">Billing</p>
            <p className="text-sm mb-3">{c.billing?.street}, {c.billing?.city}, {c.billing?.country}</p>
            <p className="text-xs text-slate-500 uppercase">Shipping</p>
            <p className="text-sm">{c.shipping?.street}, {c.shipping?.city}</p>
          </Card>
        </div>
      )}
      {tab === 'invoices' && (
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3 text-left">#</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Amount</th><th className="p-3 text-left">Status</th></tr></thead>
            <tbody>{invs.map((i) => (
              <tr key={i.id} className="border-t hover:bg-slate-50 cursor-pointer" onClick={() => navigate('invoices', 'detail', i.id)}>
                <td className="p-3 font-mono">{i.number}</td><td className="p-3">{fmtDate(i.date)}</td><td className="p-3">{fmt(i.total)}</td><td className="p-3"><StatusBadge status={i.status} /></td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      )}
      {tab === 'payments' && (
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3 text-left">#</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Mode</th><th className="p-3 text-left">Amount</th></tr></thead>
            <tbody>{pays.map((p) => (
              <tr key={p.id} className="border-t"><td className="p-3 font-mono">{p.number}</td><td className="p-3">{fmtDate(p.date)}</td><td className="p-3">{p.mode}</td><td className="p-3">{fmt(p.amount)}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      )}
      {(tab === 'estimates' || tab === 'credits' || tab === 'comments') && (
        <Card className="p-8 text-center text-slate-500 text-sm">{tab === 'comments' ? 'No comments yet.' : 'No records.'}</Card>
      )}
      <Confirm open={confirm} title="Delete customer?" message="Remove " + c.displayName + "?" danger onCancel={() => setConfirm(false)} onConfirm={() => {
        dispatch({ type: 'DELETE_CUSTOMERS', ids: [c.id] })
        toast('Customer deleted')
        navigate('customers')
      }} />
    </div>
  )
}

function CustomerForm({ initial, onSave, onCancel }) {
  const blank = {
    type: 'Business', salutation: 'Mr.', firstName: '', lastName: '', company: '', displayName: '',
    email: '', phone: '', website: '', currency: 'USD', paymentTerms: 'Net 30',
    billing: { street: '', city: '', state: '', zip: '', country: '' },
    shipping: { street: '', city: '', state: '', zip: '', country: '' },
    sameShipping: true, portal: false, notes: '', customFields: [],
  }
  const [f, setF] = useState(initial ? { ...blank, ...initial, sameShipping: false } : blank)
  const set = (k, v) => setF((x) => {
    const n = { ...x, [k]: v }
    if (k === 'firstName' || k === 'lastName' || k === 'company') {
      n.displayName = n.company || [n.firstName, n.lastName].filter(Boolean).join(' ')
    }
    return n
  })

  return (
    <div className="animate-fade-in max-w-3xl">
      <h2 className="text-xl font-bold mb-4">{initial ? 'Edit' : 'New'} Customer</h2>
      <Card className="p-6 space-y-4">
        <div className="flex gap-2">
          {['Business', 'Individual'].map((t) => (
            <button key={t} type="button" onClick={() => set('type', t)} className={`px-4 py-2 rounded-lg text-sm ${f.type === t ? 'bg-[#0D9E8A] text-white' : 'bg-slate-100'}`}>{t}</button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <input placeholder="Salutation" value={f.salutation} onChange={(e) => set('salutation', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="First Name" value={f.firstName} onChange={(e) => set('firstName', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Last Name" value={f.lastName} onChange={(e) => set('lastName', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <input placeholder="Company" value={f.company} onChange={(e) => set('company', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full" />
        <input placeholder="Display Name" value={f.displayName} onChange={(e) => set('displayName', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full" />
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="Email" value={f.email} onChange={(e) => set('email', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Phone" value={f.phone} onChange={(e) => set('phone', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <select value={f.currency} onChange={(e) => set('currency', e.target.value)} className="border rounded-lg px-3 py-2 text-sm">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={f.paymentTerms} onChange={(e) => set('paymentTerms', e.target.value)} className="border rounded-lg px-3 py-2 text-sm">{PAYMENT_TERMS.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <h4 className="font-medium">Billing Address</h4>
        <input placeholder="Street" value={f.billing.street} onChange={(e) => setF((x) => ({ ...x, billing: { ...x.billing, street: e.target.value } }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="City" value={f.billing.city} onChange={(e) => setF((x) => ({ ...x, billing: { ...x.billing, city: e.target.value } }))} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Country" value={f.billing.country} onChange={(e) => setF((x) => ({ ...x, billing: { ...x.billing, country: e.target.value } }))} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.portal} onChange={(e) => set('portal', e.target.checked)} /> Portal Access</label>
        <textarea placeholder="Notes" value={f.notes} onChange={(e) => set('notes', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full h-20" />
        <div className="flex gap-2 justify-end">
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
          <Btn onClick={() => onSave(f)}>Save</Btn>
        </div>
      </Card>
    </div>
  )
}

// ─── ITEMS ─────────────────────────────────────────────────────────────────────

function ItemsModule() {
  const { state, dispatch, subView, selectedId, navigate, toast } = useApp()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [form, setForm] = useState(null)

  if (subView === 'new' || subView === 'edit') {
    const item = subView === 'edit' ? state.items.find((x) => x.id === selectedId) : null
    return <ItemForm initial={item} onSave={(data) => {
      if (item) dispatch({ type: 'UPDATE_ITEM', payload: { ...data, id: item.id } })
      else dispatch({ type: 'ADD_ITEM', payload: { ...data, id: uid() } })
      toast('Item saved')
      navigate('items')
    }} onCancel={() => navigate('items')} />
  }

  const rows = state.items.filter((i) => {
    if (typeFilter !== 'All' && i.type !== typeFilter) return false
    const q = search.toLowerCase()
    return !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)
  })
  const { sorted, toggle } = useSort(rows, 'name')
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(sorted)

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items…" className="border rounded-lg px-3 py-2 text-sm w-56" />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
            {['All', 'Product', 'Service'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <Btn onClick={() => navigate('items', 'new')}><Plus className="w-4 h-4" /> New Item</Btn>
      </div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              {['name', 'sku', 'type', 'rate', 'taxId', 'description'].map(([k, label]) => (
                <th key={k} className="p-3 text-left cursor-pointer" onClick={() => toggle(k)}>{label || k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((i, idx) => (
              <tr key={i.id} className={`border-t hover:bg-teal-50/30 cursor-pointer ${idx % 2 ? 'bg-slate-50/50' : ''}`} onClick={() => navigate('items', 'edit', i.id)}>
                <td className="p-3 font-medium">{i.name}</td>
                <td className="p-3 font-mono text-xs">{i.sku}</td>
                <td className="p-3">{i.type}</td>
                <td className="p-3">{fmt(i.rate)}</td>
                <td className="p-3">{TAX_OPTIONS.find((t) => t.id === i.taxId)?.name || '—'}</td>
                <td className="p-3 text-slate-500 truncate max-w-xs">{i.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}

function ItemForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial || { type: 'Product', name: '', sku: '', unit: 'pcs', rate: 0, purchasePrice: 0, account: 'Sales', taxId: 'none', description: '', salesEnabled: true, purchaseEnabled: true })
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  return (
    <div className="max-w-xl animate-fade-in">
      <h2 className="text-xl font-bold mb-4">{initial ? 'Edit' : 'New'} Item</h2>
      <Card className="p-6 space-y-3">
        <div className="flex gap-2">{['Product', 'Service'].map((t) => (
          <button key={t} type="button" onClick={() => set('type', t)} className={`px-3 py-1.5 rounded text-sm ${f.type === t ? 'bg-[#0D9E8A] text-white' : 'bg-slate-100'}`}>{t}</button>
        ))}</div>
        <input placeholder="Name" value={f.name} onChange={(e) => set('name', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full" />
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="SKU" value={f.sku} onChange={(e) => set('sku', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Unit" value={f.unit} onChange={(e) => set('unit', e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" placeholder="Rate" value={f.rate} onChange={(e) => set('rate', +e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="Purchase Price" value={f.purchasePrice} onChange={(e) => set('purchasePrice', +e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <select value={f.taxId} onChange={(e) => set('taxId', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full">
          {TAX_OPTIONS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <textarea placeholder="Description" value={f.description} onChange={(e) => set('description', e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full h-20" />
        <div className="flex gap-4 text-sm">
          <label><input type="checkbox" checked={f.salesEnabled} onChange={(e) => set('salesEnabled', e.target.checked)} /> Sales</label>
          <label><input type="checkbox" checked={f.purchaseEnabled} onChange={(e) => set('purchaseEnabled', e.target.checked)} /> Purchases</label>
        </div>
        <div className="flex justify-end gap-2"><Btn variant="secondary" onClick={onCancel}>Cancel</Btn><Btn onClick={() => onSave(f)}>Save</Btn></div>
      </Card>
    </div>
  )
}
// ─── DOCUMENT FORM (Invoice / Estimate) ───────────────────────────────────────

function DocumentForm({ docType, initial, onSave, onCancel }) {
  const { state, dispatch, toast } = useApp()
  const isEst = docType === 'estimate'
  const settings = state.settings
  const blank = {
    id: uid(),
    number: isEst ? 'EST-' + String(state.estimateCounter || 1).padStart(4, '0') : settings.invoice.prefix + String(settings.invoice.nextNum).padStart(4, '0'),
    customerId: state.customers[0]?.id || '',
    date: today(),
    dueDate: addDays(today(), termDays[settings.invoice.defaultTerms] || 30),
    expiryDate: addDays(today(), 30),
    paymentTerms: settings.invoice.defaultTerms,
    reference: '',
    salesperson: 'Alex Morgan',
    lines: [{ id: uid(), itemId: state.items[0]?.id || '', description: '', qty: 1, unit: 'pcs', rate: 0, discount: 0, discountType: '%', taxId: 'none', type: 'item' }],
    discount: 0, discountType: '%', shipping: 0, adjustment: 0, amountPaid: 0,
    status: 'Draft', notes: settings.invoice.defaultNotes, terms: settings.invoice.defaultTC,
    history: [{ at: new Date().toISOString(), text: 'Created' }],
  }
  const [f, setF] = useState(initial ? { ...blank, ...initial } : blank)
  const [sendModal, setSendModal] = useState(false)
  const totals = calcDocTotals(f.lines, f)
  const customer = state.customers.find((c) => c.id === f.customerId)

  const setLine = (id, patch) => setF((x) => ({ ...x, lines: x.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) }))
  const addLine = () => setF((x) => ({ ...x, lines: [...x.lines, { id: uid(), itemId: '', description: '', qty: 1, unit: 'pcs', rate: 0, discount: 0, discountType: '%', taxId: 'none', type: 'item' }] }))
  const removeLine = (id) => setF((x) => ({ ...x, lines: x.lines.filter((l) => l.id !== id) }))
  const moveLine = (id, dir) => setF((x) => {
    const idx = x.lines.findIndex((l) => l.id === id)
    if (idx < 0) return x
    const ni = idx + dir
    if (ni < 0 || ni >= x.lines.length) return x
    const lines = [...x.lines]
    ;[lines[idx], lines[ni]] = [lines[ni], lines[idx]]
    return { ...x, lines }
  })

  const save = (andSend) => {
    const payload = { ...f, total: totals.total }
    if (andSend) {
      payload.status = 'Sent'
      payload.history = [...(payload.history || []), { at: new Date().toISOString(), text: 'Emailed to ' + (customer?.email || '') }]
    }
    if (isEst) dispatch({ type: 'UPSERT_ESTIMATE', payload })
    else {
      dispatch({ type: 'UPSERT_INVOICE', payload })
      if (!initial) dispatch({ type: 'INCREMENT_INV_NUM' })
    }
    toast(andSend ? 'Sent successfully' : 'Saved')
    onSave(payload)
  }

  return (
    <div className="animate-fade-in space-y-4">
      <button type="button" onClick={onCancel} className="text-sm text-[#0D9E8A] flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back</button>
      <h2 className="text-xl font-bold">{initial ? 'Edit' : 'New'} {isEst ? 'Estimate' : 'Invoice'}</h2>
      <Card className="p-5 grid grid-cols-3 gap-4">
        <div>
          <label className="text-xs text-slate-500">Customer</label>
          <select value={f.customerId} onChange={(e) => {
            const c = state.customers.find((x) => x.id === e.target.value)
            setF((x) => ({ ...x, customerId: e.target.value, paymentTerms: c?.paymentTerms || x.paymentTerms, dueDate: addDays(x.date, termDays[c?.paymentTerms] || 30) }))
          }} className="border rounded-lg px-3 py-2 text-sm w-full mt-1">
            {state.customers.map((c) => <option key={c.id} value={c.id}>{c.displayName}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-500">Number</label>
          <input value={f.number} onChange={(e) => setF((x) => ({ ...x, number: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full mt-1 font-mono" />
        </div>
        <div>
          <label className="text-xs text-slate-500">Date</label>
          <input type="date" value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full mt-1" />
        </div>
        {!isEst ? (
          <>
            <div>
              <label className="text-xs text-slate-500">Payment Terms</label>
              <select value={f.paymentTerms || settings.invoice.defaultTerms} onChange={(e) => {
                const t = e.target.value
                setF((x) => ({ ...x, paymentTerms: t, dueDate: addDays(x.date, termDays[t] || 0) }))
              }} className="border rounded-lg px-3 py-2 text-sm w-full mt-1">
                {PAYMENT_TERMS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500">Due Date</label>
              <input type="date" value={f.dueDate} onChange={(e) => setF((x) => ({ ...x, dueDate: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full mt-1" />
            </div>
          </>
        ) : (
          <div>
            <label className="text-xs text-slate-500">Expiry Date</label>
            <input type="date" value={f.expiryDate} onChange={(e) => setF((x) => ({ ...x, expiryDate: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full mt-1" />
          </div>
        )}
        <div>
          <label className="text-xs text-slate-500">Salesperson</label>
          <select value={f.salesperson} onChange={(e) => setF((x) => ({ ...x, salesperson: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full mt-1">
            {state.settings.users.map((u) => <option key={u.id}>{u.name}</option>)}
          </select>
        </div>
      </Card>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-2 w-8" /><th className="p-2 text-left">Item</th><th className="p-2 text-left">Description</th>
            <th className="p-2 text-right">Qty</th><th className="p-2">Unit</th><th className="p-2 text-right">Rate</th><th className="p-2">Tax</th><th className="p-2 text-right">Amount</th><th />
          </tr></thead>
          <tbody>
            {f.lines.map((l) => {
              const item = state.items.find((i) => i.id === l.itemId)
              return (
                <tr key={l.id} className="border-t">
                  <td className="p-1">
                    <div className="flex flex-col">
                      <button type="button" onClick={() => moveLine(l.id, -1)} className="p-0.5"><GripVertical className="w-3 h-3 text-slate-400" /></button>
                    </div>
                  </td>
                  <td className="p-1">
                    <select value={l.itemId} onChange={(e) => {
                      const it = state.items.find((i) => i.id === e.target.value)
                      setLine(l.id, { itemId: e.target.value, description: it?.description || '', rate: it?.rate || 0, unit: it?.unit || 'pcs', taxId: it?.taxId || 'none' })
                    }} className="border rounded px-2 py-1 w-full text-xs">
                      <option value="">—</option>
                      {state.items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                  </td>
                  <td className="p-1"><input value={l.description} onChange={(e) => setLine(l.id, { description: e.target.value })} className="border rounded px-2 py-1 w-full text-xs" /></td>
                  <td className="p-1"><input type="number" value={l.qty} onChange={(e) => setLine(l.id, { qty: +e.target.value })} className="border rounded px-2 py-1 w-16 text-right text-xs" /></td>
                  <td className="p-1 text-xs">{l.unit}</td>
                  <td className="p-1"><input type="number" value={l.rate} onChange={(e) => setLine(l.id, { rate: +e.target.value })} className="border rounded px-2 py-1 w-20 text-right text-xs" /></td>
                  <td className="p-1">
                    <select value={l.taxId} onChange={(e) => setLine(l.id, { taxId: e.target.value })} className="border rounded px-1 py-1 text-xs">
                      {TAX_OPTIONS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </td>
                  <td className="p-1 text-right">{fmt(calcLineTotal(l).total)}</td>
                  <td className="p-1"><button type="button" onClick={() => removeLine(l.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="p-3 flex gap-2">
          <Btn variant="secondary" onClick={addLine}><Plus className="w-4 h-4" /> Add Line</Btn>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <textarea placeholder="Customer Notes" value={f.notes} onChange={(e) => setF((x) => ({ ...x, notes: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full h-20" />
          <textarea placeholder="Terms & Conditions" value={f.terms} onChange={(e) => setF((x) => ({ ...x, terms: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full h-20" />
          <div className="border border-dashed rounded-lg p-4 text-center text-slate-500 text-sm"><Upload className="w-5 h-5 mx-auto mb-1" /> Attach files (mock)</div>
        </div>
        <Card className="p-5 space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
          {Object.entries(totals.taxMap).map(([k, v]) => <div key={k} className="flex justify-between"><span>{k}</span><span>{fmt(v)}</span></div>)}
          <div className="flex justify-between items-center gap-2">
            <span>Shipping</span>
            <input type="number" value={f.shipping} onChange={(e) => setF((x) => ({ ...x, shipping: +e.target.value }))} className="border rounded w-24 px-2 py-1 text-right" />
          </div>
          <div className="flex justify-between items-center gap-2">
            <span>Adjustment</span>
            <input type="number" value={f.adjustment} onChange={(e) => setF((x) => ({ ...x, adjustment: +e.target.value }))} className="border rounded w-24 px-2 py-1 text-right" />
          </div>
          <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>{fmt(totals.total)}</span></div>
          <div className="flex justify-between text-[#0D9E8A] font-semibold"><span>Balance Due</span><span>{fmt(totals.total - (f.amountPaid || 0))}</span></div>
        </Card>
      </div>
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        <Btn variant="secondary" onClick={() => save(false)}>Save as Draft</Btn>
        <Btn onClick={() => setSendModal(true)}>Save and Send</Btn>
      </div>
      <Modal open={sendModal} onClose={() => setSendModal(false)} title="Send Invoice">
        <div className="space-y-3 text-sm">
          <div><label className="text-xs text-slate-500">To</label><input defaultValue={customer?.email} className="border rounded-lg px-3 py-2 w-full mt-1" /></div>
          <div><label className="text-xs text-slate-500">Subject</label><input defaultValue={'Invoice ' + f.number + ' from ' + settings.org.name} className="border rounded-lg px-3 py-2 w-full mt-1" /></div>
          <textarea className="border rounded-lg px-3 py-2 w-full h-24 mt-1" defaultValue={'Please find attached invoice ' + f.number + '.'} />
          <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Attach PDF</label>
          <div className="flex justify-end gap-2">
            <Btn variant="secondary" onClick={() => setSendModal(false)}>Cancel</Btn>
            <Btn onClick={() => { save(true); setSendModal(false) }}><Send className="w-4 h-4" /> Send</Btn>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ─── INVOICES ──────────────────────────────────────────────────────────────────

function InvoicesModule() {
  const { state, dispatch, subView, selectedId, navigate, toast } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [pdfInv, setPdfInv] = useState(null)
  const [confirm, setConfirm] = useState(null)

  if (subView === 'new' || subView === 'edit') {
    const inv = subView === 'edit' ? state.invoices.find((x) => x.id === selectedId) : null
    return <DocumentForm docType="invoice" initial={inv} onSave={() => navigate('invoices')} onCancel={() => navigate('invoices')} />
  }

  if (subView === 'detail' && selectedId) {
    const inv = state.invoices.find((x) => x.id === selectedId)
    const customer = state.customers.find((c) => c.id === inv?.customerId)
    if (!inv) return null
    const enriched = enrichInvoices([inv], state.customers)[0]
    const totals = calcDocTotals(inv.lines, inv)
    return (
      <div className="animate-fade-in space-y-4">
        <button type="button" onClick={() => navigate('invoices')} className="text-sm text-[#0D9E8A] flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back</button>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold font-mono">{inv.number}</h2>
            <StatusBadge status={enriched.status} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn variant="secondary" onClick={() => navigate('invoices', 'edit', inv.id)}><Edit className="w-4 h-4" /> Edit</Btn>
            <Btn variant="secondary"><Send className="w-4 h-4" /> Send</Btn>
            <Btn variant="secondary" onClick={() => navigate('payments', 'new')}><DollarSign className="w-4 h-4" /> Record Payment</Btn>
            <Btn variant="secondary" onClick={() => setPdfInv(inv)}><Download className="w-4 h-4" /> PDF</Btn>
            <Btn variant="danger" onClick={() => setConfirm({ action: 'void', id: inv.id })}>Void</Btn>
          </div>
        </div>
        <Card className="p-6">
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div><p className="text-xs text-slate-500 uppercase">Bill To</p><p className="font-semibold">{customer?.displayName}</p></div>
            <div className="text-right text-sm"><p>Date: {fmtDate(inv.date)}</p><p>Due: {fmtDate(inv.dueDate)}</p></div>
          </div>
          <table className="w-full text-sm mb-4">
            <thead className="bg-slate-50"><tr><th className="p-2 text-left">Item</th><th className="p-2 text-right">Qty</th><th className="p-2 text-right">Rate</th><th className="p-2 text-right">Amount</th></tr></thead>
            <tbody>{inv.lines.filter((l) => l.type !== 'note').map((l) => (
              <tr key={l.id} className="border-t"><td className="p-2">{l.description}</td><td className="p-2 text-right">{l.qty}</td><td className="p-2 text-right">{fmt(l.rate)}</td><td className="p-2 text-right">{fmt(calcLineTotal(l).total)}</td></tr>
            ))}</tbody>
          </table>
          <div className="flex justify-end"><div className="w-48 space-y-1 text-sm">
            <div className="flex justify-between font-bold"><span>Total</span><span>{fmt(totals.total)}</span></div>
            <div className="flex justify-between"><span>Paid</span><span>{fmt(inv.amountPaid || 0)}</span></div>
            <div className="flex justify-between text-[#0D9E8A] font-semibold"><span>Balance</span><span>{fmt(totals.total - (inv.amountPaid || 0))}</span></div>
          </div></div>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold mb-2 text-sm">Activity</h3>
          <ul className="text-sm space-y-1">{(inv.history || []).map((h, i) => (
            <li key={i} className="text-slate-600"><Clock className="w-3 h-3 inline mr-1" />{h.text} — {relTime(h.at)}</li>
          ))}</ul>
        </Card>
        {pdfInv && <InvoicePDF invoice={pdfInv} customer={customer} settings={state.settings} onClose={() => setPdfInv(null)} />}
        <Confirm open={!!confirm} title="Void invoice?" message="This will mark the invoice as void." danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            dispatch({ type: 'UPSERT_INVOICE', payload: { ...inv, status: 'Void' } })
            toast('Invoice voided')
            setConfirm(null)
          }}
        />
      </div>
    )
  }

  let rows = enrichInvoices(state.invoices, state.customers)
  if (statusFilter !== 'All') rows = rows.filter((i) => i.status === statusFilter)
  if (search) {
    const q = search.toLowerCase()
    rows = rows.filter((i) => i.number.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
  }
  const { sorted, toggle } = useSort(rows, 'date')
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(sorted)

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2 flex-wrap">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="border rounded-lg px-3 py-2 text-sm w-48" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
            {['All', 'Draft', 'Sent', 'Overdue', 'Paid', 'Partially Paid', 'Void'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <Btn onClick={() => navigate('invoices', 'new')} title="⌘N"><Plus className="w-4 h-4" /> New Invoice</Btn>
      </div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 sticky top-0">
            <tr>
              {[['number', '#'], ['date', 'Date'], ['customerName', 'Customer'], ['dueDate', 'Due'], ['total', 'Amount'], ['balance', 'Balance'], ['status', 'Status']].map(([k, l]) => (
                <th key={k} className="p-3 text-left cursor-pointer" onClick={() => toggle(k)}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((i, idx) => (
              <tr key={i.id} className={`border-t hover:bg-teal-50/30 cursor-pointer ${idx % 2 ? 'bg-slate-50/50' : ''}`} onClick={() => navigate('invoices', 'detail', i.id)}>
                <td className="p-3 font-mono">{i.number}</td>
                <td className="p-3">{fmtDate(i.date)}</td>
                <td className="p-3">{i.customerName}</td>
                <td className="p-3">{fmtDate(i.dueDate)}</td>
                <td className="p-3">{fmt(i.total)}</td>
                <td className="p-3">{fmt(i.balance)}</td>
                <td className="p-3"><StatusBadge status={i.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}

function EstimatesModule() {
  const { state, dispatch, subView, selectedId, navigate, toast } = useApp()
  const [search, setSearch] = useState('')

  if (subView === 'new' || subView === 'edit') {
    const est = subView === 'edit' ? state.estimates.find((x) => x.id === selectedId) : null
    return <DocumentForm docType="estimate" initial={est} onSave={() => navigate('estimates')} onCancel={() => navigate('estimates')} />
  }

  const rows = state.estimates.map((e) => {
    const c = state.customers.find((x) => x.id === e.customerId)
    return { ...e, customerName: c?.displayName || '—' }
  }).filter((e) => !search || e.number.toLowerCase().includes(search.toLowerCase()))

  const { sorted, toggle } = useSort(rows, 'date')
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(sorted)

  const convertToInvoice = (est) => {
    const num = state.settings.invoice.prefix + String(state.settings.invoice.nextNum).padStart(4, '0')
    const inv = {
      id: uid(), number: num, customerId: est.customerId, date: today(),
      dueDate: addDays(today(), 30), lines: est.lines, discount: est.discount, discountType: est.discountType,
      shipping: est.shipping, adjustment: est.adjustment, amountPaid: 0, status: 'Draft',
      notes: est.notes, terms: est.terms, history: [{ at: new Date().toISOString(), text: 'Converted from ' + est.number }],
    }
    dispatch({ type: 'UPSERT_INVOICE', payload: inv })
    dispatch({ type: 'UPSERT_ESTIMATE', payload: { ...est, status: 'Invoiced' } })
    dispatch({ type: 'INCREMENT_INV_NUM' })
    toast('Converted to invoice ' + num)
  }

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-between">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="border rounded-lg px-3 py-2 text-sm w-56" />
        <Btn onClick={() => navigate('estimates', 'new')}><Plus className="w-4 h-4" /> New Estimate</Btn>
      </div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-3 text-left">#</th><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Expiry</th><th className="p-3 text-left">Amount</th><th className="p-3 text-left">Status</th><th className="p-3" />
          </tr></thead>
          <tbody>
            {slice.map((e) => (
              <tr key={e.id} className="border-t hover:bg-slate-50">
                <td className="p-3 font-mono">{e.number}</td>
                <td className="p-3">{e.customerName}</td>
                <td className="p-3">{fmtDate(e.expiryDate)}</td>
                <td className="p-3">{fmt(e.total)}</td>
                <td className="p-3"><StatusBadge status={e.status} /></td>
                <td className="p-3">{e.status === 'Accepted' && <Btn onClick={() => convertToInvoice(e)}>Convert to Invoice</Btn>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}
// ─── RECURRING, CREDIT, PAYMENTS, EXPENSES ───────────────────────────────────

function RecurringModule() {
  const { state, navigate } = useApp()
  const rows = state.recurring.map((r) => {
    const c = state.customers.find((x) => x.id === r.customerId)
    return { ...r, customerName: c?.displayName || '—' }
  })
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(rows)
  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-end"><Btn><Plus className="w-4 h-4" /> New Recurring</Btn></div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-3 text-left">Profile</th><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Frequency</th>
            <th className="p-3 text-left">Next Date</th><th className="p-3 text-left">Amount</th><th className="p-3 text-left">Status</th>
          </tr></thead>
          <tbody>{slice.map((r) => (
            <tr key={r.id} className="border-t hover:bg-slate-50">
              <td className="p-3 font-medium">{r.profileName}</td>
              <td className="p-3">{r.customerName}</td>
              <td className="p-3">Every {r.frequency} {r.frequencyUnit}</td>
              <td className="p-3">{fmtDate(r.nextDate)}</td>
              <td className="p-3">{fmt(r.total)}</td>
              <td className="p-3"><StatusBadge status={r.status} /></td>
            </tr>
          ))}</tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}

function CreditNotesModule() {
  const { state } = useApp()
  const rows = state.creditNotes.map((cn) => {
    const c = state.customers.find((x) => x.id === cn.customerId)
    return { ...cn, customerName: c?.displayName || '—' }
  })
  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(rows)
  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-end"><Btn><Plus className="w-4 h-4" /> New Credit Note</Btn></div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-3 text-left">#</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Customer</th>
            <th className="p-3 text-left">Amount</th><th className="p-3 text-left">Status</th>
          </tr></thead>
          <tbody>{slice.map((cn) => (
            <tr key={cn.id} className="border-t">
              <td className="p-3 font-mono">{cn.number}</td>
              <td className="p-3">{fmtDate(cn.date)}</td>
              <td className="p-3">{cn.customerName}</td>
              <td className="p-3">{fmt(cn.total)}</td>
              <td className="p-3"><StatusBadge status={cn.status} /></td>
            </tr>
          ))}</tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}

function PaymentsModule() {
  const { state, dispatch, subView, navigate, toast } = useApp()
  const [search, setSearch] = useState('')

  if (subView === 'new') {
    const [f, setF] = useState({
      customerId: state.customers[0]?.id || '',
      date: today(),
      mode: 'Bank Transfer',
      reference: '',
      amount: 0,
      depositTo: 'Business Checking',
      applications: [],
      notes: '',
    })
    const openInvs = enrichInvoices(
      state.invoices.filter((i) => i.customerId === f.customerId),
      state.customers
    ).filter((i) => i.balance > 0 && i.status !== 'Void')

    return (
      <div className="animate-fade-in max-w-2xl space-y-4">
        <button type="button" onClick={() => navigate('payments')} className="text-sm text-[#0D9E8A] flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back</button>
        <h2 className="text-xl font-bold">Record Payment</h2>
        <Card className="p-6 space-y-3">
          <select value={f.customerId} onChange={(e) => setF((x) => ({ ...x, customerId: e.target.value, applications: [] }))} className="border rounded-lg px-3 py-2 text-sm w-full">
            {state.customers.map((c) => <option key={c.id} value={c.id}>{c.displayName}</option>)}
          </select>
          <input type="date" value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
          <select value={f.mode} onChange={(e) => setF((x) => ({ ...x, mode: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full">
            {['Cash', 'Check', 'Bank Transfer', 'Credit Card', 'Stripe', 'PayPal', 'Other'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <input placeholder="Reference #" value={f.reference} onChange={(e) => setF((x) => ({ ...x, reference: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
          <input type="number" placeholder="Amount" value={f.amount} onChange={(e) => setF((x) => ({ ...x, amount: +e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
          <h4 className="font-medium text-sm mt-4">Apply to Invoices</h4>
          <table className="w-full text-sm">
            <thead><tr><th className="text-left p-2">Invoice</th><th className="text-right p-2">Balance</th><th className="text-right p-2">Apply</th></tr></thead>
            <tbody>{openInvs.map((inv) => (
              <tr key={inv.id} className="border-t">
                <td className="p-2 font-mono">{inv.number}</td>
                <td className="p-2 text-right">{fmt(inv.balance)}</td>
                <td className="p-2 text-right">
                  <input type="number" className="border rounded w-24 px-2 py-1 text-right"
                    value={f.applications.find((a) => a.invoiceId === inv.id)?.amount || ''}
                    onChange={(e) => {
                      const amt = +e.target.value || 0
                      setF((x) => ({
                        ...x,
                        applications: [...x.applications.filter((a) => a.invoiceId !== inv.id), ...(amt ? [{ invoiceId: inv.id, amount: amt }] : [])],
                      }))
                    }}
                  />
                </td>
              </tr>
            ))}</tbody>
          </table>
          <div className="flex justify-end gap-2">
            <Btn variant="secondary" onClick={() => navigate('payments')}>Cancel</Btn>
            <Btn onClick={() => {
              dispatch({ type: 'ADD_PAYMENT', payload: { ...f, id: uid(), number: 'PAY-' + String(state.paymentCounter).padStart(4, '0') } })
              toast('Payment recorded')
              navigate('payments')
            }}>Save</Btn>
          </div>
        </Card>
      </div>
    )
  }

  const rows = state.payments.map((p) => {
    const c = state.customers.find((x) => x.id === p.customerId)
    const invNums = (p.applications || []).map((a) => state.invoices.find((i) => i.id === a.invoiceId)?.number).filter(Boolean).join(', ')
    return { ...p, customerName: c?.displayName || '—', invNums: invNums || '—' }
  }).filter((p) => !search || p.number.toLowerCase().includes(search.toLowerCase()))

  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(rows)

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-between">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="border rounded-lg px-3 py-2 text-sm w-56" />
        <Btn onClick={() => navigate('payments', 'new')}><Plus className="w-4 h-4" /> Record Payment</Btn>
      </div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-3 text-left">#</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Customer</th>
            <th className="p-3 text-left">Invoice(s)</th><th className="p-3 text-left">Mode</th><th className="p-3 text-left">Amount</th>
          </tr></thead>
          <tbody>{slice.map((p) => (
            <tr key={p.id} className="border-t hover:bg-slate-50">
              <td className="p-3 font-mono">{p.number}</td>
              <td className="p-3">{fmtDate(p.date)}</td>
              <td className="p-3">{p.customerName}</td>
              <td className="p-3 text-xs">{p.invNums}</td>
              <td className="p-3">{p.mode}</td>
              <td className="p-3">{fmt(p.amount)}</td>
            </tr>
          ))}</tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={rows.length} />
      </Card>
    </div>
  )
}

function ExpensesModule() {
  const { state, dispatch, subView, navigate, toast } = useApp()
  const [showForm, setShowForm] = useState(subView === 'new')

  if (showForm || subView === 'new') {
    const [f, setF] = useState({
      date: today(), account: 'Office Supplies', vendor: '', reference: '', paidThrough: 'Credit Card',
      amount: 0, currency: 'USD', taxId: 'none', billable: false, customerId: null, status: 'Unbilled', description: '',
    })
    return (
      <div className="animate-fade-in max-w-lg space-y-4">
        <h2 className="text-xl font-bold">New Expense</h2>
        <Card className="p-6 space-y-3">
          <input type="date" value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
          <select value={f.account} onChange={(e) => setF((x) => ({ ...x, account: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full">
            {['Office Supplies', 'Travel', 'Meals', 'Software', 'Utilities'].map((a) => <option key={a}>{a}</option>)}
          </select>
          <input type="number" placeholder="Amount" value={f.amount} onChange={(e) => setF((x) => ({ ...x, amount: +e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full" />
          <select value={f.paidThrough} onChange={(e) => setF((x) => ({ ...x, paidThrough: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full">
            {['Petty Cash', 'Credit Card', 'Bank Account'].map((p) => <option key={p}>{p}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.billable} onChange={(e) => setF((x) => ({ ...x, billable: e.target.checked }))} /> Billable</label>
          {f.billable && (
            <select value={f.customerId || ''} onChange={(e) => setF((x) => ({ ...x, customerId: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full">
              {state.customers.map((c) => <option key={c.id} value={c.id}>{c.displayName}</option>)}
            </select>
          )}
          <textarea placeholder="Description" value={f.description} onChange={(e) => setF((x) => ({ ...x, description: e.target.value }))} className="border rounded-lg px-3 py-2 text-sm w-full h-20" />
          <div className="border border-dashed rounded p-4 text-center text-slate-500 text-sm">Attach receipt (mock)</div>
          <div className="flex justify-end gap-2">
            <Btn variant="secondary" onClick={() => { setShowForm(false); navigate('expenses') }}>Cancel</Btn>
            <Btn onClick={() => { dispatch({ type: 'ADD_EXPENSE', payload: { ...f, id: uid() } }); toast('Expense saved'); navigate('expenses') }}>Save</Btn>
          </div>
        </Card>
      </div>
    )
  }

  const { slice, page, setPage, rows: perPage, setRows, totalPages } = usePagination(state.expenses)
  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex justify-end"><Btn onClick={() => navigate('expenses', 'new')}><Plus className="w-4 h-4" /> New Expense</Btn></div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-3 text-left">Date</th><th className="p-3 text-left">Account</th><th className="p-3 text-left">Vendor</th>
            <th className="p-3 text-left">Amount</th><th className="p-3 text-left">Status</th>
          </tr></thead>
          <tbody>{slice.map((e) => (
            <tr key={e.id} className="border-t">
              <td className="p-3">{fmtDate(e.date)}</td>
              <td className="p-3">{e.account}</td>
              <td className="p-3">{e.vendor || '—'}</td>
              <td className="p-3">{fmt(e.amount)}</td>
              <td className="p-3"><StatusBadge status={e.status} /></td>
            </tr>
          ))}</tbody>
        </table>
        <PaginationBar page={page} setPage={setPage} totalPages={totalPages} rows={perPage} setRows={setRows} total={state.expenses.length} />
      </Card>
    </div>
  )
}

// ─── REPORTS & SETTINGS ────────────────────────────────────────────────────────

function ReportsModule() {
  const { state, subView } = useApp()
  const [range, setRange] = useState('This Month')
  const invoices = enrichInvoices(state.invoices, state.customers)

  const aging = { Current: 0, '1-30': 0, '31-60': 0, '61-90': 0, '90+': 0 }
  const now = new Date()
  invoices.filter((i) => i.balance > 0).forEach((i) => {
    const days = Math.floor((now - new Date(i.dueDate)) / 86400000)
    if (days <= 0) aging.Current += i.balance
    else if (days <= 30) aging['1-30'] += i.balance
    else if (days <= 60) aging['31-60'] += i.balance
    else if (days <= 90) aging['61-90'] += i.balance
    else aging['90+'] += i.balance
  })

  const salesByCustomer = {}
  invoices.filter((i) => i.status !== 'Void').forEach((i) => {
    salesByCustomer[i.customerName] = (salesByCustomer[i.customerName] || 0) + i.total
  })
  const chartData = Object.entries(salesByCustomer).map(([name, value]) => ({ name, value }))

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex flex-wrap gap-2 justify-between">
        <select value={range} onChange={(e) => setRange(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          {['This Month', 'This Quarter', 'This Year', 'Custom'].map((r) => <option key={r}>{r}</option>)}
        </select>
        <div className="flex gap-2">
          <Btn variant="secondary"><FileSpreadsheet className="w-4 h-4" /> CSV</Btn>
          <Btn variant="secondary"><Download className="w-4 h-4" /> PDF</Btn>
          <Btn variant="secondary" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print</Btn>
        </div>
      </div>
      {(subView === 'receivables' || !subView) && (
        <Card className="p-5">
          <h3 className="font-semibold mb-4">Accounts Receivable Aging</h3>
          <div className="grid grid-cols-5 gap-3 mb-4">
            {Object.entries(aging).map(([k, v]) => (
              <div key={k} className="bg-[#F4F6F9] rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500">{k} days</p>
                <p className="font-bold text-sm mt-1">{fmt(v)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
      {(subView === 'sales' || subView === 'overview' || !subView) && (
        <Card className="p-5">
          <h3 className="font-semibold mb-4">Sales by Customer</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={120} />
              <Tooltip />
              <Bar dataKey="value" fill="#0D9E8A" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <table className="w-full text-sm mt-4">
            <thead className="bg-slate-50"><tr><th className="p-2 text-left">Customer</th><th className="p-2 text-right">Sales</th></tr></thead>
            <tbody>{chartData.map((r) => (
              <tr key={r.name} className="border-t"><td className="p-2">{r.name}</td><td className="p-2 text-right">{fmt(r.value)}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      )}
      <Card className="p-5">
        <h3 className="font-semibold mb-4">Invoice Details</h3>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="p-2 text-left">#</th><th className="p-2 text-left">Customer</th><th className="p-2 text-left">Date</th>
            <th className="p-2 text-right">Amount</th><th className="p-2 text-left">Status</th>
          </tr></thead>
          <tbody>{invoices.slice(0, 15).map((i) => (
            <tr key={i.id} className="border-t">
              <td className="p-2 font-mono">{i.number}</td>
              <td className="p-2">{i.customerName}</td>
              <td className="p-2">{fmtDate(i.date)}</td>
              <td className="p-2 text-right">{fmt(i.total)}</td>
              <td className="p-2"><StatusBadge status={i.status} /></td>
            </tr>
          ))}</tbody>
          <tfoot><tr className="font-bold border-t"><td colSpan={3} className="p-2">Total</td><td className="p-2 text-right">{fmt(invoices.reduce((s, i) => s + i.total, 0))}</td><td /></tr></tfoot>
        </table>
      </Card>
    </div>
  )
}

function SettingsModule() {
  const { state, dispatch, toast } = useApp()
  const [tab, setTab] = useState('org')
  const s = state.settings

  return (
    <div className="animate-fade-in flex gap-6">
      <div className="w-48 flex-shrink-0 space-y-1">
        {[
          ['org', 'Organization'],
          ['invoice', 'Invoice Settings'],
          ['taxes', 'Taxes'],
          ['gateways', 'Payment Gateways'],
          ['email', 'Email'],
          ['users', 'Users'],
          ['currencies', 'Currencies'],
          ['reminders', 'Reminders'],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`w-full text-left px-3 py-2 rounded text-sm ${tab === id ? 'bg-white shadow text-[#0D9E8A] font-medium' : 'text-slate-600 hover:bg-white/50'}`}>{label}</button>
        ))}
      </div>
      <Card className="flex-1 p-6">
        {tab === 'org' && (
          <div className="space-y-3 max-w-md">
            <h3 className="font-semibold text-lg mb-2">Organization Profile</h3>
            <input defaultValue={s.org.name} className="border rounded-lg px-3 py-2 text-sm w-full" placeholder="Company Name" />
            <textarea defaultValue={s.org.address} className="border rounded-lg px-3 py-2 text-sm w-full h-24" />
            <input defaultValue={s.org.phone} className="border rounded-lg px-3 py-2 text-sm w-full" />
            <Btn onClick={() => toast('Settings saved')}>Save</Btn>
          </div>
        )}
        {tab === 'invoice' && (
          <div className="space-y-3 max-w-md">
            <h3 className="font-semibold text-lg mb-2">Invoice Settings</h3>
            <label className="text-xs text-slate-500">Prefix</label>
            <input defaultValue={s.invoice.prefix} className="border rounded-lg px-3 py-2 text-sm w-full" />
            <label className="text-xs text-slate-500">Next Number</label>
            <input type="number" defaultValue={s.invoice.nextNum} className="border rounded-lg px-3 py-2 text-sm w-full" />
            <label className="text-xs text-slate-500">Default Terms</label>
            <select defaultValue={s.invoice.defaultTerms} className="border rounded-lg px-3 py-2 text-sm w-full">{PAYMENT_TERMS.map((t) => <option key={t}>{t}</option>)}</select>
            <Btn onClick={() => toast('Invoice settings saved')}>Save</Btn>
          </div>
        )}
        {tab === 'taxes' && (
          <div>
            <h3 className="font-semibold text-lg mb-4">Taxes</h3>
            <table className="w-full text-sm">
              <thead className="bg-slate-50"><tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">Rate</th><th className="p-2 text-left">Type</th></tr></thead>
              <tbody>{s.taxes.map((t) => (
                <tr key={t.id} className="border-t"><td className="p-2">{t.name}</td><td className="p-2">{t.rate}%</td><td className="p-2">{t.type}</td></tr>
              ))}</tbody>
            </table>
            <label className="flex items-center gap-2 mt-4 text-sm"><input type="checkbox" checked={s.taxInclusive} readOnly /> Tax inclusive pricing</label>
          </div>
        )}
        {tab === 'gateways' && (
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(s.gateways).map(([name, connected]) => (
              <div key={name} className="border rounded-lg p-4 flex justify-between items-center capitalize">
                <span className="font-medium">{name}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${connected ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                  {connected ? 'Connected' : 'Not Connected'}
                </span>
              </div>
            ))}
          </div>
        )}
        {tab === 'email' && (
          <div className="space-y-4 max-w-lg">
            <input defaultValue={s.email.fromName} placeholder="From Name" className="border rounded-lg px-3 py-2 text-sm w-full" />
            <input defaultValue={s.email.replyTo} placeholder="Reply-to" className="border rounded-lg px-3 py-2 text-sm w-full" />
            <p className="text-sm text-slate-500">Templates support placeholders: {'{CustomerName}'}, {'{InvoiceNumber}'}, {'{Amount}'}, {'{DueDate}'}</p>
          </div>
        )}
        {tab === 'users' && (
          <div>
            <div className="flex justify-between mb-4"><h3 className="font-semibold">Users</h3><Btn><Plus className="w-4 h-4" /> Invite</Btn></div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50"><tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">Email</th><th className="p-2 text-left">Role</th><th className="p-2 text-left">Status</th></tr></thead>
              <tbody>{s.users.map((u) => (
                <tr key={u.id} className="border-t"><td className="p-2">{u.name}</td><td className="p-2">{u.email}</td><td className="p-2">{u.role}</td><td className="p-2"><StatusBadge status={u.status} /></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {tab === 'currencies' && (
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className="p-2 text-left">Code</th><th className="p-2 text-left">Rate</th><th className="p-2 text-left">Enabled</th></tr></thead>
            <tbody>{s.currencies.map((c) => (
              <tr key={c.code} className="border-t"><td className="p-2">{c.code}</td><td className="p-2">{c.rate}</td><td className="p-2">{c.enabled ? 'Yes' : 'No'}</td></tr>
            ))}</tbody>
          </table>
        )}
        {tab === 'reminders' && (
          <ul className="space-y-3">{s.reminders.map((r) => (
            <li key={r.id} className="flex items-center justify-between border rounded-lg p-3 text-sm">
              <span>{Math.abs(r.days)} days {r.when} due date</span>
              <input type="checkbox" defaultChecked={r.enabled} />
            </li>
          ))}</ul>
        )}
      </Card>
    </div>
  )
}

function StubModule({ title, description }) {
  return (
    <EmptyState
      title={title}
      description={description || 'This module is available in the navigation. Extend with full CRUD as needed.'}
      action="Go to Dashboard"
      onAction={() => {}}
    />
  )
}

function MainContent({ loading }) {
  const { view, subView, navigate } = useApp()
  if (loading) return <PageSkeleton />

  const content = (() => {
    switch (view) {
      case 'dashboard': return <Dashboard />
      case 'customers': return <CustomersModule />
      case 'items': return <ItemsModule />
      case 'invoices': return <InvoicesModule />
      case 'estimates': return <EstimatesModule />
      case 'recurring': return <RecurringModule />
      case 'credit-notes': return <CreditNotesModule />
      case 'payments': return <PaymentsModule />
      case 'expenses': return <ExpensesModule />
      case 'reports': return <ReportsModule />
      case 'settings': return <SettingsModule />
      case 'sales-orders': return <StubModule title="Sales Orders" />
      case 'delivery-challans': return <StubModule title="Delivery Challans" />
      case 'refunds': return <StubModule title="Refunds" />
      case 'price-lists': return <StubModule title="Price Lists" />
      case 'expense-reports': return <StubModule title="Expense Reports" />
      case 'activity-logs': return <ActivityLogsModule />
      default: return <Dashboard />
    }
  })()

  return <div className="flex-1 overflow-y-auto p-6 animate-fade-in">{content}</div>
}

function ActivityLogsModule() {
  const { state } = useApp()
  return (
    <Card className="p-4">
      <h3 className="font-semibold mb-4">Activity Logs</h3>
      <ul className="space-y-2 text-sm">
        {state.activity.map((a) => (
          <li key={a.id} className="flex justify-between border-b border-slate-100 py-2">
            <span>{a.text}</span>
            <span className="text-slate-400">{relTime(a.at)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
