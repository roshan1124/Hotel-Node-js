import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../api/api";
import "./Home.css";

function Home() {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const locationParam = useLocation();

  // Filter states
  const [priceRange, setPriceRange] = useState({ min: 0, max: 20000 });
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Available amenities
  const amenitiesList = ["Swimming Pool", "Free WiFi", "Restaurant", "Spa", "Gym", "Parking", "Room Service", "Bar"];

  // Fetch all hotels from backend
  const fetchAllHotels = async () => {
    setLoading(true);
    try {
      const response = await API.get("/api/hotels");
      if (Array.isArray(response.data)) {
        setHotels(response.data);
        setFilteredHotels(response.data);
      } else if (response.data && typeof response.data === 'object') {
        setHotels([response.data]);
        setFilteredHotels([response.data]);
      } else {
        setHotels([]);
        setFilteredHotels([]);
      }
    } catch (error) {
      console.error("Error fetching hotels:", error);
      setHotels([]);
      setFilteredHotels([]);
    } finally {
      setLoading(false);
    }
  };

  // Search hotels by location
  const searchHotelsByLocation = async (location) => {
    setLoading(true);
    try {
      const response = await API.get(`/api/hotels/search?location=${location}`);
      if (Array.isArray(response.data)) {
        setHotels(response.data);
        applyFilters(response.data);
      } else {
        setHotels([]);
        setFilteredHotels([]);
      }
    } catch (error) {
      console.error("Error searching hotels:", error);
      setHotels([]);
      setFilteredHotels([]);
    } finally {
      setLoading(false);
    }
  };

  // Apply all filters
  const applyFilters = (hotelList = hotels) => {
    let filtered = [...hotelList];

    // Filter by price range (based on room prices)
    filtered = filtered.filter(hotel => {
      // Get minimum room price for this hotel
      const minRoomPrice = hotel.rooms?.[0]?.pricePerNight || 0;
      return minRoomPrice >= priceRange.min && minRoomPrice <= priceRange.max;
    });

    // Filter by amenities (if any selected)
    if (selectedAmenities.length > 0) {
      filtered = filtered.filter(hotel => {
        // Check if hotel has selected amenities
        // This assumes hotel has an amenities array
        const hotelAmenities = hotel.amenities || [];
        return selectedAmenities.every(amenity => 
          hotelAmenities.some(h => h.toLowerCase().includes(amenity.toLowerCase()))
        );
      });
    }

    setFilteredHotels(filtered);
  };

  // Handle price range change
  const handlePriceChange = (type, value) => {
    const newRange = { ...priceRange, [type]: parseInt(value) };
    setPriceRange(newRange);
    setTimeout(() => applyFilters(), 100);
  };

  // Handle amenity selection
  const handleAmenityToggle = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
    setTimeout(() => applyFilters(), 100);
  };

  // Reset all filters
  const resetFilters = () => {
    setPriceRange({ min: 0, max: 20000 });
    setSelectedAmenities([]);
    setFilteredHotels(hotels);
  };

  useEffect(() => {
    const params = new URLSearchParams(locationParam.search);
    const query = params.get("search");
    
    if (query) {
      setSearchQuery(query);
      searchHotelsByLocation(query);
    } else {
      setSearchQuery("");
      fetchAllHotels();
    }
  }, [locationParam.search]);

  useEffect(() => {
    applyFilters();
  }, [hotels]);

  return (
    <div className="home-container fade-in">
      <div className="hero-section">
        <h1 className="hero-title">Find Your Perfect Stay</h1>
        <p className="hero-subtitle">Discover amazing hotels at the best prices</p>
        {searchQuery && (
          <div className="search-badge">
            Showing results for: <strong>"{searchQuery}"</strong>
          </div>
        )}
        
        {/* Filter Toggle Button */}
        <button 
          className="filter-toggle-btn"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? "Hide Filters ▲" : "Show Filters ▼"}
        </button>
      </div>

      {/* Filters Section */}
      {showFilters && (
        <div className="filters-section">
          {/* Price Range Filter */}
          <div className="filter-group">
            <h4>💰 Price Range (per night)</h4>
            <div className="price-range">
              <div className="price-input">
                <label>Min: ₹{priceRange.min}</label>
                <input
                  type="range"
                  min="0"
                  max="20000"
                  step="500"
                  value={priceRange.min}
                  onChange={(e) => handlePriceChange('min', e.target.value)}
                />
              </div>
              <div className="price-input">
                <label>Max: ₹{priceRange.max}</label>
                <input
                  type="range"
                  min="0"
                  max="20000"
                  step="500"
                  value={priceRange.max}
                  onChange={(e) => handlePriceChange('max', e.target.value)}
                />
              </div>
            </div>
            <div className="price-value-display">
              ₹{priceRange.min} - ₹{priceRange.max}
            </div>
          </div>

          {/* Amenities Filter */}
          <div className="filter-group">
            <h4>✨ Amenities</h4>
            <div className="amenities-grid">
              {amenitiesList.map((amenity) => (
                <label key={amenity} className="amenity-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Reset Filters Button */}
          <button className="reset-filters-btn" onClick={resetFilters}>
            Reset All Filters
          </button>
        </div>
      )}

      {/* Results Count */}
      <div className="results-count">
        Found {filteredHotels.length} hotels
      </div>

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading amazing hotels...</p>
        </div>
      ) : (
        <div className="hotels-grid">
          {filteredHotels.map((hotel) => (
            <div key={hotel.id} className="hotel-card">
              <div className="hotel-image-wrapper">
                {hotel.imageUrl ? (
                  <img 
                    src={hotel.imageUrl} 
                    alt={hotel.name} 
                    className="hotel-image"
                  />
                ) : (
                  <div className="hotel-image-placeholder">
                    <span className="placeholder-icon">🏨</span>
                  </div>
                )}
                <div className="rating-badge">
                  <span className="star-icon">⭐</span>
                  <span>{hotel.rating}</span>
                </div>
              </div>

              <div className="hotel-details">
                <h3 className="hotel-name">{hotel.name}</h3>
                <div className="hotel-location">
                  <span className="location-icon">📍</span>
                  <span>{hotel.location}</span>
                </div>
                <p className="hotel-description">
                  {hotel.description?.substring(0, 80)}...
                </p>
                <div className="hotel-footer">
                  <div className="price-info">
                    <span className="price-label">Starting from</span>
                    <span className="price-value">₹{hotel.rooms?.[0]?.pricePerNight || 2999}</span>
                    <span className="price-night">/night</span>
                  </div>
                  <Link to={`/hotel/${hotel.id}`} className="view-details-btn">
                    View Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredHotels.length === 0 && !loading && (
        <div className="no-results">
          <p>No hotels match your filters. Try adjusting your criteria!</p>
          <button onClick={resetFilters} className="reset-link">Reset Filters</button>
        </div>
      )}
    </div>
  );
}

export default Home;