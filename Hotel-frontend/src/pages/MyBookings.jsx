import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    
    console.log("=== DEBUG INFO ===");
    console.log("Token exists:", !!token);
    console.log("UserId:", userId);
    console.log("UserId type:", typeof userId);
    
    if (!token) {
      console.log("No token found");
      setLoading(false);
      return;
    }
    
    if (!userId) {
      console.log("No userId found - please login again");
      setError("User not found. Please login again.");
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      console.log(`Fetching: /api/bookings/user/${userId}`);
      const response = await API.get(`/api/bookings/user/${userId}`);
      console.log("API Response:", response.data);
      console.log("Is array?", Array.isArray(response.data));
      console.log("Number of bookings:", response.data?.length || 0);
      
      if (Array.isArray(response.data)) {
        setBookings(response.data);
      } else {
        setBookings([]);
        console.error("Response is not an array:", response.data);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      console.error("Error response:", error.response);
      setError(error.response?.data?.message || "Failed to load bookings");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      setCancellingId(bookingId);
      try {
        await API.delete(`/api/bookings/${bookingId}`);
        await fetchBookings(); // Refresh the list
        alert("Booking cancelled successfully!");
      } catch (error) {
        console.error("Error cancelling booking:", error);
        alert("Failed to cancel booking. Please try again.");
      } finally {
        setCancellingId(null);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'CONFIRMED':
        return <span className="status-badge confirmed">✓ Confirmed</span>;
      case 'CANCELLED':
        return <span className="status-badge cancelled">✗ Cancelled</span>;
      default:
        return <span className="status-badge pending">⏳ Pending</span>;
    }
  };

  const canCancel = (checkInDate, status) => {
    if (!checkInDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkIn = new Date(checkInDate);
    return status === 'CONFIRMED' && checkIn > today;
  };

  const token = localStorage.getItem("token");

  if (!token) {
    return (
      <div className="bookings-container">
        <div className="login-required">
          <span className="lock-icon">🔒</span>
          <h2>Login Required</h2>
          <p>Please login to view your bookings</p>
          <Link to="/login" className="login-redirect-btn">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bookings-loading">
        <div className="spinner"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="bookings-container fade-in">
      <div className="bookings-header">
        <h1>My Bookings</h1>
        <p>Manage your hotel reservations</p>
      </div>

      {error && (
        <div className="error-message" style={{textAlign: 'center', marginBottom: '1rem'}}>
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="no-bookings">
          <span className="empty-icon">📅</span>
          <h3>No bookings yet</h3>
          <p>Start exploring hotels and make your first booking!</p>
          <Link to="/" className="browse-hotels-btn">Browse Hotels</Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div key={booking.id} className="booking-card">
              <div className="booking-header">
                <div className="booking-id">
                  <span className="id-label">Booking ID:</span>
                  <span className="id-number">#{booking.id}</span>
                </div>
                {getStatusBadge(booking.bookingStatus)}
              </div>

              <div className="booking-body">
                <div className="hotel-info">
                  <h3>{booking.hotel?.name || "Hotel Name"}</h3>
                  <p className="hotel-location">📍 {booking.hotel?.location || "Location"}</p>
                  <p className="hotel-rating">⭐ {booking.hotel?.rating || "N/A"} / 5</p>
                </div>

                <div className="room-info">
                  <div className="room-detail">
                    <span className="room-icon">
                      {booking.room?.roomType === "Suite" ? "👑" : 
                       booking.room?.roomType === "Deluxe" ? "✨" : 
                       booking.room?.roomType?.includes("View") ? "🌊" : "🏠"}
                    </span>
                    <div>
                      <p className="room-type">{booking.room?.roomType || "Room Type"}</p>
                      <p className="room-number">Room No: {booking.room?.roomNumber || "N/A"}</p>
                    </div>
                  </div>
                  <p className="room-price">₹{(booking.room?.pricePerNight || 0).toLocaleString()} / night</p>
                </div>

                <div className="booking-dates">
                  <div className="date-box">
                    <span className="date-label">Check-in</span>
                    <span className="date-value">{formatDate(booking.checkInDate)}</span>
                  </div>
                  <div className="date-arrow">→</div>
                  <div className="date-box">
                    <span className="date-label">Check-out</span>
                    <span className="date-value">{formatDate(booking.checkOutDate)}</span>
                  </div>
                </div>

                <div className="booking-footer">
                  <div className="total-price">
                    <span>Total Paid:</span>
                    <strong>₹{(booking.totalPrice || 0).toLocaleString()}</strong>
                  </div>
                  <div className="booking-date">
                    Booked on: {formatDateTime(booking.bookingDate)}
                  </div>
                  {canCancel(booking.checkInDate, booking.bookingStatus) && (
                    <button 
                      onClick={() => handleCancelBooking(booking.id)}
                      className="cancel-btn"
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                    </button>
                  )}
                  {booking.bookingStatus === "CANCELLED" && (
                    <div className="cancelled-badge">Booking Cancelled</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;