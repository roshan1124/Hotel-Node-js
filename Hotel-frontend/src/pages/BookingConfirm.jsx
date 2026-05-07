import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import API from "../api/api";  // ← ADD THIS IMPORT
import "./BookingConfirm.css";

function BookingConfirm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { hotel, room } = location.state || {};

  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // If no hotel/room data, redirect to home
  if (!hotel || !room) {
    return (
      <div className="booking-error">
        <h2>No booking information found</h2>
        <Link to="/" className="back-home-btn">Back to Home</Link>
      </div>
    );
  }

  // Calculate number of nights and total price
  const calculateTotal = () => {
    if (checkInDate && checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      if (nights > 0) {
        return nights * room.pricePerNight;
      }
    }
    return room.pricePerNight;
  };

  const getNights = () => {
    if (checkInDate && checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      return nights > 0 ? nights : 0;
    }
    return 0;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!checkInDate || !checkOutDate) {
      setError("Please select check-in and check-out dates");
      setLoading(false);
      return;
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkIn >= checkOut) {
      setError("Check-out date must be after check-in date");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token) {
      setError("Please login to book a room");
      setTimeout(() => navigate("/login"), 1500);
      setLoading(false);
      return;
    }

    if (!userId) {
      setError("User ID not found. Please login again.");
      setTimeout(() => navigate("/login"), 1500);
      setLoading(false);
      return;
    }

    // REAL BACKEND CODE - This saves to database
    try {
      await API.post(`/api/bookings`, null, {
        params: {
          userId: userId,
          roomId: room.id,
          checkInDate: checkInDate,
          checkOutDate: checkOutDate
        }
      });
      alert("Booking confirmed successfully!");
      navigate("/my-bookings");
    } catch (err) {
      console.error("Booking error:", err);
      setError(err.response?.data?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = calculateTotal();
  const nights = getNights();

  return (
    <div className="booking-container fade-in">
      <div className="booking-grid">
        {/* Left Side - Booking Form */}
        <div className="booking-form-section">
          <h2>Complete Your Booking</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleBooking} className="booking-form">
            <div className="form-group">
              <label>Check-in Date</label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </div>

            <div className="form-group">
              <label>Check-out Date</label>
              <input
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                min={checkInDate || new Date().toISOString().split("T")[0]}
                required
              />
            </div>

            {nights > 0 && (
              <div className="booking-summary">
                <h3>Booking Summary</h3>
                <div className="summary-row">
                  <span>Room Type:</span>
                  <strong>{room.roomType}</strong>
                </div>
                <div className="summary-row">
                  <span>Number of Nights:</span>
                  <strong>{nights}</strong>
                </div>
                <div className="summary-row">
                  <span>Price per Night:</span>
                  <strong>₹{room.pricePerNight.toLocaleString()}</strong>
                </div>
                <div className="summary-row total">
                  <span>Total Amount:</span>
                  <strong>₹{totalPrice.toLocaleString()}</strong>
                </div>
              </div>
            )}

            <button type="submit" className="confirm-booking-btn" disabled={loading}>
              {loading ? "Processing..." : "Confirm Booking →"}
            </button>
          </form>
        </div>

        {/* Right Side - Hotel & Room Info */}
        <div className="booking-info-section">
          <div className="hotel-info-card">
            <h3>🏨 Hotel Information</h3>
            <h4>{hotel.name}</h4>
            <p className="hotel-location">📍 {hotel.location}</p>
            <p className="hotel-rating">⭐ {hotel.rating} / 5</p>
          </div>

          <div className="room-info-card">
            <h3>🛏️ Room Information</h3>
            <div className="room-detail">
              <span className="room-type-icon">
                {room.roomType === "Suite" ? "👑" : 
                 room.roomType === "Deluxe" ? "✨" : 
                 room.roomType.includes("View") ? "🌊" : "🏠"}
              </span>
              <div>
                <p className="room-type">{room.roomType}</p>
                <p className="room-number">Room Number: {room.roomNumber}</p>
              </div>
            </div>
            <div className="room-price-detail">
              <span>Price per night:</span>
              <strong>₹{room.pricePerNight.toLocaleString()}</strong>
            </div>
          </div>

          <div className="cancellation-policy">
            <h4>ℹ️ Cancellation Policy</h4>
            <p>Free cancellation up to 24 hours before check-in</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirm;