import "./Header.css";
function Header() {
  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand-mark">S</span>
        <div>
          <p className="brand-name">Shopper Stop</p>
          <p className="brand-tagline">Simple shopping, made easy</p>
        </div>
      </div>

      <div className="profile-placeholder">
        <span className="profile-icon">P</span>
        <span>Profile</span>
      </div>
    </header>
  );
}

export default Header;