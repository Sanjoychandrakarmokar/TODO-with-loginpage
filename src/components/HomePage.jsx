import { useEffect, useState, useMemo } from 'react';
import './HomePage.css'; 
import { TodoStorage } from '../utils/todoStorage';

// --- Utility Functions ---
const formatDate = (date) => date.toISOString().split('T')[0];
const todayStr = formatDate(new Date());

const getTodayDisplayDate = (dateString) => {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
};

// --- HomePage Component ---
export default function HomePage({ user, theme }) { // Accept theme as a prop
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [showCalendar, setShowCalendar] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'

  // Load Todos on Mount
  useEffect(() => {
    if (user?.email) {
      const saved = TodoStorage.getTodosForUser(user.email);
      setTodos(saved);
      // Theme initialization logic removed, now handled by App.jsx
    }
  }, [user?.email]);

  // Save Todos whenever they change
  useEffect(() => {
    if (user?.email) {
      TodoStorage.saveTodosForUser(user.email, todos);
      setLastSaved(Date.now());
      // Theme saving logic removed
    }
  }, [user?.email, todos]);

  // --- Handlers ---
  const addTodo = (text) => {
    const newTodo = { id: Date.now(), text, done: false, date: selectedDate };
    setTodos((prev) => [newTodo, ...prev]);
    setInput('');
  };

  const toggleTodo = (id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearAll = () => {
    // Only clear tasks for the selected date for simplicity, or clear all for all dates
    if (window.confirm('Clear ALL tasks for ALL dates?')) {
        setTodos([]);
    }
  };

  // toggleTheme function removed

  const handleDayChange = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(formatDate(newDate));
  };

  // --- Memoized Grouping and Filtering ---
  const { groupedTodos, tasksForSelectedDate, completedCount, totalCount, sortedDates } = useMemo(() => {
    const grouped = todos.reduce((acc, t) => {
      const d = t.date || todayStr;
      if (!acc[d]) acc[d] = [];
      acc[d].push(t);
      return acc;
    }, {});

    const allTasksForSelectedDate = grouped[selectedDate] || [];
    let filteredTasks = allTasksForSelectedDate;

    if (filter === 'active') {
      filteredTasks = allTasksForSelectedDate.filter((t) => !t.done);
    } else if (filter === 'completed') {
      filteredTasks = allTasksForSelectedDate.filter((t) => t.done);
    }

    const total = allTasksForSelectedDate.length;
    const completed = allTasksForSelectedDate.filter((t) => t.done).length;

    return {
      groupedTodos: grouped,
      tasksForSelectedDate: filteredTasks,
      completedCount: completed,
      totalCount: total,
      sortedDates: Object.keys(grouped).sort().reverse(),
    };
  }, [todos, selectedDate, filter]);


  // --- Rendered Content ---
  return (
    // Removed theme class application from here, relies on App.jsx parent wrapper
    <div className={`home-page`}> 
      <div className="home-container">
        
        {/* Header & Stats */}
        <div className="welcome-section">
          <div className="welcome-content">
            <h2>Welcome back, <span className="user-highlight">{user?.name || 'User'}</span>!</h2>
            <p>Manage your daily tasks and stay productive</p>
          </div>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-number">{totalCount}</div>
              <div className="stat-label">Total Tasks Today</div>
            </div>
            <div className="stat-card active-stat">
              <div className="stat-number">{totalCount - completedCount}</div>
              <div className="stat-label">Active</div>
            </div>
            <div className="stat-card completed-stat">
              <div className="stat-number">{completedCount}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        {/* Theme Toggle (REMOVED) & Date Navigation */}
        <div className="controls-section">
            {/* The theme toggle button was removed from here */}
            <div className="date-navigation">
                <button className="nav-btn nav-prev" onClick={() => handleDayChange(-1)}>← Previous</button>
                <div className="date-info">
                    <span className="current-date">{getTodayDisplayDate(selectedDate)}</span>
                    {selectedDate === todayStr && <span className="today-badge">Today</span>}
                </div>
                <button className="nav-btn nav-next" onClick={() => handleDayChange(1)}>Next →</button>
                {selectedDate !== todayStr && <button className="today-btn" onClick={() => setSelectedDate(todayStr)}>Today</button>}
            </div>
        </div>

        {/* Filter & Calendar Toggle */}
        <div className="filter-section">
          <div className="filter-tabs">
            {['all', 'active', 'completed'].map(f => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)} Tasks
              </button>
            ))}
          </div>
          <button className="icon-btn" onClick={() => setShowCalendar(!showCalendar)} title="Toggle Calendar">
            📅
          </button>
        </div>

        {/* Calendar View */}
        {showCalendar && (
          <div className="calendar-section">
            <div className="dates-grid">
              {sortedDates.length === 0 ? (
                <div className="empty-calendar">No tasks yet. Add one to see calendar.</div>
              ) : (
                sortedDates.map(d => (
                  <button
                    key={d}
                    className={`calendar-date ${d === selectedDate ? 'selected' : ''}`}
                    onClick={() => { setSelectedDate(d); setShowCalendar(false); }}
                  >
                    <div className="date-day">{new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div className="date-badge">{groupedTodos[d].length}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Add Task Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = input.trim();
            if (v) addTodo(v);
          }}
          className="add-task-form"
        >
          <div className="form-input-group">
            <input
              className="task-input"
              placeholder="Add a new task..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="add-btn" type="submit">
              + Add
            </button>
          </div>
        </form>

        {/* Tasks List */}
        <div className="tasks-section">
          <h3>Your Tasks</h3>
          {totalCount > 0 && (
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              ></div>
            </div>
          )}

          <ul className="tasks-list">
            {tasksForSelectedDate.length === 0 ? (
              <li className="empty-state">
                <div className="empty-icon">✨</div>
                <p>
                  {filter === 'all' && 'No tasks for this date. Add one to get started!'}
                  {filter === 'active' && 'All tasks completed! Great job! 🎉'}
                  {filter === 'completed' && 'No completed tasks yet.'}
                </p>
              </li>
            ) : (
              tasksForSelectedDate.map(t => (
                <li key={t.id} className={`task-item ${t.done ? 'completed' : ''}`}>
                  <label className="task-label">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={t.done}
                      onChange={() => toggleTodo(t.id)}
                    />
                    <span className="task-text">{t.text}</span>
                  </label>
                  <button className="task-delete" onClick={() => removeTodo(t.id)}>✖</button>
                </li>
              ))
            )}
          </ul>

          {todos.length > 0 && ( 
            <button className="clear-all-btn" onClick={handleClearAll}>
              Clear All Tasks
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="page-footer">
          {lastSaved && (
            <div className="last-saved">Last saved: {new Date(lastSaved).toLocaleTimeString()}</div>
          )}
        </div>
      </div>
    </div>
  );
}