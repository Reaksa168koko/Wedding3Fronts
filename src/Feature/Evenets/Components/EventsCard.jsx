// EventsCard.jsx
import React, { useEffect, useState } from 'react'
import { getEvents, createEvent, updateEvent, deleteEvent } from '../../../Api/Events'
import { FiPlus, FiMapPin, FiCalendar, FiX, FiTag, FiFileText, FiTrash2, FiEdit2 } from 'react-icons/fi'
import { LuHeart } from 'react-icons/lu'
import Swal from 'sweetalert2'

// ── Helpers ────────────────────────────────────────────────────────────────
const formatDate = (str) => {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

const formatCurrency = (amount, currency = 'USD') => {
  const num = parseFloat(amount || 0)
  if (currency === 'KHR') {
    return '៛' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num)
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(num)
}

// ✅ Use event.guests instead of event.transactions
const totalRevenueByCurrency = (guests = []) => {
  return guests.reduce(
    (acc, g) => {
      const cur = g.currency === 'KHR' ? 'KHR' : 'USD'
      acc[cur] = (acc[cur] || 0) + parseFloat(g.amount || 0)
      return acc
    },
    { USD: 0, KHR: 0 }
  )
}

// ── Add Event Modal ────────────────────────────────────────────────────────
const AddEventModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({ name: '', event_date: '', location: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    if (!form.name || !form.event_date || !form.location) {
      setError('Name, date, and location are required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await createEvent(form)
      setSuccess(true)
      setTimeout(() => {
        onCreated()
        onClose()
        Swal.fire({
          title: 'Event Created!',
          icon: 'success',
          draggable: true,
          buttonsStyling: false,
          customClass: {
            confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors',
          },
        })
      }, 800)
    } catch {
      setError('Failed to create event. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">New Event</h2>
            <p className="text-sm text-gray-400 mt-0.5">Fill in the event details below</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Event Name <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Annual Conference"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Event Date <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" name="event_date" value={form.event_date} onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Phnom Penh, Cambodia"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <FiFileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Brief description..." rows={3}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || success}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-sm ${success ? 'bg-green-500' : 'bg-blue-600 hover:bg-blue-700 disabled:opacity-60'}`}
          >
            {loading ? (<><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Creating...</>) : success ? '✓ Created!' : (<><FiPlus className="w-4 h-4" />Create Event</>)}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Edit Event Modal ───────────────────────────────────────────────────────
const EditEventModal = ({ event, onClose, onUpdated }) => {
  const [form, setForm] = useState({
    name: event.name || '',
    event_date: event.event_date || '',
    location: event.location || '',
    description: event.description || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    if (!form.name || !form.event_date || !form.location) {
      setError('Name, date, and location are required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await updateEvent(event.id, form)
      setSuccess(true)
      setTimeout(() => {
        onUpdated()
        onClose()
        Swal.fire({
          title: 'Event Updated!',
          icon: 'success',
          draggable: true,
          buttonsStyling: false,
          customClass: {
            confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors',
          },
        })
      }, 800)
    } catch {
      setError('Failed to update event. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Edit Event</h2>
            <p className="text-sm text-gray-400 mt-0.5">Update the event details below</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Event Name <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" name="name" value={form.name} onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Event Date <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" name="event_date" value={form.event_date} onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location <span className="text-red-500">*</span></label>
            <div className="relative">
              <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" name="location" value={form.location} onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <FiFileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea name="description" value={form.description} onChange={handleChange} rows={3}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || success}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-sm ${success ? 'bg-green-500' : 'bg-blue-600 hover:bg-blue-700 disabled:opacity-60'}`}
          >
            {loading ? (<><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Saving...</>) : success ? '✓ Saved!' : (<><FiEdit2 className="w-4 h-4" />Save Changes</>)}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Event Card ─────────────────────────────────────────────────────────────
const EventCard = ({ event, onDeleted, onUpdated }) => {
  const [deleting, setDeleting] = useState(false)
  const [showEdit, setShowEdit] = useState(false)

  // ✅ Calculate revenue from event.guests
  const rev = totalRevenueByCurrency(event.guests ?? [])

  const gradients = [
    'from-rose-400 to-pink-500',
    'from-violet-400 to-purple-500',
    'from-amber-400 to-orange-500',
    'from-teal-400 to-cyan-500',
  ]
  const gradient = gradients[event.id % gradients.length]

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        confirmButton: 'bg-red-500 hover:bg-red-600 text-white text-sm font-semibold px-5 py-2.5 rounded-lg mx-1 transition-colors',
        cancelButton: 'bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-lg mx-1 transition-colors',
      },
    })

    if (result.isConfirmed) {
      setDeleting(true)
      try {
        await deleteEvent(event.id)
        onDeleted()
        Swal.fire({
          title: 'Deleted!',
          text: 'Your event has been deleted.',
          icon: 'success',
          buttonsStyling: false,
          customClass: {
            confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors',
          },
        })
      } catch {
        setDeleting(false)
        Swal.fire({
          title: 'Error!',
          text: 'Failed to delete event.',
          icon: 'error',
          buttonsStyling: false,
          customClass: {
            confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors',
          },
        })
      }
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: 'Cancelled',
        text: 'Your event is safe :)',
        icon: 'error',
        buttonsStyling: false,
        customClass: {
          confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors',
        },
      })
    }
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200">

        {/* Card Banner */}
        <div className={`bg-gradient-to-r ${gradient} px-5 py-4 flex items-start justify-between`}>
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <LuHeart className="text-white/80 w-3.5 h-3.5" />
              <span className="text-white/80 text-[11px] font-semibold uppercase tracking-widest">Event</span>
            </div>
            <h3 className="text-white text-lg font-bold leading-tight">{event.name}</h3>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 text-center">
            <p className="text-white/80 text-[10px] font-semibold uppercase tracking-wider">ID</p>
            <p className="text-white font-bold text-sm">#{event.id}</p>
          </div>
        </div>

        {/* Meta Info */}
        <div className="px-5 py-3 flex flex-wrap gap-4 border-b border-gray-100">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <FiMapPin className="w-3.5 h-3.5 text-gray-400" />
            {event.location || '—'}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <FiCalendar className="w-3.5 h-3.5 text-gray-400" />
            {formatDate(event.event_date)}
          </span>
          {event.description && (
            <p className="w-full text-xs text-gray-400 leading-relaxed -mt-1">{event.description}</p>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 divide-x divide-gray-100">
          <div className="flex flex-col items-center py-3">
            <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest">Guests</span>
            <span className="text-xl font-bold text-gray-800 mt-0.5">{(event.guests ?? []).length}</span>
          </div>
          <div className="flex flex-col items-center py-3 bg-slate-50">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Revenue</span>
            <div className="flex flex-col items-center mt-0.5 gap-0.5">
              {rev.USD > 0 && (
                <span className="text-sm font-bold text-slate-700">{formatCurrency(rev.USD, 'USD')}</span>
              )}
              {rev.KHR > 0 && (
                <span className="text-sm font-bold text-amber-600">{formatCurrency(rev.KHR, 'KHR')}</span>
              )}
              {rev.USD === 0 && rev.KHR === 0 && (
                <span className="text-sm font-bold text-slate-400">—</span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-5 py-3 border-t border-gray-100 flex justify-end gap-2">
          <button
            onClick={() => setShowEdit(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-500 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
          >
            <FiEdit2 className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {deleting ? (
              <>
                <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Deleting…
              </>
            ) : (
              <>
                <FiTrash2 className="w-3.5 h-3.5" />
                Delete
              </>
            )}
          </button>
        </div>
      </div>

      {showEdit && (
        <EditEventModal
          event={event}
          onClose={() => setShowEdit(false)}
          onUpdated={onUpdated}
        />
      )}
    </>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────
const EventsCard = () => {
  const [events, setEvents]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [showModal, setShowModal] = useState(false)

  const fetchEvents = async () => {
    try {
      const data = await getEvents()
      setEvents(data.events)
    } catch {
      setError('Failed to load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchEvents() }, [])

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-pink-500 rounded-full animate-spin" />
        <p className="mt-3 text-sm">Loading events…</p>
      </div>
    )

  if (error)
    return (
      <div className="flex items-center justify-center py-24 text-red-400 text-sm font-medium gap-2">
        ⚠ {error}
      </div>
    )

  return (
    <div className="w-full h-full p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Events</h1>
          <p className="text-sm text-gray-400 mt-1">{events.length} event{events.length !== 1 ? 's' : ''} planned</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 py-2.5 px-5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold text-sm shadow-sm transition-colors"
        >
          <FiPlus className="w-4 h-4" />
          Add new
        </button>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <LuHeart className="w-10 h-10 mb-3 text-gray-200" />
          <p className="text-sm">No events yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onDeleted={fetchEvents} onUpdated={fetchEvents} />
          ))}
        </div>
      )}

      {showModal && (
        <AddEventModal
          onClose={() => setShowModal(false)}
          onCreated={fetchEvents}
        />
      )}
    </div>
  )
}

export default EventsCard