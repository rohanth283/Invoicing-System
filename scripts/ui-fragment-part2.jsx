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
