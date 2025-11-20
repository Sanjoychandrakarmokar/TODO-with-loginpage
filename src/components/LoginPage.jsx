import { useState } from 'react'
import { UserStorage } from '../utils/userStorage'
import './LoginPage.css'
import Balatro from '../animation/Balatro';

export default function LoginPage({ onLoginSuccess, onNavigateToSignUp, onNavigateToForgot, theme, toggleTheme }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    // Validate login against stored users
    setLoading(true)
    setTimeout(() => {
      const result = UserStorage.validateLogin(email, password)
      setLoading(false)

      if (result.success) {
        onLoginSuccess(result.user)
      } else {
        setError(result.message)
      }
    }, 1000)
  }

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-card">
          {/* ADDED: Theme Toggle Button */}
          <button className="theme-toggle-login" onClick={toggleTheme} title="Toggle dark mode">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {/* Header */}
          <div className="login-header">
            <div className="login-logo">🔐</div>
            <h1 className="login-title">Welcome</h1>
            <p className="login-subtitle">Sign in to your account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}

            {/* Email Input */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="form-footer">
              <button type="button" className="forgot-password" onClick={onNavigateToForgot}>
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <p className="signup-text">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={onNavigateToSignUp}
                className="signup-link"
              >
                Sign up here
              </button>
            </p>
          </div>
        </div>

        {/* Right Side Decoration */}
        {/*<div className="login-decoration">
          <div className="decoration-circle circle-1"></div>
          <div className="decoration-circle circle-2"></div>
          <div className="decoration-circle circle-3"></div>
          <h2 className="decoration-text">Stay Organized</h2>
          <p className="decoration-subtext">Manage your tasks efficiently</p>
        </div>
        */}
        <div className="login-decoration">
          {/* Placeholder for decoration or animation */}
          <Balatro
            isRotate={false}
            mouseInteraction={true}
            pixelFilter={700}
          />
        </div>
      </div>
    </div>
  )
}