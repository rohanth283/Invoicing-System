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
