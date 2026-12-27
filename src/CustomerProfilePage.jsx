import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Camera, Eye, EyeOff, LockKeyhole, PencilLine, X } from 'lucide-react'
import { getMockBookings } from './bookingStore.js'
import { PortalSidebar } from './CustomerDashboard.jsx'

const profileKey = 'atelier-customer-profile'
const settingsKey = 'atelier-customer-settings'
const styles = ['Adventure', 'Culture', 'Wildlife', 'Walking', 'Food & wine', 'Slow travel']
const stays = ['Boutique hotels', 'Independent inns', 'Private villas', 'Eco lodges', 'Local guesthouses']
const blankProfile = { name: '', email: '', phone: '', country: '', birthDate: '', avatar: '', travelStyles: [], accommodation: [], notes: '' }
const defaultSettings = { tripUpdates: true, journalNotes: false }
const readJson = (key, fallback) => { try { return { ...fallback, ...JSON.parse(window.localStorage.getItem(key) || '{}') } } catch { return fallback } }
const emailValid = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

function savedProfile() {
  const saved = readJson(profileKey, blankProfile)
  if (saved.name || saved.email) return saved
  const customer = getMockBookings()[0]?.customer
  return customer ? { ...blankProfile, name: customer.name || '', email: customer.email || '', phone: customer.phone || '', notes: customer.notes || '' } : saved
}

export default function CustomerProfilePage() {
  const initial = useMemo(savedProfile, [])
  const [profile, setProfile] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [settings, setSettings] = useState(() => readJson(settingsKey, defaultSettings))
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })
  const [passwordVisible, setPasswordVisible] = useState({ current: false, next: false, confirm: false })
  const [passwordAttempted, setPasswordAttempted] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [photoError, setPhotoError] = useState('')
  const photoInput = useRef(null)

  const errors = {
    name: !draft.name.trim() ? 'Please enter your full name.' : '',
    email: !draft.email.trim() ? 'Please enter an email address.' : !emailValid(draft.email) ? 'Enter a valid email address.' : '',
    phone: draft.phone && draft.phone.replace(/\D/g, '').length < 7 ? 'Enter a valid phone number.' : '',
  }
  const strengthChecks = [password.next.length >= 8, /[a-z]/.test(password.next) && /[A-Z]/.test(password.next), /\d/.test(password.next), /[^A-Za-z0-9]/.test(password.next)]
  const strength = strengthChecks.filter(Boolean).length
  const passwordErrors = {
    current: !password.current ? 'Enter your current password.' : '',
    next: !password.next ? 'Enter a new password.' : password.next.length < 8 ? 'Use at least 8 characters.' : password.next === password.current ? 'Choose a password different from your current one.' : '',
    confirm: !password.confirm ? 'Confirm your new password.' : password.confirm !== password.next ? 'Passwords do not match.' : '',
  }
  const nameInitials = (profile.name || 'Atelier Voyage').split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')
  const updateDraft = (key, value) => setDraft(current => ({ ...current, [key]: value }))
  const toggleChoice = (key, choice) => updateDraft(key, draft[key].includes(choice) ? draft[key].filter(value => value !== choice) : [...draft[key], choice])
  const saveProfile = async event => {
    event.preventDefault(); setAttempted(true)
    if (Object.values(errors).some(Boolean)) return
    setSaving(true); await new Promise(resolve => window.setTimeout(resolve, 280))
    const clean = { ...draft, name: draft.name.trim(), email: draft.email.trim() }
    window.localStorage.setItem(profileKey, JSON.stringify(clean)); setProfile(clean); setDraft(clean); setEditing(false); setSaving(false); setAttempted(false); setNotice('Your profile changes are saved on this device.')
  }
  const cancelEdit = () => { setDraft(profile); setEditing(false); setAttempted(false); setPhotoError('') }
  const choosePhoto = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setPhotoError('Choose an image file.'); return }
    if (file.size > 2 * 1024 * 1024) { setPhotoError('Choose an image smaller than 2 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => { updateDraft('avatar', String(reader.result)); setPhotoError('') }
    reader.onerror = () => setPhotoError('That image could not be read. Try another file.')
    reader.readAsDataURL(file)
  }
  const toggleSetting = key => {
    const next = { ...settings, [key]: !settings[key] }
    setSettings(next); window.localStorage.setItem(settingsKey, JSON.stringify(next)); setNotice('Account settings updated on this device.')
  }
  const changePassword = async event => {
    event.preventDefault(); setPasswordAttempted(true); setPasswordMessage('')
    if (Object.values(passwordErrors).some(Boolean)) return
    setPasswordSaving(true); await new Promise(resolve => window.setTimeout(resolve, 400)); setPasswordSaving(false)
    setPasswordMessage('Your new password passed validation. It has not been changed because secure authentication is not connected yet.')
    setPassword({ current: '', next: '', confirm: '' }); setPasswordAttempted(false)
  }
  const secretField = (key, label) => <label className={`profile-field profile-secret-field ${passwordAttempted && passwordErrors[key] ? 'invalid' : ''}`} key={key}><span>{label}</span><div><input type={passwordVisible[key] ? 'text' : 'password'} autoComplete={key === 'current' ? 'current-password' : 'new-password'} value={password[key]} onChange={event => { setPassword(current => ({ ...current, [key]: event.target.value })); setPasswordMessage('') }}/><button type="button" aria-label={`${passwordVisible[key] ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => setPasswordVisible(current => ({ ...current, [key]: !current[key] }))}>{passwordVisible[key] ? <EyeOff size={15}/> : <Eye size={15}/>}</button></div><small>{passwordAttempted ? passwordErrors[key] : ''}</small></label>

  return <div className="portal-shell"><PortalSidebar active="profile"/><main className="portal-main profile-main"><header className="portal-topbar"><span className="eyebrow">YOUR PERSONAL TRAVEL DESK</span><Link className="profile-overview-link" to="/account">OVERVIEW <ArrowUpRight size={13}/></Link></header><section className="profile-intro"><div><span className="eyebrow">A FEW DETAILS THAT MAKE IT PERSONAL</span><h1>Your <em>profile.</em></h1><p>Keep your contact details and travel preferences close at hand.</p></div></section>{notice && <p className="profile-notice" role="status"><Check size={14}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></p>}
    <section className="profile-card"><div className="profile-card-heading"><div><span className="eyebrow">YOUR DETAILS</span><h2>Personal <em>information.</em></h2></div>{!editing && <button type="button" className="profile-edit-button" onClick={() => { setDraft(profile); setEditing(true); setNotice('') }}><PencilLine size={14}/> EDIT PROFILE</button>}</div>
      <form onSubmit={saveProfile} noValidate><div className="profile-personal-layout"><div className="profile-avatar-area"><div className="profile-avatar">{(editing ? draft.avatar : profile.avatar) ? <img src={editing ? draft.avatar : profile.avatar} alt="Your profile"/> : <span>{nameInitials}</span>}</div>{editing && <><input ref={photoInput} type="file" accept="image/*" className="sr-only" onChange={choosePhoto}/><button type="button" className="profile-photo-button" onClick={() => photoInput.current?.click()}><Camera size={14}/> CHANGE PHOTO</button>{photoError && <small className="profile-error">{photoError}</small>}</>}</div>
        {editing ? <div className="profile-fields"><label className={`profile-field ${attempted && errors.name ? 'invalid' : ''}`}><span>FULL NAME</span><input autoComplete="name" value={draft.name} onChange={event => updateDraft('name', event.target.value)} placeholder="Your name"/><small>{attempted ? errors.name : ''}</small></label><label className={`profile-field ${attempted && errors.email ? 'invalid' : ''}`}><span>EMAIL ADDRESS</span><input type="email" autoComplete="email" value={draft.email} onChange={event => updateDraft('email', event.target.value)} placeholder="you@example.com"/><small>{attempted ? errors.email : ''}</small></label><label className={`profile-field ${attempted && errors.phone ? 'invalid' : ''}`}><span>PHONE NUMBER</span><input type="tel" autoComplete="tel" value={draft.phone} onChange={event => updateDraft('phone', event.target.value)} placeholder="Include country code if useful"/><small>{attempted ? errors.phone : ''}</small></label><label className="profile-field"><span>COUNTRY / REGION</span><input autoComplete="country-name" value={draft.country} onChange={event => updateDraft('country', event.target.value)} placeholder="Your country or region"/><small/></label><label className="profile-field"><span>DATE OF BIRTH <i>OPTIONAL</i></span><input type="date" autoComplete="bday" value={draft.birthDate} onChange={event => updateDraft('birthDate', event.target.value)}/><small/></label></div> : <div className="profile-reading-grid"><div><span>FULL NAME</span><b>{profile.name || 'Add your name'}</b></div><div><span>EMAIL ADDRESS</span><b>{profile.email || 'Add your email'}</b></div><div><span>PHONE NUMBER</span><b>{profile.phone || 'Not added'}</b></div><div><span>COUNTRY / REGION</span><b>{profile.country || 'Not added'}</b></div><div><span>DATE OF BIRTH</span><b>{profile.birthDate ? new Date(`${profile.birthDate}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not added'}</b></div></div>}</div>
        <div className="profile-preferences"><div className="profile-subheading"><span className="eyebrow">HOW YOU LIKE TO TRAVEL</span><p>Choose a few things you’re drawn to. You can change these anytime.</p></div>{editing ? <><div className="profile-choice-group"><span>TRAVEL STYLE</span><div>{styles.map(choice => <button type="button" className={draft.travelStyles.includes(choice) ? 'selected' : ''} key={choice} onClick={() => toggleChoice('travelStyles', choice)}>{choice}</button>)}</div></div><div className="profile-choice-group"><span>PLACES TO STAY</span><div>{stays.map(choice => <button type="button" className={draft.accommodation.includes(choice) ? 'selected' : ''} key={choice} onClick={() => toggleChoice('accommodation', choice)}>{choice}</button>)}</div></div><label className="profile-field profile-notes-field"><span>ACCESSIBILITY, DIETARY OR OTHER TRAVEL NOTES</span><textarea rows="3" value={draft.notes} onChange={event => updateDraft('notes', event.target.value)} placeholder="Share anything that helps us plan thoughtfully."/><small/></label></> : <div className="profile-reading-preferences"><div><span>TRAVEL STYLE</span><p>{profile.travelStyles?.length ? profile.travelStyles.join(' · ') : 'No travel styles selected yet'}</p></div><div><span>PLACES TO STAY</span><p>{profile.accommodation?.length ? profile.accommodation.join(' · ') : 'No accommodation preferences selected yet'}</p></div><div><span>TRAVEL NOTES</span><p>{profile.notes || 'No additional notes'}</p></div></div>}</div>
        {editing && <div className="profile-form-actions"><button type="button" className="profile-cancel-edit" onClick={cancelEdit}>CANCEL</button><button type="submit" className="profile-save-button" disabled={saving}>{saving ? <><span className="auth-spinner"/> SAVING…</> : <>SAVE PROFILE <ArrowRight size={14}/></>}</button></div>}
      </form>
    </section>
    <section className="profile-settings-card"><div className="profile-card-heading"><div><span className="eyebrow">ACCOUNT SETTINGS</span><h2>Stay in the <em>loop.</em></h2></div></div><div className="profile-setting-row"><div><b>Journey updates</b><span>Booking status and important trip preparation notes.</span></div><button type="button" className={`profile-switch ${settings.tripUpdates ? 'on' : ''}`} role="switch" aria-checked={settings.tripUpdates} onClick={() => toggleSetting('tripUpdates')}><i/></button></div><div className="profile-setting-row"><div><b>Journal letters</b><span>Occasional travel stories and new destination notes.</span></div><button type="button" className={`profile-switch ${settings.journalNotes ? 'on' : ''}`} role="switch" aria-checked={settings.journalNotes} onClick={() => toggleSetting('journalNotes')}><i/></button></div></section>
    <section className="profile-password-card"><div className="profile-card-heading"><div><span className="eyebrow">ACCOUNT SECURITY</span><h2>Password <em>settings.</em></h2></div>{!passwordOpen && <button className="profile-edit-button" type="button" onClick={() => { setPasswordOpen(true); setPasswordMessage('') }}><LockKeyhole size={14}/> CHANGE PASSWORD</button>}</div>{passwordMessage && <p className="profile-password-message" role="status">{passwordMessage}</p>}{passwordOpen && <form className="profile-password-form" onSubmit={changePassword} noValidate><p className="profile-password-explainer">Enter your current password and choose a new one. Secure credential updates will be enabled when authentication is connected.</p><div className="profile-password-fields">{secretField('current', 'CURRENT PASSWORD')}{secretField('next', 'NEW PASSWORD')}<div className="profile-strength"><div><span>PASSWORD STRENGTH</span><b>{password.next ? ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][strength] : 'Not entered'}</b></div><div className="profile-strength-meter" data-strength={strength}><i/><i/><i/><i/></div><p>{strengthChecks.map((met, index) => <span className={met ? 'met' : ''} key={index}>{['8+ characters', 'Upper & lowercase', 'A number', 'A symbol'][index]}</span>)}</p></div>{secretField('confirm', 'CONFIRM NEW PASSWORD')}</div><div className="profile-form-actions"><button type="button" className="profile-cancel-edit" onClick={() => { setPasswordOpen(false); setPasswordAttempted(false); setPasswordMessage(''); setPassword({ current: '', next: '', confirm: '' }) }}>CANCEL</button><button type="submit" className="profile-save-button" disabled={passwordSaving}>{passwordSaving ? <><span className="auth-spinner"/> CHECKING…</> : <>SAVE NEW PASSWORD <ArrowRight size={14}/></>}</button></div></form>}</section>
    <footer className="portal-footer"><span>ATELIER VOYAGE · INDEPENDENT JOURNEYS, MADE WITH CARE.</span><Link to="/contact">QUESTIONS? TALK TO OUR TEAM <ArrowRight size={13}/></Link></footer>
  </main></div>
}
