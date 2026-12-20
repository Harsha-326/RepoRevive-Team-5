import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ClipboardList } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { getItems } from '../services/storage';

function Dashboard() {
  const items = getItems();
  const recentItems = items.slice(0, 4);

  // TODO: Calculate statistics dynamically from stored items in localStorage
  const staticStats = {
    total: 10,
    lost: 5,
    found: 5,
  };

  const handleRefresh = () => {
    // TODO: Reload items from localStorage and update dashboard state
    console.log('TODO: Refresh dashboard items');
  };

  return (
    <div className="page-container">
      <section className="hero-box">
        <h1>Campus Lost &amp; Found</h1>
        <p>
          A central place for students to report lost belongings, post found
          items, and check recent campus reports.
        </p>
        <div className="hero-actions">
          <Link to="/report-lost" className="btn-primary">
            Report Lost Item
          </Link>
          <Link to="/report-found" className="btn-secondary">
            Report Found Item
          </Link>
          <Link to="/browse" className="btn-link">
            Browse All Items
          </Link>
        </div>
      </section>

      <section className="section-block">
        <h2>Summary (Static Placeholder)</h2>
        {/* TODO: Replace hardcoded counts with live counts from getItems() */}
        <div className="stats-grid">
          <div className="stat-card">
            <ClipboardList size={18} />
            <div>
              <p className="stat-number">{staticStats.total}</p>
              <p className="stat-label">Total Reports</p>
            </div>
          </div>
          <div className="stat-card">
            <AlertCircle size={18} />
            <div>
              <p className="stat-number">{staticStats.lost}</p>
              <p className="stat-label">Lost Items</p>
            </div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={18} />
            <div>
              <p className="stat-number">{staticStats.found}</p>
              <p className="stat-label">Found Items</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-header">
          <h2>Recently Added Sample Items</h2>
          <button type="button" className="btn-secondary" onClick={handleRefresh}>
            Refresh List
          </button>
        </div>

        {/* TODO: Add empty state if no items exist */}
        <div className="items-grid">
          {recentItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
