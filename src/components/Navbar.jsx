import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, PackageSearch, X } from 'lucide-react';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <PackageSearch size={20} aria-hidden="true" />
          <span>Campus Lost &amp; Found</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav
          id="main-nav"
          className={`navbar-links${menuOpen ? ' is-open' : ''}`}
          aria-label="Main navigation"
        >
          <NavLink to="/" end onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/browse" onClick={closeMenu}>
            Browse Items
          </NavLink>
          <NavLink to="/report-lost" onClick={closeMenu}>
            Report Lost
          </NavLink>
          <NavLink to="/report-found" onClick={closeMenu}>
            Report Found
          </NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            About / Help
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
