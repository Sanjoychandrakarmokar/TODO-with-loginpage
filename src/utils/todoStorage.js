// Storage utility for managing todos per user in localStorage

const GUEST_KEY = 'todos_guest'
const keyForEmail = (email) => `todos_${String(email || 'guest').toLowerCase()}`

export const TodoStorage = {
  getTodosForUser: (email) => {
    const key = email ? keyForEmail(email) : GUEST_KEY
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : []
    } catch (e) {
      console.error('[TodoStorage] Parse error:', e)
      return []
    }
  },

  saveTodosForUser: (email, todos) => {
    const key = email ? keyForEmail(email) : GUEST_KEY
    try {
      localStorage.setItem(key, JSON.stringify(todos || []))
    } catch (e) {
      console.error('[TodoStorage] Save error:', e)
    }
  },

  clearGuestTodos: () => {
    localStorage.removeItem(GUEST_KEY)
  },

  mergeGuestIntoUser: (email) => {
    if (!email) return
    const guest = TodoStorage.getTodosForUser(null)
    if (!guest || guest.length === 0) return

    const userKey = keyForEmail(email)
    const userRaw = localStorage.getItem(userKey)
    const userTodos = userRaw ? JSON.parse(userRaw) : []

    const texts = new Set(userTodos.map(t => t.text))
    const merged = [...userTodos]
    
    guest.forEach(g => {
      if (!texts.has(g.text)) {
        merged.push({ ...g, id: Date.now() + Math.floor(Math.random() * 1000) })
        texts.add(g.text)
      }
    })
    
    localStorage.setItem(userKey, JSON.stringify(merged))
    TodoStorage.clearGuestTodos()
  }
}
