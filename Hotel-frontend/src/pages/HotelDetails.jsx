import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../api/api";
import "./HotelDetails.css";

function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchHotelDetails = async () => {
      setLoading(true);
      try {
        // Fetch hotel details from backend
        const hotelResponse = await API.get(`/api/hotels/${id}`);
        setHotel(hotelResponse.data);
        
        // Fetch rooms for this hotel
        const roomsResponse = await API.get(`/api/hotels/${id}/rooms`);
        setRooms(roomsResponse.data);
      } catch (error) {
        console.error("Error fetching hotel details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchHotelDetails();
    }
  }, [id]);

  const handleBookNow = (room) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to book a room");
      navigate("/login");
      return;
    }
    navigate("/booking", {
      state: {
        hotel: hotel,
        room: room,
      },
    });
  };

  if (loading) {
    return (
      <div className="details-loading">
        <div className="spinner"></div>
        <p>Loading hotel details...</p>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="details-error">
        <h2>Hotel not found</h2>
        <Link to="/" className="back-home-btn">Back to Home</Link>
      </div>
    );
  }

  // Sample gallery images (you can replace with actual hotel images)
  const galleryImages = [
    hotel.imageUrl,
    "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b",
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39",
  ].filter(Boolean);

  return (
    <div className="details-container fade-in">
      {/* Hero Section with Hotel Image */}
      <div className="hotel-hero">
        <img 
          src={hotel.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} 
          alt={hotel.name}
          className="hero-bg-image"
        />
        <div className="hero-overlay">
          <div className="hero-content">
            <h1 className="hotel-title">{hotel.name}</h1>
            <div className="hotel-meta">
              <span className="meta-badge">
                <span className="meta-icon">⭐</span>
                <span>{hotel.rating} / 5</span>
              </span>
              <span className="meta-badge">
                <span className="meta-icon">📍</span>
                <span>{hotel.location}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="details-content">
        {/* Description Card */}
        <div className="info-card">
          <div className="card-header">
            <span className="card-icon">🏨</span>
            <h2>About This Hotel</h2>
          </div>
          <p className="description-text">{hotel.description}</p>
        </div>

        {/* Rooms Section */}
        <div className="rooms-wrapper">
          <div className="section-header">
            <span className="section-icon">🛏️</span>
            <h2>Available Rooms</h2>
          </div>
          
          {rooms.length === 0 ? (
            <div className="no-rooms">
              <p>No rooms available for this hotel.</p>
            </div>
          ) : (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <div key={room.id} className="room-card">
                  <div className="room-card-header">
                    <div className="room-type-icon">
                      {room.roomType === "Suite" ? "👑" : 
                       room.roomType === "Deluxe" ? "✨" : 
                       room.roomType.includes("View") ? "🌊" : 
                       room.roomType === "Standard" ? "🏠" : "🛏️"}
                    </div>
                    <div className="room-type-info">
                      <h3 className="room-type">{room.roomType}</h3>
                      <p className="room-number">Room #{room.roomNumber}</p>
                    </div>
                  </div>
                  
                  <div className="room-details">
                    <div className="price-section">
                      <span className="price-currency">₹</span>
                      <span className="price-amount">{room.pricePerNight.toLocaleString()}</span>
                      <span className="price-period">/ night</span>
                    </div>
                    <div className="availability-section">
                      <span className="availability-badge">
                        {room.totalRooms} rooms available
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleBookNow(room)}
                    className="book-now-btn"
                  >
                    Book Now <span className="btn-arrow">→</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HotelDetails;