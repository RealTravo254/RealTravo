import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { useAuth } from './lib/AuthContext';
import Explore from './pages/explore';
import ListingDetail from './pages/ListingDetail';
import Auth from './pages/Auth';
import MyTrips from './pages/MyTrips';
import Wallet from './pages/Wallet';
import Host from './pages/Host';
import ComingSoon from './pages/ComingSoon';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Legal from './pages/Legal';
import BookingDetail from './pages/BookingDetail';
import ScanQR from './pages/ScanQR';
import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import AdminListings from './pages/admin/AdminListings';
import AdminProviders from './pages/admin/AdminProviders';
import AdminPayouts from './pages/admin/AdminPayouts';
import AdminUsers from './pages/admin/AdminUsers';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="center muted">Loading…</p>;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/airport-transfer" element={<ComingSoon title="Airport transfer" />} />
          <Route path="/custom-trip" element={<ComingSoon title="Custom trip" />} />
          <Route path="/legal/:kind" element={<Legal />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/trips" element={<Protected><MyTrips /></Protected>} />
          <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/booking/:id" element={<Protected><BookingDetail /></Protected>} />
          <Route path="/host/scan" element={<Protected><ScanQR /></Protected>} />
          <Route path="/wallet" element={<Protected><Wallet /></Protected>} />
          <Route path="/host" element={<Protected><Host /></Protected>} />
          <Route path="/admin" element={<Protected><AdminLayout /></Protected>}>
            <Route index element={<AdminHome />} />
            <Route path="listings" element={<AdminListings />} />
            <Route path="providers" element={<AdminProviders />} />
            <Route path="payouts" element={<AdminPayouts />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
          <Route path="*" element={<p className="center">Page not found.</p>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}