import { useState } from 'react'
import LoginPage from './components/LoginPage'
import SignUpPage from './components/SignUpPage'
import ForgotPassword from './components/ForgotPassword'
import VerifyCode from './components/VerifyCode'
import './App.css'
import HomePage from './components/HomePage'
import { TodoStorage } from './utils/todoStorage'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [currentPage, setCurrentPage] = useState('login')
  const [verificationEmail, setVerificationEmail] = useState(null)
  const { toggleTheme, theme } = useTheme()

  const handleLoginSuccess = (userData) => {
    // Merge any guest todos into this account, then login
    TodoStorage.mergeGuestIntoUser(userData.email)
    setUser(userData)
    setIsLoggedIn(true)
  }

  const handleSignUpSuccess = (userData) => {
    // If user created account after creating guest todos, merge them
    TodoStorage.mergeGuestIntoUser(userData.email)
    setUser(userData)
    setIsLoggedIn(true)
  }

  const handleNavigateToSignUp = () => {
    setCurrentPage('signup')
  }

  const handleNavigateToForgot = () => {
    setCurrentPage('forgot')
  }

  const handleCodeSent = (email) => {
    setVerificationEmail(email)
    setCurrentPage('verify')
  }

  const handleBackToLogin = () => {
    setCurrentPage('login')
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUser(null)
    setCurrentPage('login')
  }

  // Show login/signup page if not logged in
  if (!isLoggedIn) {
    if (currentPage === 'signup') {
      return (
        <SignUpPage
          onSignUpSuccess={handleSignUpSuccess}
          onBackToLogin={handleBackToLogin}
        />
      )
    }

    if (currentPage === 'forgot') {
      return (
        <ForgotPassword
          onCodeSent={handleCodeSent}
          onBackToLogin={handleBackToLogin}
        />
      )
    }

    if (currentPage === 'verify') {
      return (
        <VerifyCode
          email={verificationEmail}
          onVerified={(user) => {
            // login the user after successful reset
            setUser(user)
            setIsLoggedIn(true)
          }}
          onBackToLogin={() => setCurrentPage('login')}
        />
      )
    }

    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onNavigateToSignUp={handleNavigateToSignUp}
        onNavigateToForgot={handleNavigateToForgot}
        // ADDED: Pass theme props for the toggle button
        theme={theme}
        toggleTheme={toggleTheme}
      />
    )
  }

  return (
    <div className={`app-container ${theme}-mode`}>
      <div className="app-wrapper">
        <header className="app-header">
          <div className="header-content">
            <div>
              <h1>✓ My Tasks</h1>
              <p className="header-subtitle">Stay organized and productive</p>
            </div>
            <div className="user-section">
              <button className="theme-toggle" onClick={toggleTheme} title="Toggle dark mode">
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <span className="user-name">👤 {user?.name}</span>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="app-main">
          <HomePage user={user} theme={theme} />
        </main>
      </div>
    </div>
  )
}