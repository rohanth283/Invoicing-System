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
