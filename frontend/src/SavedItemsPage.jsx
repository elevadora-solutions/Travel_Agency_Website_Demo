import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Bookmark, Compass, X } from 'lucide-react'
import { destinations, tourPackages } from './data.js'
import { PortalSidebar } from './CustomerDashboard.jsx'
import { toggleWishlistItem, useWishlist } from './wishlistStore.js'

const tabs = [['all', 'Everything'], ['destinations', 'Destinations'], ['tours', 'Journeys']]

export default function SavedItemsPage() {
  const wishlist = useWishlist()
  const [tab, setTab] = useState('all')
  const places = destinations.filter(item => wishlist.destinations.includes(item.slug))
  const journeys = tourPackages.filter(item => wishlist.tours.includes(item.slug))
  const count = places.length + journeys.length
  const remove = (type, item) => toggleWishlistItem(type, item.slug)
  const items = [
    ...(tab !== 'tours' ? places.map(place => ({ type: 'destination', data: place })) : []),
    ...(tab !== 'destinations' ? journeys.map(tour => ({ type: 'tour', data: tour })) : []),
  ]
  return <div className="portal-shell"><PortalSidebar active="saved"/><main className="portal-main saved-page-main"><header className="portal-topbar"><span className="eyebrow">YOUR PERSONAL TRAVEL DESK</span><Link className="saved-overview-link" to="/account">OVERVIEW <ArrowUpRight size={13}/></Link></header><section className="saved-page-intro"><div><span className="eyebrow">A COLLECTION OF MAYBES</span><h1>Kept <em>close.</em></h1><p>Destinations and journeys you’d like to come back to.</p></div><span className="saved-total"><b>{count.toString().padStart(2, '0')}</b><small>SAVED<br/>IDEAS</small></span></section>
    <div className="saved-page-controls"><div className="saved-page-tabs" role="tablist" aria-label="Filter saved items">{tabs.map(([key, label]) => { const amount = key === 'all' ? count : key === 'destinations' ? places.length : journeys.length; return <button type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)} key={key}>{label}<span>{amount}</span></button> })}</div><Link to={tab === 'tours' ? '/journeys' : '/destinations'} className="saved-discover-link">DISCOVER MORE <ArrowUpRight size={14}/></Link></div>
    {items.length ? <section className="saved-item-grid" aria-live="polite">{items.map(({ type, data }, index) => { const isTour = type === 'tour'; const href = isTour ? `/journeys/${data.slug}` : `/destinations/${data.slug}`; const place = isTour ? destinations.find(item => item.slug === data.destinationSlug) : data; return <article className={`saved-item saved-${type} saved-item-${index % 3}`} key={`${type}-${data.slug}`}><Link to={href} className="saved-item-photo"><img src={data.image} alt={data.title || data.name}/><span>{isTour ? data.days : place?.continent}</span><i>0{String(index + 1).padStart(2, '0')}</i></Link><div className="saved-item-copy"><span className="eyebrow">{isTour ? `${data.type} · ${place?.country || data.destination}` : `${data.country} · ${data.category}`}</span><h2><Link to={href}>{data.title || data.name}</Link></h2><p>{isTour ? data.summary : data.note}</p><div className="saved-item-bottom">{isTour ? <span className="saved-item-price">FROM <b>${data.price.toLocaleString()}</b> / PERSON</span> : <span className="saved-item-location">{data.region}</span>}<Link to={href} className="saved-detail-link">VIEW {isTour ? 'JOURNEY' : 'PLACE'} <ArrowRight size={13}/></Link></div></div><button type="button" className="saved-remove" onClick={() => remove(isTour ? 'tours' : 'destinations', data)} aria-label={`Remove ${isTour ? data.title : data.name} from saved items`} title="Remove from saved items"><X size={16}/></button></article> })}</section> : <section className="saved-page-empty"><div className="saved-empty-mark"><Bookmark size={23}/></div><span className="eyebrow">{count === 0 ? 'YOUR COLLECTION IS OPEN' : 'NOTHING IN THIS COLLECTION YET'}</span><h2>{count === 0 ? <>A place for ideas<br/>you want to <em>keep.</em></> : <>No {tab === 'tours' ? 'journeys' : 'destinations'} saved <em>just yet.</em></>}</h2><p>{count === 0 ? 'Save a place from destination browsing or keep a journey close from the tours page. They’ll gather here for whenever you’re ready.' : 'Explore the collection and save a few possibilities for later.'}</p><div className="saved-empty-actions"><Link to="/destinations"><Compass size={14}/> BROWSE DESTINATIONS <ArrowUpRight size={14}/></Link><Link to="/journeys">EXPLORE JOURNEYS <ArrowUpRight size={14}/></Link></div></section>}
    <footer className="portal-footer saved-page-footer"><span>ATELIER VOYAGE · INDEPENDENT JOURNEYS, MADE WITH CARE.</span><Link to="/plan">READY TO SHAPE AN IDEA? <ArrowRight size={13}/></Link></footer>
  </main></div>
}
