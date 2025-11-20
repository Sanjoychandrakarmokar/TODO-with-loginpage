import { useState } from 'react'
import { UserStorage } from '../utils/userStorage'
import './VerifyCode.css'

export default function VerifyCode({ email, onVerified, onBackToLogin }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleVerify = (e) => {
    e && e.preventDefault()
    setError('')

    if (!code) {
      setError('Please enter the verification code')
      return
    }

    setLoading(true)
    setTimeout(() => {
      const result = UserStorage.validateResetCode(email, code)
      setLoading(false)
      if (result.success) {
        setVerified(true)
      } else {
        setError(result.message)
      }
    }, 600)
  }

  const handleReset = (e) => {
    e && e.preventDefault()
    setError('')

    if (!newPassword || !confirmPassword) {
      setError('Please fill both password fields')
      return
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    setTimeout(() => {
      const res = UserStorage.resetPassword(email, newPassword)
      setLoading(false)
      if (res.success) {
        onVerified && onVerified(res.user)
      } else {
        setError(res.message)
      }
    }, 600)
  }

  return (
    <div className="verify-container">
      <div className="verify-card">
        <h2>Verify Code</h2>
        <p>We sent a 6-digit code to <strong>{email}</strong>. Enter it below.</p>

        {error && <div className="error-message">{error}</div>}

        {!verified ? (
          <form onSubmit={handleVerify} className="verify-form">
            <label className="form-label">Verification Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="form-input"
              placeholder="123456"
            />

            <div className="actions">
              <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Verifying...' : 'Verify'}</button>
              <button type="button" className="link-btn" onClick={onBackToLogin}>Cancel</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReset} className="verify-form">
            <label className="form-label">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="form-input"
              placeholder="New password"
            />

            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="form-input"
              placeholder="Confirm password"
            />

            <div className="actions">
              <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Resetting...' : 'Reset Password'}</button>
              <button type="button" className="link-btn" onClick={onBackToLogin}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
