import React, { useEffect, useState, useMemo } from 'react'
import { getGuests, createGuest, updateGuest, deleteGuest } from '../../../Api/Guest'
import { getEvents } from '../../../Api/Events'
import Swal from 'sweetalert2'
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiUsers, FiCheckCircle, FiClock, FiXCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const statusStyles = {
  pending: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200',
  confirmed: 'bg-rose-100 text-rose-700 ring-1 ring-rose-200',
  cancelled: 'bg-gray-100 text-gray-500 ring-1 ring-gray-200',
}

const statusLabels = {
  pending: 'សងរួចហើយ',
  confirmed: 'មិនទាន់សងទេ',
  cancelled: 'បានបោះបង់',
}

const defaultForm = {
  event_id: '',
  name: '',
  phone: '',
  address: '',
  currency: 'KHR',
  amount: '',
  status: 'pending',
}

const PAGE_SIZE = 8

const GuestsCard = () => {
  const [guests, setGuests] = useState([])
  const [events, setEvents] = useState([])
  const [loadingEvents, setLoadingEvents] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [submitting, setSubmitting] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const fetchGuests = async () => {
    try {
      setLoading(true)
      const data = await getGuests()
      setGuests(data.guest)
    } catch (err) {
      setError(err.message || 'Failed to fetch guests')
    } finally {
      setLoading(false)
    }
  }

  const fetchEvents = async () => {
    try {
      setLoadingEvents(true)
      const data = await getEvents()
      setEvents(data.events ?? [])
    } catch (err) {
      console.error('Failed to fetch events:', err)
    } finally {
      setLoadingEvents(false)
    }
  }

  useEffect(() => { fetchGuests(); fetchEvents() }, [])

  const stats = useMemo(() => ({
    total: guests.length,
    paid: guests.filter(g => g.status === 'pending').length,
    unpaid: guests.filter(g => g.status === 'confirmed').length,
    cancelled: guests.filter(g => g.status === 'cancelled').length,
  }), [guests])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return guests.filter(g =>
      g.name?.toLowerCase().includes(q) ||
      g.phone?.toLowerCase().includes(q) ||
      g.address?.toLowerCase().includes(q) ||
      events.find(e => e.id === g.event_id)?.name?.toLowerCase().includes(q)
    )
  }, [guests, search, events])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  useEffect(() => { setCurrentPage(1) }, [search])

  const openModal = () => { setEditingGuest(null); setForm(defaultForm); fetchEvents(); setShowModal(true) }
  const openEditModal = (guest) => {
    setEditingGuest(guest)
    setForm({ event_id: guest.event_id, name: guest.name, phone: guest.phone, address: guest.address ?? '', currency: guest.currency, amount: guest.amount, status: guest.status })
    fetchEvents(); setShowModal(true)
  }
  const closeModal = () => { setShowModal(false); setForm(defaultForm); setEditingGuest(null) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    if (!form.event_id || !form.name || !form.phone) {
      Swal.fire({ icon: 'warning', title: 'Missing Fields', text: 'Please select an Event and fill in Name and Phone.', confirmButtonColor: '#6366f1' })
      return
    }
    try {
      setSubmitting(true)
      const payload = { ...form, event_id: Number(form.event_id), amount: Number(form.amount) }
      if (editingGuest) await updateGuest(editingGuest.id, payload)
      else await createGuest(payload)
      closeModal(); await fetchGuests()
      Swal.fire({ icon: 'success', title: editingGuest ? 'Updated!' : 'Added!', text: `${form.name} has been ${editingGuest ? 'updated' : 'added'}.`, confirmButtonColor: '#6366f1', timer: 2000, showConfirmButton: false })
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.message || 'Something went wrong.', confirmButtonColor: '#ef4444' })
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (guest) => {
    const result = await Swal.fire({
      title: `លុប "${guest.name}"?`, text: 'This action cannot be undone.', icon: 'warning',
      showCancelButton: true, confirmButtonText: 'Yes, delete', cancelButtonText: 'Cancel', reverseButtons: true, buttonsStyling: false,
      customClass: {
        confirmButton: 'bg-red-500 text-white text-sm font-semibold px-5 py-2.5 rounded-lg mx-1',
        cancelButton: 'bg-gray-100 text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-lg mx-1',
      },
    })
    if (!result.isConfirmed) return
    try {
      await deleteGuest(guest.id); await fetchGuests()
      Swal.fire({ icon: 'success', title: 'Deleted!', text: `${guest.name} removed.`, confirmButtonColor: '#6366f1', timer: 2000, showConfirmButton: false })
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.message || 'Could not delete.', confirmButtonColor: '#ef4444' })
    }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
      <p className="text-sm text-gray-400">Loading guests...</p>
    </div>
  )

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm m-4">Error: {error}</div>
  )

  return (
    <div className="w-full space-y-4 p-2 sm:p-4">

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: <FiUsers className="w-5 h-5 text-indigo-500" />, bg: 'bg-indigo-50', value: stats.total, label: 'អ្នកចូលរួម' },
          { icon: <FiCheckCircle className="w-5 h-5 text-emerald-500" />, bg: 'bg-emerald-50', value: stats.paid, label: 'សងរួចហើយ' },
          { icon: <FiClock className="w-5 h-5 text-rose-500" />, bg: 'bg-rose-50', value: stats.unpaid, label: 'មិនទាន់សងទេ' },
          { icon: <FiXCircle className="w-5 h-5 text-gray-400" />, bg: 'bg-gray-50', value: stats.cancelled, label: 'បានបោះបង់' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3.5 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>{s.icon}</div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-gray-800">{s.value}</p>
              <p className="text-xs text-gray-400 truncate">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main Table Card ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">បញ្ជីភ្ញៀវ</h2>
              <p className="text-xs text-gray-400 mt-0.5">{filtered.length} នាក់ / {guests.length} នាក់សរុប</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 sm:flex-none">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="ស្វែងរក..."
                  className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full sm:w-48 bg-gray-50"
                />
              </div>
              <button
                onClick={openModal}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition-colors shadow-sm whitespace-nowrap"
              >
                <FiPlus className="w-4 h-4" />
                <span className="hidden xs:inline">បន្ថែម</span>
                <span className="xs:hidden">+</span>
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <FiUsers className="w-10 h-10 mb-3 text-gray-200" />
            <p className="text-sm">មិនមានភ្ញៀវ</p>
          </div>
        ) : (
          <>
            {/* Desktop Table — hidden on mobile */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 text-left font-semibold">#</th>
                    <th className="px-5 py-3 text-left font-semibold">ព្រឹត្តិការណ៍</th>
                    <th className="px-5 py-3 text-left font-semibold">ឈ្មោះ</th>
                    <th className="px-5 py-3 text-left font-semibold">លេខទូរស័ព្ទ</th>
                    <th className="px-5 py-3 text-left font-semibold">អាសយដ្ឋាន</th>
                    <th className="px-5 py-3 text-left font-semibold">ចំនួន</th>
                    <th className="px-5 py-3 text-left font-semibold">ស្ថានភាព</th>
                    <th className="px-5 py-3 text-left font-semibold">កាលបរិច្ឆេទ</th>
                    <th className="px-5 py-3 text-center font-semibold">សកម្មភាព</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {paginated.map((guest, index) => (
                    <tr key={guest.id ?? index} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="px-5 py-3.5 text-gray-400 text-xs font-mono">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                      <td className="px-5 py-3.5">
                        <span className="bg-indigo-50 text-indigo-600 text-xs font-medium px-2 py-0.5 rounded-lg">
                          {events.find(e => e.id === guest.event_id)?.name ?? `#${guest.event_id}`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800 capitalize">{guest.name}</td>
                      <td className="px-5 py-3.5 text-gray-500 font-mono text-xs">{guest.phone}</td>
                      <td className="px-5 py-3.5 text-gray-500">{guest.address || '—'}</td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800">
                        {Number(guest.amount).toLocaleString()}
                        <span className="text-xs text-gray-400 font-normal ml-1">{guest.currency}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${statusStyles[guest.status] ?? 'bg-gray-100 text-gray-500'}`}>
                          {statusLabels[guest.status] ?? guest.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {new Date(guest.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEditModal(guest)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(guest)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Cards — shown below md */}
            <div className="md:hidden divide-y divide-gray-100">
              {paginated.map((guest, index) => (
                <div key={guest.id ?? index} className="px-4 py-4 space-y-3">
                  {/* Row top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-indigo-600 font-bold text-sm">{guest.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 capitalize truncate">{guest.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{guest.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => openEditModal(guest)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(guest)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Row meta */}
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-indigo-50 text-indigo-600 text-xs font-medium px-2 py-0.5 rounded-lg">
                      {events.find(e => e.id === guest.event_id)?.name ?? `#${guest.event_id}`}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ${statusStyles[guest.status] ?? 'bg-gray-100 text-gray-500'}`}>
                      {statusLabels[guest.status] ?? guest.status}
                    </span>
                  </div>

                  {/* Row details */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-gray-50 rounded-xl px-3 py-2">
                      <p className="text-gray-400 mb-0.5">ចំនួនទឹកប្រាក់</p>
                      <p className="font-bold text-gray-800">{Number(guest.amount).toLocaleString()} <span className="font-normal text-gray-400">{guest.currency}</span></p>
                    </div>
                    <div className="bg-gray-50 rounded-xl px-3 py-2">
                      <p className="text-gray-400 mb-0.5">អាសយដ្ឋាន</p>
                      <p className="font-medium text-gray-700 truncate">{guest.address || '—'}</p>
                    </div>
                  </div>

                  {/* Date */}
                  <p className="text-xs text-gray-400">
                    {new Date(guest.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 order-2 sm:order-1">
              បង្ហាញ {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} នៃ {filtered.length} នាក់
            </p>
            <div className="flex items-center gap-1 order-1 sm:order-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                    page === currentPage ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 flex-shrink-0">
              <div>
                <h3 className="text-base font-bold text-gray-900">{editingGuest ? 'កែប្រែភ្ញៀវ' : 'បន្ថែមភ្ញៀវថ្មី'}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{editingGuest ? 'Update the guest details' : 'Fill in the guest details'}</p>
              </div>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none">
                &times;
              </button>
            </div>

            <div className="px-5 sm:px-6 py-5 grid grid-cols-2 gap-4 overflow-y-auto">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ព្រឹត្តិការណ៍ <span className="text-red-400">*</span></label>
                {loadingEvents ? (
                  <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50">
                    <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-gray-400">Loading...</span>
                  </div>
                ) : (
                  <select name="event_id" value={form.event_id} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
                    <option value="">— ជ្រើសរើសព្រឹត្តិការណ៍ —</option>
                    {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                )}
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ឈ្មោះ <span className="text-red-400">*</span></label>
                <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="ឈ្មោះភ្ញៀវ"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">លេខទូរស័ព្ទ <span className="text-red-400">*</span></label>
                <input type="text" name="phone" value={form.phone} onChange={handleChange} placeholder="0975422797"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">អាសយដ្ឋាន</label>
                <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="ភ្នំពេញ"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ចំនួនទឹកប្រាក់</label>
                <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="10000"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">រូបិយប័ណ្ណ</label>
                <select name="currency" value={form.currency} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
                  <option value="KHR">KHR</option>
                  <option value="USD">USD</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ស្ថានភាព</label>
                <select name="status" value={form.status} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
                  <option value="pending">សងរួចហើយ</option>
                  <option value="confirmed">មិនទាន់សងទេ</option>
                  <option value="cancelled">បានបោះបង់</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-5 sm:px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
              <button onClick={closeModal}
                className="px-4 py-2.5 text-sm text-gray-600 hover:text-gray-800 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors font-medium">
                បោះបង់
              </button>
              <button onClick={handleSubmit} disabled={submitting || loadingEvents}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm">
                {submitting ? (
                  <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>រក្សាទុក...</>
                ) : (
                  <>{editingGuest ? 'កែប្រែ' : 'បន្ថែម'}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GuestsCard