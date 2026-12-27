import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { loginCustomer, requestPasswordReset } from './authService.js'

const photo = 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1800&q=88'
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

function AuthVisual({ recovery = false }) {
  return <section className="auth-visual" aria-label="Travel photograph of a coast at dusk"><img src={photo} alt="A quiet Mediterranean coast at dusk" fetchPriority="high"/><div className="auth-visual-shade"/><Link className="auth-brand" to="/" aria-label="Atelier Voyage home"><i>A</i><span>ATELIER<br/>VOYAGE</span></Link><div className="auth-photo-caption"><span className="eyebrow light">A DIFFERENT WAY TO SEE THE WORLD</span><h2>{recovery ? <>Your next chapter<br/><em>is still out there.</em></> : <>Find your<br/><em>elsewhere.</em></>}</h2><p>Thoughtful journeys, shaped around the way you want to travel.</p></div><span className="auth-photo-credit">THE AEGEAN · A PLACE TO BEGIN</span></section>
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const emailError = !email.trim() ? 'Enter your email address.' : !validEmail(email) ? 'Enter a valid email address.' : ''
  const passwordError = !password ? 'Enter your password.' : ''
  const submit = async event => {
    event.preventDefault(); setAttempted(true); setError('')
    if (emailError || passwordError) return
    setLoading(true)
    try { await loginCustomer({ email: email.trim(), password, rememberMe: remember }) }
    catch (serviceError) { setError(serviceError.message || 'Sign-in is temporarily unavailable.') }
    finally { setLoading(false) }
  }
  return <main className="auth-page"><AuthVisual/><section className="auth-form-side"><Link to="/" className="auth-back"><ArrowLeft size={15}/> BACK TO ATELIER VOYAGE</Link><div className="auth-form-wrap login-wrap"><span className="eyebrow">ATELIER VOYAGE · YOUR TRAVEL DESK</span><h1>Welcome <em>back.</em></h1><p className="auth-intro">Sign in to find your saved journeys and travel details.</p><form className="auth-form login-form" onSubmit={submit} noValidate>
    <label className={`auth-field auth-full-field ${attempted && emailError ? 'has-error' : ''}`}><span>EMAIL ADDRESS</span><input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => { setEmail(event.target.value); setError('') }} aria-invalid={Boolean(attempted && emailError)} aria-describedby="login-email-error"/><span className="auth-error" id="login-email-error" aria-live="polite">{attempted ? emailError : ''}</span></label>
    <label className={`auth-field auth-secret auth-full-field ${attempted && passwordError ? 'has-error' : ''}`}><span>PASSWORD</span><div className="auth-secret-control"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={event => { setPassword(event.target.value); setError('') }} aria-invalid={Boolean(attempted && passwordError)} aria-describedby="login-password-error"/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={`${showPassword ? 'Hide' : 'Show'} password`} aria-pressed={showPassword}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div><span className="auth-error" id="login-password-error" aria-live="polite">{attempted ? passwordError : ''}</span></label>
    <div className="login-options"><label className="remember-control"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}/><span>Remember me</span></label><Link to="/forgot-password">Forgot password?</Link></div>
    <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" aria-hidden="true"/> SIGNING IN…</> : <>LOG IN <ArrowRight size={16}/></>}</button>
    {error && <p className="auth-server-error" role="alert">{error}</p>}
  </form><p className="auth-switch">New to Atelier Voyage? <Link to="/register">Create an account</Link></p><p className="auth-privacy">Your password is not stored or transmitted. Secure sign-in will connect to the authentication service when the backend is ready.</p></div></section></main>
}

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [requested, setRequested] = useState(false)
  const emailError = !email.trim() ? 'Enter your email address.' : !validEmail(email) ? 'Enter a valid email address.' : ''
  const submit = async event => {
    event.preventDefault(); setAttempted(true)
    if (emailError) return
    setLoading(true)
    try { await requestPasswordReset({ email: email.trim() }); setRequested(true) }
    finally { setLoading(false) }
  }
  return <main className="auth-page"><AuthVisual recovery/><section className="auth-form-side"><Link to="/login" className="auth-back"><ArrowLeft size={15}/> BACK TO LOG IN</Link><div className="auth-form-wrap login-wrap"><span className="eyebrow">ATELIER VOYAGE · ACCOUNT ACCESS</span>{requested ? <div className="recovery-confirmation" role="status"><span className="recovery-confirm-mark">✓</span><h1>Request <em>noted.</em></h1><p>We’ve recorded a recovery request for <strong>{email}</strong>.</p><p className="recovery-service-note">Email instructions have not been sent because account recovery delivery is not connected yet. When the service is ready, this step will send a secure, time-limited link.</p><Link className="auth-submit recovery-continue" to="/reset-password" state={{ email }}>CONTINUE TO RESET FORM <ArrowRight size={16}/></Link><p className="auth-switch">Want to return? <Link to="/login">Back to log in</Link></p></div> : <><h1>Find your way <em>back.</em></h1><p className="auth-intro">Enter the email address linked to your account and we’ll help you regain access.</p><form className="auth-form login-form" onSubmit={submit} noValidate><label className={`auth-field auth-full-field ${attempted && emailError ? 'has-error' : ''}`}><span>EMAIL ADDRESS</span><input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(attempted && emailError)} aria-describedby="recovery-email-error"/><span className="auth-error" id="recovery-email-error" aria-live="polite">{attempted ? emailError : ''}</span></label><button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" aria-hidden="true"/> PREPARING REQUEST…</> : <>REQUEST RESET INSTRUCTIONS <ArrowRight size={16}/></>}</button></form><p className="auth-switch">Remembered your password? <Link to="/login">Log in</Link></p><p className="auth-privacy">We’ll only use this address to prepare an account recovery request.</p></>}</div></section></main>
}

export function ResetPasswordPage() {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [complete, setComplete] = useState(false)
  const emailError = !email.trim() ? 'Enter your account email.' : !validEmail(email) ? 'Enter a valid email address.' : ''
  const strengthChecks = [password.length >= 8, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)]
  const strength = strengthChecks.filter(Boolean).length
  const passwordError = !password ? 'Enter a new password.' : password.length < 8 ? 'Use at least 8 characters.' : ''
  const confirmError = !confirm ? 'Confirm your new password.' : confirm !== password ? 'Passwords do not match.' : ''
  const submit = async event => {
    event.preventDefault(); setAttempted(true)
    if (emailError || passwordError || confirmError) return
    setLoading(true)
    await new Promise(resolve => window.setTimeout(resolve, 350))
    setLoading(false); setComplete(true)
  }
  return <main className="auth-page"><AuthVisual recovery/><section className="auth-form-side"><Link to="/forgot-password" className="auth-back"><ArrowLeft size={15}/> BACK TO RECOVERY</Link><div className="auth-form-wrap login-wrap"><span className="eyebrow">ATELIER VOYAGE · SECURE ACCOUNT ACCESS</span>{complete ? <div className="recovery-confirmation" role="status"><span className="recovery-confirm-mark">✓</span><h1>Details <em>ready.</em></h1><p>Your new password passed the checks for <strong>{email}</strong>.</p><p className="recovery-service-note">Your password has not been changed. The secure reset service is not connected yet, so this is a local form success state only.</p><Link className="auth-submit recovery-continue" to="/login">RETURN TO LOG IN <ArrowRight size={16}/></Link></div> : <><h1>Choose a new <em>password.</em></h1><p className="auth-intro">Set a new password for your account. Use a mix of characters that only you know.</p><form className="auth-form login-form" onSubmit={submit} noValidate>
    <label className={`auth-field auth-full-field ${attempted && emailError ? 'has-error' : ''}`}><span>ACCOUNT EMAIL</span><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(attempted && emailError)} aria-describedby="reset-email-error"/><span className="auth-error" id="reset-email-error" aria-live="polite">{attempted ? emailError : ''}</span></label>
    <label className={`auth-field auth-secret auth-full-field ${attempted && passwordError ? 'has-error' : ''}`}><span>NEW PASSWORD</span><div className="auth-secret-control"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} aria-invalid={Boolean(attempted && passwordError)} aria-describedby="reset-password-error"/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={`${showPassword ? 'Hide' : 'Show'} new password`} aria-pressed={showPassword}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div><span className="auth-error" id="reset-password-error" aria-live="polite">{attempted ? passwordError : ''}</span></label>
    <div className="password-strength" aria-live="polite"><div className="password-strength-top"><span>PASSWORD STRENGTH</span><b>{password ? ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][strength] : 'Not entered'}</b></div><div className="password-strength-meter" data-strength={strength}><i/><i/><i/><i/></div><div className="password-rules"><span className={strengthChecks[0] ? 'met' : ''}>8+ characters</span><span className={strengthChecks[1] ? 'met' : ''}>Upper & lowercase</span><span className={strengthChecks[2] ? 'met' : ''}>A number</span><span className={strengthChecks[3] ? 'met' : ''}>A symbol</span></div></div>
    <label className={`auth-field auth-secret auth-full-field ${attempted && confirmError ? 'has-error' : ''}`}><span>CONFIRM NEW PASSWORD</span><div className="auth-secret-control"><input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} aria-invalid={Boolean(attempted && confirmError)} aria-describedby="reset-confirm-error"/><button type="button" onClick={() => setShowConfirm(value => !value)} aria-label={`${showConfirm ? 'Hide' : 'Show'} password confirmation`} aria-pressed={showConfirm}>{showConfirm ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div><span className="auth-error" id="reset-confirm-error" aria-live="polite">{attempted ? confirmError : ''}</span></label>
    <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" aria-hidden="true"/> CHECKING PASSWORD…</> : <>RESET PASSWORD <ArrowRight size={16}/></>}</button>
  </form><p className="auth-privacy">A secure reset token and backend confirmation will be required before an account password can actually change.</p></>}</div></section></main>
}
