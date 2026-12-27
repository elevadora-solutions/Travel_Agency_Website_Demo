import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Download, MapPin, Users, X } from 'lucide-react'
import { tourPackages } from './data.js'
import { getMockBooking, requestMockCancellation } from './bookingStore.js'
import { PortalSidebar } from './CustomerDashboard.jsx'

const prettyDate = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'To be confirmed'
const money = value => `$${Number(value || 0).toLocaleString()}`
const paymentLabel = status => ({ not_started: 'No payment taken', pending: 'Payment pending', paid: 'Paid', failed: 'Payment failed' }[status] || 'Payment status unavailable')
const bookingLabel = status => ({ pending: 'Awaiting confirmation', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', failed: 'Needs attention' }[status] || 'Status unavailable')

export default function BookingDetailsPage() {
  const { reference } = useParams()
  const [booking, setBooking] = useState(() => getMockBooking(reference))
  const [showCancel, setShowCancel] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => { setBooking(getMockBooking(reference)); setShowCancel(false); setActionError(''); setNotice('') }, [reference])

  if (!booking) return <div className="portal-shell"><PortalSidebar active="bookings"/><main className="portal-main booking-detail-main"><header className="portal-topbar"><span className="eyebrow">YOUR PERSONAL TRAVEL DESK</span></header><section className="booking-detail-missing"><span className="eyebrow">BOOKING RECORD NOT FOUND</span><h1>This journey isn’t<br/><em>in this session.</em></h1><p>The reference may have been created in another browser session or the local booking record is no longer available.</p><Link to="/account/bookings" className="booking-details-back"><ArrowLeft size={14}/> BACK TO MY BOOKINGS</Link></section></main></div>

  const tour = tourPackages.find(item => item.slug === booking.tour.slug)
  const eligibleDate = booking.tour.departure && new Date(`${booking.tour.departure}T12:00:00`) >= new Date(new Date().toDateString())
  const cancellationAllowed = ['pending', 'confirmed'].includes(booking.status) && Boolean(eligibleDate) && booking.cancellationRequest?.status !== 'requested'
  const statusType = booking.status === 'failed' ? 'attention' : booking.status
  const paymentHistory = Array.isArray(booking.paymentHistory) ? booking.paymentHistory : []
  const requestCancellation = () => {
    try {
      const updated = requestMockCancellation(reference)
      setBooking(updated); setShowCancel(false); setActionError('')
      setNotice('Cancellation request recorded. Your booking remains active until the travel team reviews it.')
    } catch (error) { setActionError(error.message) }
  }
  const downloadBooking = () => {
    const rows = [
      'ATELIER VOYAGE · BOOKING INFORMATION', '', `Reference: ${booking.reference}`, `Status: ${bookingLabel(booking.status)}`,
      `Tour: ${booking.tour.title}`, `Destination: ${booking.tour.destination}`, `Departure: ${prettyDate(booking.tour.departure)}`,
      `Duration: ${booking.tour.days}`, `Travellers: ${booking.tour.travelers}`, `Customer: ${booking.customer.name}`,
      `Email: ${booking.customer.email}`, `Phone: ${booking.customer.phone || 'Not supplied'}`,
      `Estimated total: ${money(booking.tour.totalPrice)}`, `Payment: ${paymentLabel(booking.paymentStatus)}`,
      '', 'This booking information reflects the current local mock record.',
    ]
    const file = new Blob([rows.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `atelier-booking-${booking.reference}.txt`; document.body.append(anchor); anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <div className="portal-shell"><PortalSidebar active="bookings"/><main className="portal-main booking-detail-main"><header className="portal-topbar"><span className="eyebrow">YOUR PERSONAL TRAVEL DESK</span><Link className="booking-detail-account" to="/account">OVERVIEW <ArrowUpRight size={13}/></Link></header>
    <div className="booking-detail-breadcrumb"><Link to="/account/bookings"><ArrowLeft size={13}/> MY BOOKINGS</Link><span>REFERENCE {booking.reference}</span></div>
    {notice && <p className="booking-detail-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></p>}
    <section className="booking-detail-hero"><div className="booking-detail-photo"><img src={booking.tour.image} alt={booking.tour.title}/><span>YOUR JOURNEY</span></div><div className="booking-detail-title"><span className="eyebrow">{booking.tour.destination} · {booking.tour.days}</span><h1>{booking.tour.title}</h1><div className={`booking-detail-status status-${statusType}`}><i/>{bookingLabel(booking.status)}</div>{booking.cancellationRequest?.status === 'requested' && <p className="cancellation-request-pill">CANCELLATION REQUEST · AWAITING REVIEW</p>}</div><div className="booking-detail-ref"><span>BOOKING REFERENCE</span><b>{booking.reference}</b></div></section>
    <div className="booking-detail-actions"><button type="button" onClick={downloadBooking}><Download size={15}/> DOWNLOAD BOOKING INFO</button>{cancellationAllowed && <button type="button" className="request-cancel-button" onClick={() => { setActionError(''); setShowCancel(true) }}>REQUEST CANCELLATION <ArrowUpRight size={14}/></button>}</div>
    {actionError && <p className="booking-detail-action-error" role="alert">{actionError}</p>}
    <div className="booking-detail-layout"><div className="booking-detail-primary">
      <section className="booking-detail-section"><div className="booking-detail-section-head"><span className="eyebrow">THE DETAILS, ALL IN ONE PLACE</span><h2>Your departure <em>at a glance.</em></h2></div><div className="booking-fact-grid"><div><CalendarDays size={16}/><span>DEPARTURE</span><b>{prettyDate(booking.tour.departure)}</b></div><div><Users size={16}/><span>TRAVELLERS</span><b>{booking.tour.travelers} {booking.tour.travelers === 1 ? 'traveller' : 'travellers'}</b></div><div><MapPin size={16}/><span>DESTINATION</span><b>{booking.tour.destination}</b></div><div><span className="booking-duration-icon">◷</span><span>DURATION</span><b>{booking.tour.days}</b></div></div></section>
      <section className="booking-detail-section customer-detail-section"><div className="booking-detail-section-head"><span className="eyebrow">BOOKED FOR</span><h2>Traveller <em>details.</em></h2></div><div className="customer-detail-grid"><div><span>FULL NAME</span><b>{booking.customer.name}</b></div><div><span>EMAIL</span><a href={`mailto:${booking.customer.email}`}>{booking.customer.email}</a></div><div><span>PHONE</span>{booking.customer.phone ? <a href={`tel:${booking.customer.phone}`}>{booking.customer.phone}</a> : <b>Not supplied</b>}</div></div>{booking.customer.notes && <div className="customer-note"><span>NOTES FOR THE TRAVEL TEAM</span><p>{booking.customer.notes}</p></div>}</section>
      <section className="booking-detail-section"><div className="booking-detail-section-head"><span className="eyebrow">DAY BY DAY</span><h2>A shape for <em>the journey.</em></h2></div>{tour?.dailyItinerary?.length ? <div className="booking-detail-itinerary">{tour.dailyItinerary.map(day => <details key={day.day}><summary><span>DAY {String(day.day).padStart(2, '0')}</span><b>{day.title}</b><i>＋</i></summary><p>{day.detail}</p></details>)}</div> : <p className="booking-detail-unavailable">A detailed itinerary is not attached to this booking record.</p>}</section>
      {tour && <section className="booking-detail-section booking-inclusions"><div><span className="eyebrow">INCLUDED IN THIS JOURNEY</span><ul>{tour.included.map(item => <li key={item}>{item}</li>)}</ul></div><div><span className="eyebrow">NOT INCLUDED</span><ul>{tour.excluded.map(item => <li key={item}>{item}</li>)}</ul></div></section>}
    </div><aside className="booking-detail-aside"><section className="booking-price-card"><span className="eyebrow">PRICE BREAKDOWN</span><div className="booking-price-line"><span>Journey · {booking.tour.travelers} {booking.tour.travelers === 1 ? 'traveller' : 'travellers'}</span><b>{money(booking.tour.pricePerPerson)} × {booking.tour.travelers}</b></div><div className="booking-price-total"><span>ESTIMATED TOTAL</span><b>{money(booking.tour.totalPrice)}</b></div><p>Final charges and any applicable fees are confirmed by the travel team.</p><div className={`booking-payment-state payment-${booking.paymentStatus}`}><span>PAYMENT STATUS</span><b>{paymentLabel(booking.paymentStatus)}</b></div></section>
      <section className="booking-payment-history"><span className="eyebrow">PAYMENT HISTORY</span>{paymentHistory.length ? <ol>{paymentHistory.map((payment, index) => <li key={payment.reference || `${payment.date}-${index}`}><span>{payment.date ? prettyDate(payment.date) : 'Date not supplied'}</span><b>{payment.status || 'Payment update'}</b>{payment.amount != null && <strong>{money(payment.amount)}</strong>}{payment.method && <small>{payment.method}</small>}</li>)}</ol> : <p>No payment transactions are recorded for this booking. Current status: <b>{paymentLabel(booking.paymentStatus)}</b>.</p>}</section>
      <section className="booking-cancellation-rules"><span className="eyebrow">CANCELLATION INFORMATION</span><h3>Before you decide.</h3><p>No specific cancellation terms were supplied with this mock booking. Ask our travel team to confirm deadlines, fees and refund eligibility for your departure.</p>{booking.cancellationRequest?.status === 'requested' ? <div className="cancellation-request-note">Request recorded {new Date(booking.cancellationRequest.requestedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}. Your booking is still {bookingLabel(booking.status).toLowerCase()} while the request awaits review.</div> : cancellationAllowed ? <p className="booking-cancel-available">A cancellation request is available for this booking. It does not cancel the trip or guarantee a refund.</p> : <p className="booking-cancel-unavailable">Cancellation requests are unavailable for this booking’s current status or departure date.</p>}</section>
    </aside></div>
    <footer className="portal-footer booking-detail-footer"><span>ATELIER VOYAGE · INDEPENDENT JOURNEYS, MADE WITH CARE.</span><Link to="/contact">QUESTIONS? TALK TO OUR TEAM <ArrowRight size={13}/></Link></footer>
    {showCancel && <div className="booking-cancel-backdrop" onMouseDown={event => event.target === event.currentTarget && setShowCancel(false)}><section className="booking-cancel-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cancel-heading" aria-describedby="cancel-copy"><button className="booking-cancel-close" onClick={() => setShowCancel(false)} aria-label="Close cancellation dialog"><X size={17}/></button><span className="eyebrow">A REQUEST, NOT A FINAL CANCELLATION</span><h2 id="cancel-heading">Would you like us to<br/><em>review this booking?</em></h2><p id="cancel-copy">We’ll record your cancellation request for <b>{booking.reference}</b>. Your booking will remain active until the travel team reviews the request and confirms the applicable terms.</p><div className="booking-cancel-dialog-actions"><button onClick={() => setShowCancel(false)}>KEEP MY BOOKING</button><button className="confirm-cancel-request" onClick={requestCancellation}>SEND CANCELLATION REQUEST <ArrowRight size={14}/></button></div></section></div>}
  </main></div>
}
