import { Link, NavLink } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <PackageSearch size={20} />
          <span>Campus Lost &amp; Found</span>
        </Link>

        {/* TODO: Add a responsive mobile menu toggle for smaller screens */}
        <nav className="navbar-links" aria-label="Main navigation">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/browse">Browse Items</NavLink>
          <NavLink to="/report-lost">Report Lost</NavLink>
          <NavLink to="/report-found">Report Found</NavLink>
          <NavLink to="/about">About / Help</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
