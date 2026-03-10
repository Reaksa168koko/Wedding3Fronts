import React, { useEffect, useState, useMemo } from 'react'
import { getGuests } from '../../../Api/Guest'
import { getEvents } from '../../../Api/Events'
import {
  FiCalendar, FiUsers, FiTrendingUp, FiCheckCircle,
  FiClock, FiMapPin, FiArrowUpRight, FiActivity,
} from 'react-icons/fi'
import { LuHeart } from 'react-icons/lu'

// ── Helpers ────────────────────────────────────────────────────────────────
const formatKHR = (n) => '៛' + new Intl.NumberFormat('en-US').format(Math.round(n))
const formatUSD = (n) => '$' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(n)
const formatDate = (str) => new Date(str).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

const statusStyles = {
  pending:   'bg-emerald-100 text-emerald-700',
  confirmed: 'bg-rose-100 text-rose-700',
  cancelled: 'bg-gray-100 text-gray-500',
}
const statusLabels = {
  pending:   'សងរួចហើយ',
  confirmed: 'មិនទាន់សងទេ',
  cancelled: 'បានបោះបង់',
}

const gradients = [
  'from-violet-500 to-purple-600',
  'from-rose-400 to-pink-600',
  'from-amber-400 to-orange-500',
  'from-teal-400 to-cyan-600',
  'from-blue-500 to-indigo-600',
  'from-fuchsia-500 to-pink-600',
]

// ── Animated Counter ────────────────────────────────────────────────────────
const Counter = ({ value }) => {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const end = Number(value) || 0
    if (end === 0) return
    const duration = 800
    const step = Math.ceil(end / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setDisplay(end); clearInterval(timer) }
      else setDisplay(start)
    }, 16)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display.toLocaleString()}</span>
}

// ── Mini Bar Chart ──────────────────────────────────────────────────────────
const MiniBar = ({ data, color = '#6366f1' }) => {
  const max = Math.max(...data, 1)
  return (
    <div className="flex items-end gap-1 h-10">
      {data.map((v, i) => (
        <div
          key={i}
          style={{ height: `${Math.max(4, (v / max) * 100)}%`, backgroundColor: color, opacity: i === data.length - 1 ? 1 : 0.3 + (i / data.length) * 0.5 }}
          className="flex-1 rounded-sm transition-all duration-500"
        />
      ))}
    </div>
  )
}

// ── Main Dashboard ──────────────────────────────────────────────────────────
const DashboardCard = () => {
  const [guests, setGuests]   = useState([])
  const [events, setEvents]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [gData, eData] = await Promise.all([getGuests(), getEvents()])
        setGuests(gData.guest ?? [])
        setEvents(eData.events ?? [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Computed Stats ─────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const totalGuests    = guests.length
    const totalEvents    = events.length
    const paid           = guests.filter(g => g.status === 'pending').length
    const unpaid         = guests.filter(g => g.status === 'confirmed').length
    const cancelled      = guests.filter(g => g.status === 'cancelled').length
    const revenueKHR     = guests.filter(g => g.currency === 'KHR').reduce((s, g) => s + parseFloat(g.amount || 0), 0)
    const revenueUSD     = guests.filter(g => g.currency === 'USD').reduce((s, g) => s + parseFloat(g.amount || 0), 0)
    const payRate        = totalGuests > 0 ? Math.round((paid / totalGuests) * 100) : 0

    // guests per event (for chart)
    const guestPerEvent = events.map(e => (e.guests ?? guests.filter(g => g.event_id === e.id)).length)

    return { totalGuests, totalEvents, paid, unpaid, cancelled, revenueKHR, revenueUSD, payRate, guestPerEvent }
  }, [guests, events])

  // recent 5 guests
  const recentGuests = useMemo(() => [...guests].reverse().slice(0, 5), [guests])

  // upcoming events (sorted by date)
  const upcomingEvents = useMemo(() =>
    [...events].sort((a, b) => new Date(a.event_date) - new Date(b.event_date)).slice(0, 4),
    [events]
  )

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <div className="relative w-12 h-12">
        <div className="w-12 h-12 border-4 border-indigo-100 rounded-full" />
        <div className="absolute inset-0 w-12 h-12 border-4 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
      </div>
      <p className="text-sm text-gray-400 font-medium">កំពុងផ្ទុក...</p>
    </div>
  )

  return (
    <div className="w-full space-y-6 p-2 sm:p-4 lg:p-6">

      {/* ── Welcome Banner ── */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 rounded-3xl p-6 sm:p-8 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -bottom-6 -right-2 w-24 h-24 bg-white/5 rounded-full" />
        <div className="absolute top-4 right-20 w-10 h-10 bg-white/10 rounded-full" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LuHeart className="w-4 h-4 text-pink-300" />
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Event Manager</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">សូមស្វាគមន៍! 👋</h1>
            <p className="text-indigo-200 text-sm mt-1">គ្រប់គ្រងព្រឹត្តិការណ៍ និងភ្ញៀវរបស់អ្នក</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 text-center">
              <p className="text-white font-bold text-xl"><Counter value={stats.totalEvents} /></p>
              <p className="text-indigo-200 text-xs mt-0.5">ព្រឹត្តិការណ៍</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 text-center">
              <p className="text-white font-bold text-xl"><Counter value={stats.totalGuests} /></p>
              <p className="text-indigo-200 text-xs mt-0.5">ភ្ញៀវ</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'ភ្ញៀវសរុប',
            value: stats.totalGuests,
            sub: `${stats.totalEvents} ព្រឹត្តិការណ៍`,
            icon: <FiUsers className="w-5 h-5 text-indigo-500" />,
            bg: 'bg-indigo-50',
            bar: stats.guestPerEvent.length ? stats.guestPerEvent : [0],
            barColor: '#6366f1',
          },
          {
            label: 'សងរួចហើយ',
            value: stats.paid,
            sub: `${stats.payRate}% បានបង់`,
            icon: <FiCheckCircle className="w-5 h-5 text-emerald-500" />,
            bg: 'bg-emerald-50',
            bar: [1, 2, 3, 2, stats.paid || 1],
            barColor: '#10b981',
          },
          {
            label: 'មិនទាន់សងទេ',
            value: stats.unpaid,
            sub: `${stats.cancelled} បានបោះបង់`,
            icon: <FiClock className="w-5 h-5 text-rose-500" />,
            bg: 'bg-rose-50',
            bar: [1, 2, 1, 3, stats.unpaid || 1],
            barColor: '#f43f5e',
          },
          {
            label: 'ប្រាក់ចំណូល KHR',
            value: null,
            display: formatKHR(stats.revenueKHR),
            sub: stats.revenueUSD > 0 ? formatUSD(stats.revenueUSD) + ' USD' : 'USD: $0',
            icon: <FiTrendingUp className="w-5 h-5 text-amber-500" />,
            bg: 'bg-amber-50',
            bar: [2, 3, 2, 4, stats.revenueKHR > 0 ? 5 : 1],
            barColor: '#f59e0b',
          },
        ].map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>{card.icon}</div>
              <FiArrowUpRight className="w-4 h-4 text-gray-300" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {card.display ?? <Counter value={card.value} />}
              </p>
              <p className="text-xs font-semibold text-gray-500 mt-0.5">{card.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
            </div>
            <MiniBar data={card.bar} color={card.barColor} />
          </div>
        ))}
      </div>

      {/* ── Bottom Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Events List — takes 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm">ព្រឹត្តិការណ៍ទាំងអស់</h3>
              <p className="text-xs text-gray-400 mt-0.5">{events.length} ព្រឹត្តិការណ៍</p>
            </div>
            <FiCalendar className="w-4 h-4 text-gray-400" />
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <FiCalendar className="w-8 h-8 mb-2 text-gray-200" />
              <p className="text-sm">មិនមានព្រឹត្តិការណ៍</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {upcomingEvents.map((event, i) => {
                const gCount = (event.guests ?? guests.filter(g => g.event_id === event.id)).length
                const grad = gradients[event.id % gradients.length]
                return (
                  <div key={event.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/60 transition-colors group">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                      <span className="text-white font-bold text-sm">{event.name?.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{event.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <FiCalendar className="w-3 h-3" />{formatDate(event.event_date)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <FiMapPin className="w-3 h-3" />{event.location}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 justify-end">
                        <FiUsers className="w-3 h-3 text-gray-400" />
                        <span className="text-sm font-bold text-gray-700">{gCount}</span>
                      </div>
                      <p className="text-xs text-gray-400">ភ្ញៀវ</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent Guests — 1 col */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm">ភ្ញៀវចុងក្រោយ</h3>
              <p className="text-xs text-gray-400 mt-0.5">{guests.length} នាក់សរុប</p>
            </div>
            <FiActivity className="w-4 h-4 text-gray-400" />
          </div>

          {recentGuests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <FiUsers className="w-8 h-8 mb-2 text-gray-200" />
              <p className="text-sm">មិនមានភ្ញៀវ</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentGuests.map((guest, i) => (
                <div key={guest.id ?? i} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50/60 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-xs">{guest.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-xs capitalize truncate">{guest.name}</p>
                    <p className="text-xs text-gray-400 font-mono truncate">{guest.phone}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${statusStyles[guest.status] ?? 'bg-gray-100 text-gray-500'}`}>
                      {statusLabels[guest.status] ?? guest.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Payment Rate Bar */}
          <div className="px-4 py-4 border-t border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-600">អត្រាបង់ប្រាក់</p>
              <p className="text-xs font-bold text-indigo-600">{stats.payRate}%</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-indigo-500 to-violet-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${stats.payRate}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-emerald-600 font-medium">{stats.paid} បានបង់</span>
              <span className="text-xs text-rose-500 font-medium">{stats.unpaid} មិនទាន់</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardCard