import { createContext, useContext, useState } from 'react';

// Seed data
const INITIAL_USERS = [
  { id: 1, name: 'Sam Pearce', email: 'sam@langridgeorganic.com', role: 'manager', department: 'Management', pin: '1234', holidayAllowance: 25 },
  { id: 2, name: 'Alice Green', email: 'alice@langridgeorganic.com', role: 'staff', department: 'Production', pin: '2222', holidayAllowance: 20 },
  { id: 3, name: 'Ben Wood', email: 'ben@langridgeorganic.com', role: 'staff', department: 'Logistics', pin: '3333', holidayAllowance: 20 },
  { id: 4, name: 'Clara Mills', email: 'clara@langridgeorganic.com', role: 'staff', department: 'Sales', pin: '4444', holidayAllowance: 20 },
];

const today = new Date().toISOString().slice(0, 10);

const INITIAL_HOLIDAYS = [
  { id: 1, userId: 2, startDate: '2026-07-14', endDate: '2026-07-18', days: 5, reason: 'Summer holiday', status: 'approved', submittedAt: '2026-06-01', reviewedBy: 1 },
  { id: 2, userId: 3, startDate: '2026-08-03', endDate: '2026-08-07', days: 5, reason: 'Family trip', status: 'pending', submittedAt: '2026-06-10' },
  { id: 3, userId: 4, startDate: '2026-07-28', endDate: '2026-07-29', days: 2, reason: 'Personal days', status: 'approved', submittedAt: '2026-06-05', reviewedBy: 1 },
];

const INITIAL_CLOCK_ENTRIES = [];

const INITIAL_SICKNESS = [
  { id: 1, userId: 3, startDate: '2026-06-09', endDate: '2026-06-10', returnDate: '2026-06-11', reason: 'Flu', symptoms: 'Fever, fatigue', contactedManager: true, doctorVisit: false, status: 'acknowledged', submittedAt: '2026-06-09' },
];

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [users] = useState(INITIAL_USERS);
  const [holidays, setHolidays] = useState(INITIAL_HOLIDAYS);
  const [clockEntries, setClockEntries] = useState(INITIAL_CLOCK_ENTRIES);
  const [sickness, setSickness] = useState(INITIAL_SICKNESS);

  function login(userId) {
    const user = users.find(u => u.id === userId);
    setCurrentUser(user);
  }

  function logout() { setCurrentUser(null); }

  function clockIn(userId) {
    const now = new Date();
    setClockEntries(prev => [...prev, {
      id: Date.now(),
      userId,
      date: now.toISOString().slice(0, 10),
      clockIn: now.toISOString(),
      clockOut: null,
    }]);
  }

  function clockOut(entryId) {
    setClockEntries(prev => prev.map(e =>
      e.id === entryId ? { ...e, clockOut: new Date().toISOString() } : e
    ));
  }

  function getTodayEntry(userId) {
    const todayStr = new Date().toISOString().slice(0, 10);
    return clockEntries.find(e => e.userId === userId && e.date === todayStr && !e.clockOut) || null;
  }

  function getLastEntry(userId) {
    const todayStr = new Date().toISOString().slice(0, 10);
    return clockEntries.find(e => e.userId === userId && e.date === todayStr) || null;
  }

  function submitHoliday(data) {
    setHolidays(prev => [...prev, {
      id: Date.now(),
      ...data,
      status: 'pending',
      submittedAt: new Date().toISOString().slice(0, 10),
    }]);
  }

  function reviewHoliday(id, status, reviewerId) {
    setHolidays(prev => prev.map(h =>
      h.id === id ? { ...h, status, reviewedBy: reviewerId } : h
    ));
  }

  function submitSickness(data) {
    setSickness(prev => [...prev, {
      id: Date.now(),
      ...data,
      status: 'pending',
      submittedAt: new Date().toISOString().slice(0, 10),
    }]);
  }

  function acknowledgeSickness(id) {
    setSickness(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'acknowledged' } : s
    ));
  }

  function getUserHolidayUsed(userId) {
    return holidays
      .filter(h => h.userId === userId && h.status === 'approved')
      .reduce((sum, h) => sum + h.days, 0);
  }

  function getUser(id) { return users.find(u => u.id === id); }

  return (
    <AppContext.Provider value={{
      currentUser, users, holidays, clockEntries, sickness,
      login, logout, clockIn, clockOut, getTodayEntry, getLastEntry,
      submitHoliday, reviewHoliday, submitSickness, acknowledgeSickness,
      getUserHolidayUsed, getUser,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() { return useContext(AppContext); }
