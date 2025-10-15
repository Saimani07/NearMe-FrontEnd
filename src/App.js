import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [data, setData] = useState([]);
  const [dataType, setDataType] = useState("Movies");
  const [currentEndpoint, setCurrentEndpoint] = useState("listMovies");
  const [userLocation, setUserLocation] = useState("Rajamahendravaram");
  const [searchText, setSearchText] = useState("Rajamahendravaram");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // New state for theme management
  const [theme, setTheme] = useState('dark');

  const backend = "http://localhost:8080";

  // Function to toggle the theme
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  // This effect applies the theme class to the body
  useEffect(() => {
    document.body.className = ''; // Clear previous theme
    document.body.classList.add(`${theme}-theme`);
  }, [theme]);

  const fetchData = async (endpoint, label) => {
    if (!userLocation) return;
    setIsLoading(true);
    setError(null);
    try {
      setDataType(label);
      setCurrentEndpoint(endpoint);
      const url = `${backend}/${endpoint}?location=${encodeURIComponent(userLocation)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(`Could not fetch ${label}. Is the backend server running?`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentEndpoint, dataType);
  }, [userLocation]);

  const handleSearch = () => setUserLocation(searchText);
  const openModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };
  const closeModal = () => setIsModalOpen(false);

  const categories = [
    { name: "Movies", endpoint: "listMovies", icon: "https://cdn-icons-png.flaticon.com/512/2809/2809200.png" },
    { name: "Restaurants", endpoint: "listRestaurants", label: "Restaurants", icon: "https://cdn-icons-png.flaticon.com/512/857/857681.png" },
    { name: "Shops", endpoint: "listShops", icon: "https://cdn-icons-png.flaticon.com/512/2928/2928859.png" },
    { name: "Locations", endpoint: "listLocations", icon: "https://cdn-icons-png.flaticon.com/512/3223/3223126.png" },
    { name: "Events", endpoint: "listEvents", icon: "https://cdn-icons-png.flaticon.com/512/2232/2232658.png" },
    { name: "Activities", endpoint: "listActivities", icon: "https://cdn-icons-png.flaticon.com/512/3048/3048304.png" },
  ];

  const renderCard = (item) => {
    const title = item.title || item.name;
    const rating = item.rating > 0 ? `⭐ ${item.rating}` : '';
    const image = item.poster || item.image;
    const location = item.location || item.area || item.venue || item.place;

    return (
        <div key={item.id} className="summary-card" onClick={() => openModal(item)}>
            {image && <img src={`data:image/jpeg;base64,${image}`} alt={title} />}
            <div className="summary-card-content">
                <h4>{title}</h4>
                {location && <p>📍 {location}</p>}
                {rating && <p className="rating">{rating}</p>}
            </div>
        </div>
    );
  };

  const renderContent = () => {
    if (isLoading) return <div className="feedback-container"><div className="loader"></div></div>;
    if (error) return <div className="feedback-container">{error}</div>;
    if (data.length > 0) return <div className="card-grid">{data.map(renderCard)}</div>;
    return <div className="feedback-container"><p>No results found for "{userLocation}".</p></div>;
  };

  return (
    <>
      <header className="app-header">
        <div className="logo">NearMe</div>
        <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>
      <main className="container">
        <section className="hero">
            <div className="hero-content">
                <h1>Explore What's Near You</h1>
                <p>Find the best places to eat, shop, and visit in your city.</p>
                <div className="search-bar">
                    <input type="text" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="e.g., Hyderabad" />
                    <button className="btn" onClick={handleSearch}>Search</button>
                </div>
            </div>
        </section>

        <section className="category-section">
            <div className="category-grid">
              {categories.map(cat => (
                  <div key={cat.name} className="category-card" onClick={() => fetchData(cat.endpoint, cat.label || cat.name)}>
                      <img src={cat.icon} alt={cat.name} />
                      <h3>{cat.name}</h3>
                  </div>
              ))}
            </div>
        </section>

        <section className="results-section">
            <h2>{dataType ? `Showing ${dataType}` : "Select a category"}</h2>
            {renderContent()}
        </section>
      </main>

      {isModalOpen && <DetailsModal item={selectedItem} dataType={dataType} onClose={closeModal} />}
      <footer className="footer">
          <p>&copy; {new Date().getFullYear()} NearMe. All Rights Reserved.</p>
      </footer>
    </>
  );
}

// --- MODAL AND DETAIL COMPONENTS (No changes needed) ---
const DetailsModal=({item,dataType,onClose})=>{const title=item.title||item.name,image=item.poster||item.image;return<div className="modal-overlay" onClick={onClose}><div className="modal-content" onClick={e=>e.stopPropagation()}><button className="close-button" onClick={onClose}>&times;</button>{image&&<img className="modal-image" src={`data:image/jpeg;base64,${image}`} alt={title}/>}<h2>{title}</h2>{dataType==="Movies"&&<SeatingChart seating={item.seatingLayout}/>}{dataType==="Restaurants"&&<MenuDisplay menu={item.menu}/>}{(dataType==="Activities"||dataType==="Events")&&<TimeSlotDisplay slots={item.availableSlots}/>}{dataType!=="Movies"&&dataType!=="Restaurants"&&dataType!=="Activities"&&dataType!=="Events"&&<pre>{JSON.stringify(item,null,2)}</pre>}</div></div>},SeatingChart=({seating})=>{if(!seating||seating.length===0)return<div>No seating information available.</div>;const rows=seating.reduce((acc,seat)=>{(acc[seat.seatRow]=acc[seat.seatRow]||[]).push(seat);return acc},{});return<div className="detail-section"><h4>Seating Availability</h4><div className="seating-chart"><div className="screen">SCREEN</div>{Object.keys(rows).sort().map(rowName=><div key={rowName} className="seating-row">{rows[rowName].map(seat=><div key={`${seat.seatRow}${seat.seatNumber}`} className={`seat ${seat.status.toLowerCase()}`}>{seat.seatNumber}</div>)}</div>)}</div></div>},MenuDisplay=({menu})=><div><h4>Menu</h4><ul className="menu-list">{menu?.map((item,index)=><li key={index} className={item.popular?"popular":""}><span>{item.dishName} {item.popular&&"🔥"}</span><span className="price">₹{item.dishPrice}</span></li>)}</ul></div>,TimeSlotDisplay=({slots})=><div><h4>Available Slots</h4><div className="slot-list">{slots?.map((slot,index)=><div key={index} className="slot"><span className="time">{slot.time}</span><span className="spots">{slot.availableSpots} spots left</span></div>)}</div></div>;

export default App;