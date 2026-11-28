import { Link } from 'react-router-dom';
export default function ComingSoon({ title }) {
  return (
    <div className="wrap center">
      <h1>{title}</h1>
      <p className="muted">This is available in the RealTravo app. The website version is coming soon.</p>
      <Link className="btn" to="/explore">Browse places</Link>
    </div>
  );
}