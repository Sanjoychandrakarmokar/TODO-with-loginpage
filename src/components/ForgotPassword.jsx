import { useState } from 'react'
import { UserStorage } from '../utils/userStorage'
import './ForgotPassword.css'

export default function ForgotPassword({ onCodeSent, onBackToLogin }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!email) {
      setError('Please enter your email')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email')
      return
    }

    setLoading(true)
    setTimeout(() => {
      const result = UserStorage.generateVerificationCode(email)
      setLoading(false)
      if (result.success) {
        onCodeSent && onCodeSent(email)
      } else {
        setError(result.message)
      }
    }, 600)
  }

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <h2>Forgot Password</h2>
        <p>Enter your email and we'll send a verification code.</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="forgot-form">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input"
            disabled={loading}
            placeholder="you@example.com"
          />

          <div className="actions">
            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send Code'}
            </button>
            <button type="button" className="link-btn" onClick={onBackToLogin}>
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
