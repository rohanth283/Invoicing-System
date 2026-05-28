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
