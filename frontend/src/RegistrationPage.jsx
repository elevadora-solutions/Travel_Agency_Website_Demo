import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'

const emptyForm = { name: '', email: '', phone: '', password: '', confirmPassword: '', terms: false }

export default function RegistrationPage({ mode = 'register' }) {
  const isLogin = mode === 'login'
  const [form, setForm] = useState(emptyForm)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const update = (field, value) => { setForm(current => ({ ...current, [field]: value })); setSubmitted(false) }
  const errors = {
    name: !isLogin && !form.name.trim() ? 'Please enter your full name.' : '',
    email: !form.email.trim() ? 'Please enter your email address.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Enter a valid email address.' : '',
    phone: !isLogin && form.phone && form.phone.replace(/\D/g, '').length < 7 ? 'Enter a valid phone number.' : '',
    password: !form.password ? 'Please enter a password.' : !isLogin && form.password.length < 8 ? 'Use at least 8 characters.' : '',
    confirmPassword: !isLogin && !form.confirmPassword ? 'Please confirm your password.' : !isLogin && form.password !== form.confirmPassword ? 'Passwords do not match.' : '',
    terms: !isLogin && !form.terms ? 'Please accept the terms to continue.' : '',
  }
  const handleSubmit = event => {
    event.preventDefault(); setAttempted(true)
    if (Object.values(errors).some(Boolean)) return
    // Replace this client-side boundary with the authentication API when it is available.
    setSubmitted(true)
  }
  const field = (key, label, props = {}) => <label className={`auth-field ${attempted && errors[key] ? 'has-error' : ''}`} key={key}>
    <span>{label}</span><input value={form[key]} onChange={event => update(key, event.target.value)} aria-invalid={Boolean(attempted && errors[key])} aria-describedby={attempted && errors[key] ? `${key}-error` : undefined} {...props}/>
    <span className="auth-error" id={`${key}-error`} aria-live="polite">{attempted ? errors[key] : ''}</span>
  </label>
  const secret = (key, label, visible, toggle) => <label className={`auth-field auth-secret ${attempted && errors[key] ? 'has-error' : ''}`} key={key}>
    <span>{label}</span><div className="auth-secret-control"><input type={visible ? 'text' : 'password'} value={form[key]} onChange={event => update(key, event.target.value)} autoComplete={key === 'confirmPassword' ? 'new-password' : isLogin ? 'current-password' : 'new-password'} aria-invalid={Boolean(attempted && errors[key])} aria-describedby={attempted && errors[key] ? `${key}-error` : undefined}/><button type="button" onClick={toggle} aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible}>{visible ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div><span className="auth-error" id={`${key}-error`} aria-live="polite">{attempted ? errors[key] : ''}</span>
  </label>
  return <main className="auth-page">
    <section className="auth-visual" aria-label="Travel photograph of a coast at dusk">
      <img src="https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1800&q=88" alt="A quiet Mediterranean coast at dusk" fetchPriority="high"/>
      <div className="auth-visual-shade"/><Link className="auth-brand" to="/" aria-label="Atelier Voyage home"><i>A</i><span>ATELIER<br/>VOYAGE</span></Link>
      <div className="auth-photo-caption"><span className="eyebrow light">A DIFFERENT WAY TO SEE THE WORLD</span><h2>Find your<br/><em>elsewhere.</em></h2><p>Thoughtful journeys, shaped around the way you want to travel.</p></div><span className="auth-photo-credit">THE AEGEAN · A PLACE TO BEGIN</span>
    </section>
    <section className="auth-form-side"><Link to="/" className="auth-back"><ArrowLeft size={15}/> BACK TO ATELIER VOYAGE</Link><div className="auth-form-wrap">
      <span className="eyebrow">ATELIER VOYAGE · TRAVEL, PERSONALLY</span><h1>{isLogin ? <>Welcome <em>back.</em></> : <>A little closer<br/>to <em>elsewhere.</em></>}</h1><p className="auth-intro">{isLogin ? 'Sign in to find your saved journeys and travel details.' : 'Create your account for a more personal place to plan, save and follow your journeys.'}</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {!isLogin && field('name', 'FULL NAME', { type: 'text', autoComplete: 'name', placeholder: 'Your name', required: true })}
        {field('email', 'EMAIL ADDRESS', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com', required: true })}
        {!isLogin && field('phone', 'PHONE NUMBER', { type: 'tel', autoComplete: 'tel', placeholder: 'Include country code if useful' })}
        {secret('password', 'PASSWORD', showPassword, () => setShowPassword(value => !value))}
        {!isLogin && secret('confirmPassword', 'CONFIRM PASSWORD', showConfirm, () => setShowConfirm(value => !value))}
        {!isLogin && <div className={`auth-terms ${attempted && errors.terms ? 'has-error' : ''}`}><label><input type="checkbox" checked={form.terms} onChange={event => update('terms', event.target.checked)}/><span>I accept the Terms of Service and Privacy Policy.</span></label>{attempted && errors.terms && <small className="auth-error">{errors.terms}</small>}</div>}
        <button className="auth-submit" type="submit">{isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'} <ArrowRight size={16}/></button>
        {submitted && <p className="auth-feedback" role="status">{isLogin ? 'Your details are valid. Secure sign-in will be available when authentication is connected.' : 'Your details are ready. Account creation will be available when secure authentication is connected.'}</p>}
      </form>
      <p className="auth-switch">{isLogin ? 'New to Atelier Voyage?' : 'Already have an account?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link></p>
      <p className="auth-privacy">Your information is used to support your travel experience. Account creation and sign-in will connect to a secure authentication service when the backend is ready.</p>
    </div></section>
  </main>
}
