import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { getItems } from '../services/storage';
import { isItemResolved, sortItemsNewestFirst } from '../utils/itemSorting';

function Dashboard() {
  const [items, setItems] = useState(() => sortItemsNewestFirst(getItems()));

  const recentItems = items.slice(0, 4);

  const stats = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        acc.total += 1;
        if (isItemResolved(item)) {
          acc.resolved += 1;
        } else if (item.status === 'lost') {
          acc.lost += 1;
        } else if (item.status === 'found') {
          acc.found += 1;
        }
        return acc;
      },
      { total: 0, lost: 0, found: 0, resolved: 0 }
    );
  }, [items]);

  const handleRefresh = () => {
    setItems(sortItemsNewestFirst(getItems()));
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
        <h2>Campus Summary</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <ClipboardList size={20} aria-hidden="true" />
            <div>
              <p className="stat-number">{stats.total}</p>
              <p className="stat-label">Total Reports</p>
            </div>
          </div>
          <div className="stat-card stat-lost">
            <AlertCircle size={20} aria-hidden="true" />
            <div>
              <p className="stat-number">{stats.lost}</p>
              <p className="stat-label">Active Lost</p>
            </div>
          </div>
          <div className="stat-card stat-found">
            <CheckCircle2 size={20} aria-hidden="true" />
            <div>
              <p className="stat-number">{stats.found}</p>
              <p className="stat-label">Active Found</p>
            </div>
          </div>
          <div className="stat-card stat-resolved">
            <BadgeCheck size={20} aria-hidden="true" />
            <div>
              <p className="stat-number">{stats.resolved}</p>
              <p className="stat-label">Claimed / Returned</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-header">
          <h2>Newest Reports</h2>
          <button
            type="button"
            className="btn-secondary btn-icon"
            onClick={handleRefresh}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Refresh List</span>
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={32} aria-hidden="true" />
            <h3>No reports yet</h3>
            <p>
              Be the first to report a lost or found item on campus.
            </p>
          </div>
        ) : (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
