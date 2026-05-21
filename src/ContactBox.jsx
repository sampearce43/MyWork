import { useState } from 'react'
import './ContactBox.css'

const STEPS = {
  HOME: 'home',
  GENERAL: 'general',
  BUSINESS: 'business',
  SUCCESS: 'success',
}

export default function ContactBox() {
  const [step, setStep] = useState(STEPS.HOME)
  const [form, setForm] = useState({
    businessName: '',
    contactName: '',
    email: '',
    phone: '',
    location: '',
    productsNeeded: '',
    orderFrequency: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setStep(STEPS.SUCCESS)
  }

  const reset = () => {
    setStep(STEPS.HOME)
    setForm({
      businessName: '',
      contactName: '',
      email: '',
      phone: '',
      location: '',
      productsNeeded: '',
      orderFrequency: '',
      message: '',
    })
  }

  return (
    <div className="contact-wrapper">
      <div className={`contact-box ${step !== STEPS.HOME ? 'expanded' : ''}`}>

        {/* ── HOME ── */}
        {step === STEPS.HOME && (
          <div className="contact-step contact-home">
            <div className="contact-leaf-icon" aria-hidden="true">🌿</div>
            <h2 className="contact-title">Get in Touch</h2>
            <p className="contact-subtitle">
              How can we help you today?
            </p>
            <div className="contact-options">
              <button
                className="contact-option-btn"
                onClick={() => setStep(STEPS.GENERAL)}
              >
                <span className="option-icon">💬</span>
                <span className="option-label">General Enquiry</span>
                <span className="option-desc">Questions, feedback or just saying hello</span>
                <span className="option-arrow">→</span>
              </button>
              <button
                className="contact-option-btn contact-option-btn--green"
                onClick={() => setStep(STEPS.BUSINESS)}
              >
                <span className="option-icon">🥦</span>
                <span className="option-label">Buy Fruit &amp; Veg</span>
                <span className="option-desc">Set up a wholesale or retail account</span>
                <span className="option-arrow">→</span>
              </button>
            </div>
          </div>
        )}

        {/* ── GENERAL ENQUIRY ── */}
        {step === STEPS.GENERAL && (
          <div className="contact-step contact-general">
            <button className="contact-back" onClick={() => setStep(STEPS.HOME)}>
              ← Back
            </button>
            <div className="contact-leaf-icon" aria-hidden="true">💬</div>
            <h2 className="contact-title">General Enquiry</h2>
            <p className="contact-subtitle">
              We'd love to hear from you — reach out any time.
            </p>
            <div className="contact-details">
              <a className="contact-detail-card" href="mailto:operations@langridgeorganic.com">
                <span className="detail-icon">✉️</span>
                <div>
                  <span className="detail-label">Email us</span>
                  <span className="detail-value">operations@langridgeorganic.com</span>
                </div>
              </a>
              <a className="contact-detail-card" href="tel:+441234567890">
                <span className="detail-icon">📞</span>
                <div>
                  <span className="detail-label">Call us</span>
                  <span className="detail-value">+44 (0) 1234 567 890</span>
                </div>
              </a>
              <div className="contact-detail-card contact-detail-card--static">
                <span className="detail-icon">🕐</span>
                <div>
                  <span className="detail-label">Office hours</span>
                  <span className="detail-value">Mon–Fri, 8am – 5pm</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── BUY FRUIT & VEG (business form) ── */}
        {step === STEPS.BUSINESS && (
          <div className="contact-step contact-business">
            <button className="contact-back" onClick={() => setStep(STEPS.HOME)}>
              ← Back
            </button>
            <div className="contact-leaf-icon" aria-hidden="true">🥦</div>
            <h2 className="contact-title">Buy Fruit &amp; Veg</h2>
            <p className="contact-subtitle">
              Tell us a bit about your business and we'll be in touch within 24 hours.
            </p>
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="businessName">Business Name *</label>
                  <input
                    id="businessName"
                    name="businessName"
                    type="text"
                    placeholder="e.g. The Corner Café"
                    value={form.businessName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contactName">Your Name *</label>
                  <input
                    id="contactName"
                    name="contactName"
                    type="text"
                    placeholder="First &amp; last name"
                    value={form.contactName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+44 ..."
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="location">Business Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="Town / City"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="productsNeeded">Products You Need</label>
                  <select
                    id="productsNeeded"
                    name="productsNeeded"
                    value={form.productsNeeded}
                    onChange={handleChange}
                  >
                    <option value="">Select a category…</option>
                    <option value="fruit">Fruit only</option>
                    <option value="veg">Vegetables only</option>
                    <option value="both">Fruit &amp; Vegetables</option>
                    <option value="mixed">Mixed / Not sure yet</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="orderFrequency">Order Frequency</label>
                  <select
                    id="orderFrequency"
                    name="orderFrequency"
                    value={form.orderFrequency}
                    onChange={handleChange}
                  >
                    <option value="">Select frequency…</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="fortnightly">Fortnightly</option>
                    <option value="monthly">Monthly</option>
                    <option value="adhoc">Ad hoc</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="message">Anything else we should know?</label>
                <textarea
                  id="message"
                  name="message"
                  rows="3"
                  placeholder="Volume requirements, special varieties, delivery preferences…"
                  value={form.message}
                  onChange={handleChange}
                />
              </div>
              <button type="submit" className="contact-submit-btn">
                Send Enquiry 🌱
              </button>
            </form>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {step === STEPS.SUCCESS && (
          <div className="contact-step contact-success">
            <div className="success-icon" aria-hidden="true">✅</div>
            <h2 className="contact-title">Thanks, {form.contactName || 'there'}!</h2>
            <p className="contact-subtitle">
              We've received your enquiry for <strong>{form.businessName || 'your business'}</strong> and
              will be in touch within 24 hours.
            </p>
            <button className="contact-submit-btn contact-submit-btn--outline" onClick={reset}>
              Start Again
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
