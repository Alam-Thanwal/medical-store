function Navbar({ onMenuClick }) {
  return (
    <header className="navbar">

      <div className="navbar-left">

        {/* Mobile Menu Button */}
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          ☰
        </button>

        <h2>Medical Store</h2>

      </div>

    </header>
  );
}

export default Navbar;