import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MaterialIcon from "../components/MaterialIcon";
import heroImage from "../assets/hero.jpg";

const destinations = [
    {
        title: "Santorini",
        country: "Greece",
        price: 1099,
        image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1000&q=84"
    },
    {
        title: "Ubud",
        country: "Indonesia",
        price: 799,
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=84"
    },
    {
        title: "Paris",
        country: "France",
        price: 1199,
        image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=84"
    },
    {
        title: "Swiss Alps",
        country: "Switzerland",
        price: 1299,
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=84"
    },
    {
        title: "Kyoto",
        country: "Japan",
        price: 1399,
        image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1000&q=84"
    },
    {
        title: "Maldives",
        country: "Indian Ocean",
        price: 899,
        image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=84"
    }
];

const journeys = [
    {
        title: "The island discovery route",
        label: "Culture & coast",
        duration: "8 days",
        price: 1240,
        image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=84"
    },
    {
        title: "Mountains, lakes and slow mornings",
        label: "Nature escape",
        duration: "6 days",
        price: 980,
        image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=84"
    }
];

const sriLankaPlaces = [
    { title: "Galle", properties: 67, image: "https://images.unsplash.com/photo-1653959699604-1eb000740b57?auto=format&fit=crop&w=800&q=82" },
    { title: "Kandy", properties: 123, image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=82" },
    { title: "Nuwara Eliya", properties: 94, image: "https://unsplash.com/photos/poadBPsShxg/download?force=true&w=900" },
    { title: "Colombo", properties: 115, image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=800&q=82" },
    { title: "Ella", properties: 81, image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=800&q=82" },
    { title: "Sigiriya", properties: 63, image: "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=800&q=82" }
];

const activities = [
    { title: "Tea country and waterfall trail", location: "Ella", rating: "4.8", reviews: 247, price: 36, tag: "Bestseller", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=82" },
    { title: "Sunrise safari in the wild", location: "Yala", rating: "4.9", reviews: 184, price: 74, tag: "Traveler favorite", image: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=82" },
    { title: "Explore Beautiful Coastal Area", location: "Bali", rating: "4.7", reviews: 96, price: 49, tag: "Small group", image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=82" },
    { title: "Whale watching from the south coast", location: "Mirissa", rating: "4.8", reviews: 132, price: 61, tag: "Popular", image: "https://images.unsplash.com/photo-1568430462989-44163eb1752f?auto=format&fit=crop&w=900&q=82" }
];

const featuredStays = [
    { title: "Sun View Hotel", location: "", rating: "4.8", price: 199, image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=82" },
    { title: "Ocean Paradise Resort", location: "Mumbai", rating: "4.9", price: 249, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=82" },
    { title: "Highland Scenic Hotel", location: "Oslo", rating: "4.7", price: 174, image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=82" }
];

const travelBenefits = [
    { icon: "auto_awesome", title: "Handpicked stays", copy: "Beautiful places selected for comfort and character." },
    { icon: "travel_explore", title: "Local expertise", copy: "Travel with trusted guides who know every destination." },
    { icon: "check_circle", title: "Simple booking", copy: "Clear pricing and a smooth booking experience." },
    { icon: "verified_user", title: "Helpful support", copy: "Friendly assistance before and during your journey." }
];

const handleRemoteImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = heroImage;
};

const HomeModern = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [date, setDate] = useState("");
    const [travelers, setTravelers] = useState("2");

    const submitSearch = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (date) params.set("startDate", date);
        navigate(`/tours?${params.toString()}`);
    };

    return (
        <div className="homev3-page">
            <div className="container homev3-container">
                <section className="homev3-hero-grid">
                    <div className="homev3-hero">
                        <img src={heroImage} alt="Tropical beach with clear blue water" />
                        <div className="homev3-hero-overlay" />
                        <div className="homev3-hero-content">
                            <span className="homev3-kicker">Travel beautifully</span>
                            <h1>Journeys that stay with you.</h1>
                            <p>Discover remarkable places, thoughtfully planned tours, and stays worth remembering.</p>
                        </div>

                        <form className="homev3-search" onSubmit={submitSearch}>
                            <label className="homev3-search-place">
                                <span>Destination</span>
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Where would you like to go?"
                                />
                            </label>
                            <label>
                                <span>Travel date</span>
                                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
                            </label>
                            <label>
                                <span>Travelers</span>
                                <select value={travelers} onChange={(event) => setTravelers(event.target.value)}>
                                    <option value="1">1 traveler</option>
                                    <option value="2">2 travelers</option>
                                    <option value="3">3 travelers</option>
                                    <option value="4">4 travelers</option>
                                    <option value="5">5+ travelers</option>
                                </select>
                            </label>
                            <button type="submit" aria-label="Search tours">Search <MaterialIcon name="arrow_forward" /></button>
                        </form>
                    </div>

                    <aside className="homev3-hero-aside">
                        <div className="homev3-map-card">
                            <div className="homev3-card-heading">
                                <div>
                                    <span className="homev3-kicker">Across the world</span>
                                    <h2>Find destinations on map</h2>
                                </div>
                                <Link to="/locations">View all</Link>
                            </div>
                            <div className="homev3-world-map">
                                <img src="/world-map.svg" alt="World map with country borders" />
                                <span className="homev3-map-pin pin-americas">$899</span>
                                <span className="homev3-map-pin pin-europe">$1,099</span>
                                <span className="homev3-map-pin pin-asia">$799</span>
                                <span className="homev3-map-pin pin-south-america">$699</span>
                                <span className="homev3-map-pin pin-australia">$1,299</span>
                            </div>
                            <p>Choose a region and discover journeys designed around the places you want to see.</p>
                        </div>

                        <Link to="/tours" className="homev3-feature-card">
                            <img
                                src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=84"
                                alt="Traveler exploring a new destination"
                            />
                            <span className="homev3-feature-shade" />
                            <div>
                                <span>New season</span>
                                <h2>Make this the year you go.</h2>
                                <strong>See curated tours <MaterialIcon name="arrow_forward" /></strong>
                            </div>
                        </Link>
                    </aside>
                </section>

                <section className="homev3-section">
                    <div className="homev3-section-heading">
                        <div>
                            <span className="homev3-kicker">Places worth the journey</span>
                            <h2>Destinations travelers love</h2>
                            <p>From quiet island shores to iconic cities and mountain landscapes.</p>
                        </div>
                        <Link to="/locations">Explore all destinations <MaterialIcon name="arrow_forward" /></Link>
                    </div>

                    <div className="homev3-destination-grid">
                        {destinations.map((destination) => (
                            <Link to="/locations" className="homev3-destination-card" key={destination.title}>
                                <img src={destination.image} alt={`${destination.title}, ${destination.country}`} onError={handleRemoteImageError} />
                                <span className="homev3-card-favorite" aria-hidden="true">
                                    <MaterialIcon name="favorite_border" />
                                </span>
                                <div className="homev3-destination-shade" />
                                <div className="homev3-destination-content">
                                    <span>{destination.country}</span>
                                    <h3>{destination.title}</h3>
                                    <p>Journeys from <strong>${destination.price}</strong></p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="homev3-section home-discovery-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Closer to home</span><h2>Explore Sri Lanka</h2><p>Beautiful cities, hill country, heritage sites, and warm southern shores.</p></div><Link to="/locations">See every place <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-place-strip">{sriLankaPlaces.map((place) => <Link className="home-place-card" to={`/locations?search=${encodeURIComponent(place.title)}`} key={place.title}><img src={place.image} alt={place.title} onError={handleRemoteImageError} /><h3>{place.title} <span aria-label="Sri Lanka">🇱🇰</span></h3><p>{place.properties} experiences</p></Link>)}</div>
                </section>

                <section className="homev3-section home-activities-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Make the most of every day</span><h2>Popular things to do</h2><p>Local experiences that turn a good trip into a memorable one.</p></div><Link to="/tours">See more activities <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-activity-tabs" aria-label="Activity categories"><span className="is-active">Culture and city tours</span><span>Wildlife</span><span>Outdoor tours</span><span>Food and tea</span><span>Coastal escapes</span></div>
                    <div className="home-activity-grid">{activities.map((activity) => <Link className="home-activity-card" to="/tours" key={activity.title}><div><img src={activity.image} alt={activity.title} onError={handleRemoteImageError} /><span>{activity.tag}</span></div><section><h3>{activity.title}</h3><p>{activity.location}</p><div className="home-activity-rating"><MaterialIcon name="star" filled /> <strong>{activity.rating}</strong> · {activity.reviews} reviews</div><footer><small>From</small><strong>${activity.price}</strong><span>Free cancellation</span></footer></section></Link>)}</div>
                </section>

                <section className="homev3-section home-stays-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Sleep beautifully</span><h2>Hotel stays worth remembering</h2><p>Comfortable bases for city breaks, beach days, and cool mountain mornings.</p></div><Link to="/hotels">Browse all hotels <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-stay-grid">{featuredStays.map((stay) => <Link className="home-stay-card" to="/hotels" key={stay.title}><img src={stay.image} alt={stay.title} onError={handleRemoteImageError} /><div><span>{stay.location}</span><h3>{stay.title}</h3><p><MaterialIcon name="star" filled /> {stay.rating}<strong>${stay.price}<small> / night</small></strong></p></div></Link>)}</div>
                </section>

                <section className="homev3-benefits" aria-label="Why travel with TravelGo">
                    {travelBenefits.map((benefit) => (
                        <article key={benefit.title}>
                            <span><MaterialIcon name={benefit.icon} /></span>
                            <div>
                                <h3>{benefit.title}</h3>
                                <p>{benefit.copy}</p>
                            </div>
                        </article>
                    ))}
                </section>

                <section className="homev3-section">
                    <div className="homev3-section-heading">
                        <div>
                            <span className="homev3-kicker">Thoughtfully planned</span>
                            <h2>Signature journeys</h2>
                            <p>Balanced itineraries with time to explore, unwind, and take it all in.</p>
                        </div>
                        <Link to="/tours">View every tour <MaterialIcon name="arrow_forward" /></Link>
                    </div>

                    <div className="homev3-journey-grid">
                        {journeys.map((journey) => (
                            <Link to="/tours" className="homev3-journey-card" key={journey.title}>
                                <img src={journey.image} alt={journey.title} onError={handleRemoteImageError} />
                                <div className="homev3-journey-content">
                                    <div>
                                        <span>{journey.label}</span>
                                        <span>{journey.duration}</span>
                                    </div>
                                    <h3>{journey.title}</h3>
                                    <p>Guided experiences · Selected stays · Daily breakfast</p>
                                    <div className="homev3-journey-footer">
                                        <strong>From ${journey.price}<small> / person</small></strong>
                                        <span>View journey <MaterialIcon name="arrow_forward" /></span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="homev3-cta">
                    <img
                        src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=84"
                        alt="Travelers on a scenic road journey"
                    />
                    <div className="homev3-cta-overlay" />
                    <div className="homev3-cta-content">
                        <span className="homev3-kicker">Your next story</span>
                        <h2>Ready to see somewhere new?</h2>
                        <p>Find a journey that feels like it was planned just for you.</p>
                        <div>
                            <Link to="/tours">Explore tours</Link>
                            <Link to="/contact">Talk to us</Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default HomeModern;
