// TransactionsCard.jsx
import React, { useEffect, useState } from 'react'
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../../../Api/Transaction'
import { FiPlus, FiX, FiFileText, FiTrash2, FiEdit2, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import Swal from 'sweetalert2'

// ── Helpers ────────────────────────────────────────────────────────────────
const formatDate = (str) => {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatTime = (str) => {
  if (!str) return ''
  return new Date(str).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

const formatCurrency = (amount, currency = 'USD') => {
  const num = parseFloat(amount || 0)
  if (currency === 'KHR') return '៛' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(num)
}

const ITEMS_PER_PAGE = 10
const swalBtn = {
  buttonsStyling: false,
  customClass: { confirmButton: 'bg-violet-600 text-white text-sm font-semibold px-5 py-2.5 rounded-lg' }
}

// ── Transaction Modal ──────────────────────────────────────────────────────
const TransactionModal = ({ transaction, onClose, onDone }) => {
  const isEdit = !!transaction
  const [form, setForm] = useState({
    currency: transaction?.currency || 'USD',
    amount:   transaction?.amount   || '',
    note:     transaction?.note     || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.amount || isNaN(parseFloat(form.amount))) {
      setError('Please enter a valid amount.')
      return
    }
    setLoading(true); setError(null)
    try {
      if (isEdit) await updateTransaction(transaction.id, form)
      else await createTransaction(form)
      setSuccess(true)
      setTimeout(() => {
        onDone()
        onClose()
        Swal.fire({ title: isEdit ? 'Transaction Updated!' : 'Transaction Added!', icon: 'success', draggable: true, ...swalBtn })
      }, 800)
    } catch { setError('Failed to save transaction.') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{isEdit ? 'Edit Transaction' : 'New Transaction'}</h2>
            <p className="text-sm text-gray-400 mt-0.5">Enter amount and currency</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">

          {/* Currency Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Currency <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-2 gap-2">
              {['USD', 'KHR'].map(cur => (
                <button key={cur} type="button"
                  onClick={() => setForm(p => ({ ...p, currency: cur }))}
                  className={`flex flex-col items-center justify-center gap-1 py-4 rounded-xl border-2 font-bold text-sm transition-all
                    ${form.currency === cur
                      ? cur === 'USD'
                        ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                        : 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm'
                      : 'border-gray-200 text-gray-400 hover:border-gray-300 bg-white'}`}>
                  <span className="text-2xl">{cur === 'USD' ? '💵' : '🏦'}</span>
                  <span className="text-base font-extrabold">{cur}</span>
                  <span className="text-xs font-normal text-gray-400">{cur === 'USD' ? 'US Dollar' : 'Khmer Riel'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount <span className="text-red-500">*</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base font-bold text-gray-500">
                {form.currency === 'KHR' ? '៛' : '$'}
              </span>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder={form.currency === 'USD' ? '0.00' : '0'}
                step={form.currency === 'USD' ? '0.01' : '1'}
                className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl text-lg font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
            </div>

            {/* Live preview */}
            {form.amount && !isNaN(parseFloat(form.amount)) && (
              <div className={`mt-2 px-4 py-2.5 rounded-xl text-center font-bold text-lg ${form.currency === 'USD' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                {formatCurrency(form.amount, form.currency)}
              </div>
            )}
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Note <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <FiFileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea name="note" value={form.note} onChange={handleChange} placeholder="Any notes…" rows={2}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition resize-none" />
            </div>
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || success}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-sm ${success ? 'bg-green-500' : 'bg-violet-600 hover:bg-violet-700 disabled:opacity-60'}`}>
            {loading
              ? (<><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Saving...</>)
              : success ? '✓ Saved!'
              : (<><FiPlus className="w-4 h-4" />{isEdit ? 'Save Changes' : 'Add Transaction'}</>)
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Currency Badge ─────────────────────────────────────────────────────────
const CurrencyBadge = ({ currency }) => (
  <span className={`text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border
    ${currency === 'USD' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
    {currency}
  </span>
)

// ── Main Component ─────────────────────────────────────────────────────────
const TransactionsCard = () => {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [showModal, setShowModal]       = useState(false)
  const [editTx, setEditTx]             = useState(null)
  const [filterCur, setFilterCur]       = useState('all')
  const [page, setPage]                 = useState(1)

  const fetchTransactions = async () => {
    try { const data = await getTransactions(); setTransactions(data.transactions || []) }
    catch { setError('Failed to load transactions.') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchTransactions() }, [])

  const handleDelete = async (tx) => {
    const result = await Swal.fire({
      title: 'Delete transaction?', text: 'This cannot be undone.', icon: 'warning',
      showCancelButton: true, confirmButtonText: 'Yes, delete!', cancelButtonText: 'Cancel',
      reverseButtons: true, buttonsStyling: false,
      customClass: {
        confirmButton: 'bg-red-500 text-white text-sm font-semibold px-5 py-2.5 rounded-lg mx-1',
        cancelButton:  'bg-gray-100 text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-lg mx-1',
      },
    })
    if (result.isConfirmed) {
      try { await deleteTransaction(tx.id); fetchTransactions(); Swal.fire({ title: 'Deleted!', icon: 'success', ...swalBtn }) }
      catch { Swal.fire({ title: 'Error!', text: 'Failed to delete.', icon: 'error', ...swalBtn }) }
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({ title: 'Cancelled', text: 'Transaction is safe :)', icon: 'error', ...swalBtn })
    }
  }

  // Summary totals
  const totalUSD = transactions.filter(t => t.currency !== 'KHR').reduce((s, t) => s + parseFloat(t.amount || 0), 0)
  const totalKHR = transactions.filter(t => t.currency === 'KHR').reduce((s, t) => s + parseFloat(t.amount || 0), 0)

  // Filter + paginate
  const filtered   = filterCur === 'all' ? transactions : transactions.filter(t => t.currency === filterCur)
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated  = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)
  const switchFilter = (f) => { setFilterCur(f); setPage(1) }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-violet-500 rounded-full animate-spin" />
      <p className="mt-3 text-sm">Loading transactions…</p>
    </div>
  )
  if (error) return <div className="flex items-center justify-center py-24 text-red-400 text-sm">{error}</div>

  return (
    <div className="w-full h-full p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Transactions</h1>
          <p className="text-xs text-gray-400 mt-0.5">General &gt; <span className="text-violet-500 font-medium">All Transactions</span></p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 py-2.5 px-5 bg-violet-600 hover:bg-violet-700 rounded-lg text-white font-semibold text-sm shadow-sm transition-colors">
          <FiPlus className="w-4 h-4" /> Add Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        {/* Total USD */}
        <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">💵</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-green-500">Total USD</p>
            <p className="text-2xl font-extrabold text-green-700 mt-0.5">{formatCurrency(totalUSD, 'USD')}</p>
            <p className="text-xs text-green-400">{transactions.filter(t => t.currency !== 'KHR').length} transactions</p>
          </div>
        </div>

        {/* Total KHR */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-2xl">🏦</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-500">Total KHR</p>
            <p className="text-2xl font-extrabold text-amber-700 mt-0.5">{formatCurrency(totalKHR, 'KHR')}</p>
            <p className="text-xs text-amber-400">{transactions.filter(t => t.currency === 'KHR').length} transactions</p>
          </div>
        </div>

        {/* Total Count */}
        <div className="bg-violet-50 border border-violet-200 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center text-2xl">📊</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-500">All Transactions</p>
            <p className="text-2xl font-extrabold text-violet-700 mt-0.5">{transactions.length}</p>
            <p className="text-xs text-violet-400">USD + KHR combined</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Filter Tabs */}
        <div className="flex border-b border-gray-100 px-2 pt-2 gap-1">
          {[
            { key: 'all', label: `All (${transactions.length})` },
            { key: 'USD', label: `USD (${transactions.filter(t => t.currency !== 'KHR').length})` },
            { key: 'KHR', label: `KHR (${transactions.filter(t => t.currency === 'KHR').length})` },
          ].map(tab => (
            <button key={tab.key} onClick={() => switchFilter(tab.key)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors
                ${filterCur === tab.key ? 'bg-white border border-b-white border-gray-100 -mb-px text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table Head */}
        <div className="grid grid-cols-[0.5fr_1.5fr_1fr_1fr_1fr_auto] px-5 py-3 bg-gray-50 border-b border-gray-100 text-[11px] font-bold uppercase tracking-widest text-gray-400">
          <span>#</span>
          <span>Amount</span>
          <span>Currency</span>
          <span>Guest ID</span>
          <span>Date</span>
          <span></span>
        </div>

        {/* Rows */}
        {paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <span className="text-4xl mb-3">💸</span>
            <p className="text-sm">No transactions found.</p>
          </div>
        ) : paginated.map((tx, i) => (
          <div key={tx.id}
            className={`grid grid-cols-[0.5fr_1.5fr_1fr_1fr_1fr_auto] px-5 py-4 items-center border-b border-gray-50 hover:bg-gray-50/60 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/30'}`}>

            {/* ID */}
            <span className="text-xs font-bold text-gray-400">#{tx.id}</span>

            {/* Amount */}
            <div>
              <p className={`text-base font-extrabold ${tx.currency === 'KHR' ? 'text-amber-600' : 'text-green-600'}`}>
                {formatCurrency(tx.amount, tx.currency)}
              </p>
              {tx.note && <p className="text-xs text-gray-400 mt-0.5 italic">"{tx.note}"</p>}
            </div>

            {/* Currency */}
            <CurrencyBadge currency={tx.currency} />

            {/* Guest ID */}
            <span className="text-xs text-gray-500">Guest #{tx.guest_id}</span>

            {/* Date */}
            <div>
              <p className="text-xs font-medium text-gray-700">{formatDate(tx.created_at)}</p>
              <p className="text-[11px] text-gray-400">{formatTime(tx.created_at)}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button onClick={() => setEditTx(tx)}
                className="p-1.5 text-violet-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                <FiEdit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => handleDelete(tx)}
                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-40 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <FiChevronLeft className="w-4 h-4" /> Previous
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-8 h-8 text-sm font-semibold rounded-lg transition-colors ${page === n ? 'bg-violet-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
                  {n}
                </button>
              ))}
            </div>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-40 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              Next <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal && <TransactionModal onClose={() => setShowModal(false)} onDone={fetchTransactions} />}
      {editTx    && <TransactionModal transaction={editTx} onClose={() => setEditTx(null)} onDone={fetchTransactions} />}
    </div>
  )
}

export default TransactionsCard