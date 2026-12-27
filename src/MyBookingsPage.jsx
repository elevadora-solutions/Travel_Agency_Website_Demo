import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarDays, Search, SlidersHorizontal } from 'lucide-react'
import { getMockBookings } from './bookingStore.js'
import { PortalSidebar } from './CustomerDashboard.jsx'

const filters = [
  ['all', 'All bookings'], ['upcoming', 'Upcoming'], ['pending', 'Pending'],
  ['completed', 'Completed'], ['cancelled', 'Cancelled'], ['attention', 'Needs attention'],
]
const departureTime = booking => booking.tour?.departure ? new Date(`${booking.tour.departure}T12:00:00`).getTime() : 0
const typeOf = booking => {
  if (booking.status === 'pending') return 'pending'
  if (booking.status === 'cancelled') return 'cancelled'
  if (booking.status === 'failed') return 'attention'
  if (booking.status === 'completed') return 'completed'
  if (booking.status === 'upcoming') return 'upcoming'
  return departureTime(booking) >= new Date(new Date().toDateString()).getTime() ? 'upcoming' : 'completed'
}
const dateLabel = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Date to be confirmed'
const statusLabel = booking => ({ upcoming: 'Confirmed', pending: 'Awaiting confirmation', completed: 'Completed', cancelled: 'Cancelled', attention: 'Needs attention' }[typeOf(booking)])

export default function MyBookingsPage() {
  const [bookings] = useState(() => getMockBookings())
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('departure-soon')
  const customer = bookings[0]?.customer
  const firstName = customer?.name?.trim().split(/\s+/)[0]
  const counts = useMemo(() => Object.fromEntries([['all', bookings.length], ...filters.slice(1).map(([key]) => [key, bookings.filter(booking => typeOf(booking) === key).length])]), [bookings])
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const matching = bookings.filter(booking => {
      const status = typeOf(booking)
      const text = `${booking.reference} ${booking.tour?.title || ''} ${booking.tour?.destination || ''} ${booking.customer?.name || ''}`.toLowerCase()
      return (filter === 'all' || status === filter) && (!needle || text.includes(needle))
    })
    return matching.sort((a, b) => {
      if (sort === 'departure-late') return departureTime(b) - departureTime(a)
      if (sort === 'recent') return new Date(b.createdAt) - new Date(a.createdAt)
      if (sort === 'title') return (a.tour?.title || '').localeCompare(b.tour?.title || '')
      return departureTime(a) - departureTime(b)
    })
  }, [bookings, filter, query, sort])
  const filteredEmpty = bookings.length > 0 && visible.length === 0

  return <div className="portal-shell"><PortalSidebar active="bookings"/><main className="portal-main my-bookings-main"><header className="portal-topbar"><span className="eyebrow">YOUR PERSONAL TRAVEL DESK</span><div className="portal-topbar-right"><span className="portal-member-dot">{firstName?.[0]?.toUpperCase() || 'A'}</span><span>{firstName || 'Traveller'}</span></div></header>
    <section className="bookings-intro"><div><span className="eyebrow">THE JOURNEYS YOU’VE SET IN MOTION</span><h1>Your <em>bookings.</em></h1><p>Every departure, detail and update, gathered in one considered place.</p></div><Link to="/journeys" className="bookings-plan-link">FIND ANOTHER JOURNEY <ArrowUpRight size={14}/></Link></section>
    <div className="booking-filter-bar"><div className="booking-tabs" role="tablist" aria-label="Filter bookings">{filters.map(([key, label]) => <button type="button" role="tab" aria-selected={filter === key} className={filter === key ? 'selected' : ''} key={key} onClick={() => setFilter(key)}>{label}<span>{counts[key]}</span></button>)}</div><div className="booking-controls"><label className="booking-search"><Search size={15}/><input aria-label="Search bookings" placeholder="Search journeys or reference" value={query} onChange={event => setQuery(event.target.value)}/>{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label><label className="booking-sort"><SlidersHorizontal size={14}/><span className="sr-only">Sort bookings</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="departure-soon">Departure: soonest</option><option value="departure-late">Departure: latest</option><option value="recent">Recently added</option><option value="title">Journey: A to Z</option></select></label></div></div>
    <div className="bookings-results-note"><span>{visible.length} {visible.length === 1 ? 'journey' : 'journeys'} {filter !== 'all' ? `· ${filters.find(([key]) => key === filter)?.[1]}` : 'in your bookings'}</span><span>BOOKING DETAILS UPDATE WITH YOUR MOCK RECORDS</span></div>
    {visible.length ? <section className="booking-list" aria-live="polite">{visible.map((booking, index) => <article className="booking-list-item" key={booking.reference}><Link className="booking-list-photo" to={`/my-booking/${booking.reference}`} aria-label={`View ${booking.tour.title} booking details`}><img src={booking.tour.image} alt={booking.tour.title}/><span>0{index + 1}</span></Link><div className="booking-list-copy"><span className="eyebrow">{booking.tour.destination} · {booking.tour.days}</span><h2><Link to={`/my-booking/${booking.reference}`}>{booking.tour.title}</Link></h2><div className="booking-list-facts"><span><CalendarDays size={14}/>{dateLabel(booking.tour.departure)}</span><span>{booking.tour.travelers} {booking.tour.travelers === 1 ? 'traveller' : 'travellers'}</span></div></div><div className="booking-list-reference"><span>REFERENCE</span><b>{booking.reference}</b></div><div className={`booking-list-status status-${typeOf(booking)}`}><i/>{statusLabel(booking)}</div><Link className="booking-view-link" to={`/my-booking/${booking.reference}`}>VIEW DETAILS <ArrowRight size={14}/></Link></article>)}</section> : <section className={`bookings-empty ${filteredEmpty ? 'filtered-empty' : ''}`}><span className="bookings-empty-mark">{filteredEmpty ? '⌕' : '✳'}</span><div><span className="eyebrow">{filteredEmpty ? 'NO MATCHES THIS TIME' : filter === 'all' ? 'A JOURNEY STARTS SOMEWHERE' : `NO ${filter.toUpperCase()} BOOKINGS`}</span><h2>{filteredEmpty ? <>Nothing came up for <em>that search.</em></> : filter === 'all' ? <>Your bookings will find their <em>place here.</em></> : <>Nothing in this <em>collection yet.</em></>}</h2><p>{filteredEmpty ? 'Try a different destination, journey title or reference number.' : filter === 'all' ? 'Once you submit a journey request, its dates, travellers and status will be easy to find here.' : 'Choose another filter to see your other journeys, or discover somewhere new.'}</p>{filteredEmpty ? <button className="bookings-empty-action" onClick={() => { setQuery(''); setFilter('all') }}>CLEAR SEARCH & FILTERS <ArrowRight size={14}/></button> : <Link to="/journeys" className="bookings-empty-action">EXPLORE CURATED JOURNEYS <ArrowUpRight size={14}/></Link>}</div></section>}
    <footer className="portal-footer bookings-footer"><span>ATELIER VOYAGE · INDEPENDENT JOURNEYS, MADE WITH CARE.</span><Link to="/contact">NEED A HAND? TALK TO US <ArrowRight size={13}/></Link></footer>
  </main></div>
}
