// Storage utility for user management using localStorage

const USERS_STORAGE_KEY = 'users_database'

export const UserStorage = {
  init: () => {
    try {
      if (!localStorage.getItem(USERS_STORAGE_KEY)) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([]))
      }
    } catch (e) {
      console.error('Storage initialization failed:', e)
    }
  },

  getAllUsers: () => {
    UserStorage.init()
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch (e) {
      console.error('Failed to retrieve users:', e)
      return []
    }
  },

  addUser: (userData) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()

      if (users.find(user => user.email === userData.email)) {
        return { success: false, message: 'Email already registered' }
      }

      const newUser = {
        id: Date.now(),
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password,
        createdAt: new Date().toISOString(),
        name: userData.name
      }

      users.push(newUser)
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))

      // Verify save was successful
      const verification = UserStorage.getUserByEmail(newUser.email)
      if (!verification) {
        return { success: false, message: 'Failed to save user data' }
      }

      return {
        success: true,
        message: 'User registered successfully',
        user: {
          email: newUser.email,
          name: newUser.name,
          fullName: newUser.fullName
        }
      }
    } catch (e) {
      console.error('Failed to add user:', e)
      return { success: false, message: 'Failed to register user' }
    }
  },

  validateLogin: (email, password) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()
      const user = users.find(u => u.email === email && u.password === password)

      if (!user) {
        return { success: false, message: 'Invalid email or password' }
      }

      return {
        success: true,
        message: 'Login successful',
        user: {
          email: user.email,
          name: user.name,
          fullName: user.fullName
        }
      }
    } catch (e) {
      console.error('Login validation failed:', e)
      return { success: false, message: 'Login failed' }
    }
  },

  emailExists: (email) => {
    UserStorage.init()
    const users = UserStorage.getAllUsers()
    return users.some(user => user.email === email)
  },

  generateVerificationCode: (email, ttlMinutes = 10) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()
      const idx = users.findIndex(u => u.email === email)
      if (idx === -1) {
        return { success: false, message: 'Email not found' }
      }

      const code = String(Math.floor(100000 + Math.random() * 900000))
      const expiresAt = Date.now() + ttlMinutes * 60 * 1000

      users[idx].resetCode = code
      users[idx].resetExpires = expiresAt

      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))

      // Verify save
      const verification = UserStorage.getUserByEmail(email)
      if (!verification || !verification.resetCode) {
        return { success: false, message: 'Failed to save verification code' }
      }

      return { success: true, message: 'Verification code generated', code, expiresAt }
    } catch (e) {
      console.error('Failed to generate verification code:', e)
      return { success: false, message: 'Failed to generate code' }
    }
  },

  validateResetCode: (email, code) => {
    UserStorage.init()
    try {
      const user = UserStorage.getUserByEmail(email)
      if (!user) return { success: false, message: 'Email not found' }

      if (!user.resetCode || !user.resetExpires) {
        return { success: false, message: 'No reset requested for this email' }
      }

      if (Date.now() > user.resetExpires) {
        return { success: false, message: 'Verification code has expired' }
      }

      if (String(code) !== String(user.resetCode)) {
        return { success: false, message: 'Invalid verification code' }
      }

      return { success: true, message: 'Code valid', user: { email: user.email, name: user.name, fullName: user.fullName } }
    } catch (e) {
      console.error('Verification failed:', e)
      return { success: false, message: 'Verification failed' }
    }
  },

  resetPassword: (email, newPassword) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()
      const idx = users.findIndex(u => u.email === email)
      if (idx === -1) return { success: false, message: 'Email not found' }

      users[idx].password = newPassword
      delete users[idx].resetCode
      delete users[idx].resetExpires

      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))

      // Verify save was successful
      const verification = UserStorage.getUserByEmail(email)
      if (!verification || verification.password !== newPassword) {
        return { success: false, message: 'Failed to save password' }
      }

      return { success: true, message: 'Password reset successfully', user: { email: users[idx].email, name: users[idx].name, fullName: users[idx].fullName } }
    } catch (e) {
      console.error('Password reset failed:', e)
      return { success: false, message: 'Failed to reset password' }
    }
  },

  getUserByEmail: (email) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()
      return users.find(user => user.email === email)
    } catch (e) {
      console.error('Failed to get user by email:', e)
      return null
    }
  },

  updateUser: (email, updates) => {
    UserStorage.init()
    try {
      const users = UserStorage.getAllUsers()
      const idx = users.findIndex(u => u.email === email)
      if (idx === -1) {
        return { success: false, message: 'User not found' }
      }

      users[idx] = { ...users[idx], ...updates, updatedAt: new Date().toISOString() }
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))

      // Verify save
      const verification = UserStorage.getUserByEmail(email)
      if (!verification) {
        return { success: false, message: 'Failed to update user' }
      }

      return {
        success: true,
        message: 'User updated successfully',
        user: {
          email: verification.email,
          name: verification.name,
          fullName: verification.fullName
        }
      }
    } catch (e) {
      console.error('Failed to update user:', e)
      return { success: false, message: 'Failed to update user' }
    }
  },

  clearAllUsers: () => {
    try {
      localStorage.removeItem(USERS_STORAGE_KEY)
      return { success: true, message: 'All users cleared' }
    } catch (e) {
      console.error('Failed to clear users:', e)
      return { success: false, message: 'Failed to clear users' }
    }
  }
}
