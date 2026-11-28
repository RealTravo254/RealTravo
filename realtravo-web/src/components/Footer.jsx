import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot">
        <img src="/logo.png" alt="RealTravo" className="logo" />
        <p>Real places, real hosts, booked in minutes.</p>
        <Link to="/explore">Explore all</Link>
        <Link to="/legal">Legal</Link>
        <small>© {new Date().getFullYear()} RealTravo</small>
      </div>
    </footer>
  );
}
