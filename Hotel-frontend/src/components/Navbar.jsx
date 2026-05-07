import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");
  const [searchLocation, setSearchLocation] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    navigate("/login");
  };

  const handleLogoClick = () => {
    navigate("/");
    setSearchLocation("");
  };

  const handleSearch = () => {
    if (searchLocation.trim()) {
      navigate(`/?search=${encodeURIComponent(searchLocation)}`);
      setSearchLocation("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* LEFT SIDE - Logo */}
        <div className="nav-left">
          <Link to="/" className="logo" onClick={handleLogoClick}>
            <span className="logo-icon">🏨</span>
            <span className="logo-text">HotelBooking</span>
          </Link>
        </div>

        {/* MIDDLE - Search Bar */}
        <div className="nav-middle">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search by city..."
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              onKeyPress={handleKeyPress}
              className="nav-search-input"
            />
            <button onClick={handleSearch} className="nav-search-btn">🔍</button>
          </div>
        </div>

        {/* RIGHT SIDE - Navigation Links */}
        <div className="nav-right">
          <Link to="/" className="nav-link" onClick={handleLogoClick}>Home</Link>
          
          {token ? (
            <>
              <Link to="/my-bookings" className="nav-link">My Bookings</Link>
              <div className="user-info">
                <span className="user-email">{email}</span>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link login-link">Login</Link>
              <Link to="/register" className="btn-register">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;