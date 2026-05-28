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
