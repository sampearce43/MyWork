import { useState } from 'react';
import { AppProvider, useApp } from './store.jsx';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ClockPage from './components/ClockPage';
import HolidayRequest from './components/HolidayRequest';
import HolidayCalendar from './components/HolidayCalendar';
import SicknessPage from './components/SicknessPage';
import AdminView from './components/AdminView';
import FireRollCall from './components/FireRollCall';
import DriverIncidentPage from './components/DriverIncidentPage';

function AppContent() {
  const { currentUser } = useApp();
  const [page, setPage] = useState('dashboard');

  if (!currentUser) return <Login />;

  return (
    <Layout page={page} setPage={setPage}>
      {page === 'dashboard' && <Dashboard setPage={setPage} />}
      {page === 'clock' && <ClockPage />}
      {page === 'holiday-request' && <HolidayRequest />}
      {page === 'holiday-calendar' && <HolidayCalendar />}
      {page === 'sickness' && <SicknessPage />}
      {page === 'admin' && currentUser.role === 'manager' && <AdminView />}
      {page === 'fire' && currentUser.role === 'manager' && <FireRollCall />}
      {page === 'driver-incident' && <DriverIncidentPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
