import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";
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
        description: "Ancient cities, tea country trains, and unhurried days beside the southern sea.",
        route: "Sigiriya · Kandy · Galle",
        image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=84"
    },
    {
        title: "Mountains, lakes and slow mornings",
        label: "Nature escape",
        duration: "6 days",
        price: 980,
        description: "Cool highlands, scenic trails, and restorative stays chosen for their sense of place.",
        route: "Nuwara Eliya · Ella · Kandy",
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

const activityCategories = [
    { id: "all", label: "All experiences" },
    { id: "culture", label: "Culture and city tours" },
    { id: "wildlife", label: "Wildlife" },
    { id: "outdoor", label: "Outdoor tours" },
    { id: "food", label: "Food and tea" },
    { id: "coastal", label: "Coastal escapes" },
    { id: "wellness", label: "Wellness" }
];

const activities = [
    { title: "Galle Fort stories and sunset walk", location: "Galle", rating: "4.8", reviews: 214, price: 32, tag: "Bestseller", categories: ["culture", "coastal"], image: "https://images.unsplash.com/photo-1653959699604-1eb000740b57?auto=format&fit=crop&w=900&q=82" },
    { title: "Kandy temples and artisan streets", location: "Kandy", rating: "4.7", reviews: 163, price: 38, tag: "Local favorite", categories: ["culture"], image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=82" },
    { title: "Colombo market and street-food trail", location: "Colombo", rating: "4.9", reviews: 201, price: 44, tag: "Small group", categories: ["culture", "food"], image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=82" },
    { title: "Sunrise safari in the wild", location: "Yala", rating: "4.9", reviews: 184, price: 74, tag: "Traveler favorite", categories: ["wildlife", "outdoor"], image: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=82" },
    { title: "Elephant gathering safari", location: "Minneriya", rating: "4.8", reviews: 147, price: 69, tag: "Popular", categories: ["wildlife", "outdoor"], image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=82" },
    { title: "Whale watching from the south coast", location: "Mirissa", rating: "4.8", reviews: 132, price: 61, tag: "Popular", categories: ["wildlife", "coastal"], image: "https://images.unsplash.com/photo-1568430462989-44163eb1752f?auto=format&fit=crop&w=900&q=82" },
    { title: "Tea country and waterfall trail", location: "Ella", rating: "4.8", reviews: 247, price: 36, tag: "Bestseller", categories: ["outdoor", "food"], image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=900&q=82" },
    { title: "Ceylon tea estate tasting", location: "Nuwara Eliya", rating: "4.9", reviews: 119, price: 28, tag: "Authentic", categories: ["food", "culture"], image: "https://unsplash.com/photos/poadBPsShxg/download?force=true&w=900" },
    { title: "Southern coast surf lesson", location: "Weligama", rating: "4.7", reviews: 178, price: 42, tag: "Beginner friendly", categories: ["coastal", "outdoor"], image: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=900&q=82" },
    { title: "Ayurvedic spa and herbal ritual", location: "Bentota", rating: "4.8", reviews: 91, price: 58, tag: "Relaxing", categories: ["wellness", "culture"], image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=82" },
    { title: "Oceanfront sunrise yoga", location: "Ahangama", rating: "4.9", reviews: 76, price: 24, tag: "Morning pick", categories: ["wellness", "coastal"], image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=82" },
    { title: "Herbal garden and mindful lunch", location: "Matale", rating: "4.7", reviews: 68, price: 35, tag: "Slow travel", categories: ["wellness", "food"], image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=82" }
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

const heroHighlights = [
    {
        id: "sigiriya",
        eyebrow: "Climb the ancient citadel",
        title: "Sigiriya",
        image: "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=240&q=80",
        heroImage: "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=2200&q=88"
    },
    {
        id: "galle",
        eyebrow: "Walk the southern ramparts",
        title: "Galle",
        image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=240&q=80",
        heroImage: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=2200&q=88"
    },
    {
        id: "yala",
        eyebrow: "Meet the island's wild side",
        title: "Yala",
        image: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=240&q=80",
        heroImage: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=2200&q=88"
    }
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
    const [activeHeroId, setActiveHeroId] = useState("sigiriya");
    const [activeActivityCategory, setActiveActivityCategory] = useState("culture");
    const [searchOpen, setSearchOpen] = useState(false);

    const submitSearch = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (date) params.set("startDate", date);
        setSearchOpen(false);
        navigate(`/tours?${params.toString()}`);
    };

    const visibleActivities = (activeActivityCategory === "all"
        ? activities
        : activities.filter((activity) => activity.categories.includes(activeActivityCategory))
    ).slice(0, 4);
    const activeHero = heroHighlights.find((highlight) => highlight.id === activeHeroId) || heroHighlights[0];

    return (
        <div className="homev3-page">
            <div className="container homev3-container">
                <section className="homev3-hero-grid">
                    <div className="homev3-hero">
                        <img
                            className="homev4-hero-image"
                            src={activeHero.heroImage}
                            alt={`${activeHero.title}, Sri Lanka`}
                            key={activeHero.id}
                            onError={handleRemoteImageError}
                        />
                        <div className="homev3-hero-overlay" />
                        <div className="homev3-hero-content">
                            <span className="homev3-kicker">Handpicked journeys across the world</span>
                            <h1>TravelGo</h1>
                            <p className="homev4-script">Journeys that stay with you.</p>
                            <p className="homev4-copy">Remarkable places, thoughtfully planned tours, and stays worth remembering.</p>
                        </div>

                        <button className="homev3-search homev3-search-launch" type="button" onClick={() => setSearchOpen(true)}>
                            <span><small>Destination</small><strong>{search || "Where would you like to go?"}</strong></span>
                            <span><small>Travel date</small><strong>{date || "Choose dates"}</strong></span>
                            <span><small>Travelers</small><strong>{travelers} {travelers === "1" ? "traveler" : "travelers"}</strong></span>
                            <span className="homev3-search-launch-action">Search <MaterialIcon name="arrow_forward" /></span>
                        </button>

                        <div className="homev4-highlights" aria-label="Featured Sri Lankan experiences">
                            {heroHighlights.map((highlight) => (
                                <button
                                    type="button"
                                    className={activeHeroId === highlight.id ? "is-active" : ""}
                                    aria-pressed={activeHeroId === highlight.id}
                                    aria-label={`Show ${highlight.title} in the hero`}
                                    onClick={() => setActiveHeroId(highlight.id)}
                                    key={highlight.id}
                                >
                                    <img src={highlight.image} alt="" decoding="async" onError={handleRemoteImageError} />
                                    <span>
                                        <small>{highlight.eyebrow}</small>
                                        <strong>{highlight.title}</strong>
                                    </span>
                                    <MaterialIcon name="arrow_forward" />
                                </button>
                            ))}
                        </div>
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
                                <img src="/world-map.svg" alt="World map with country borders" loading="lazy" decoding="async" />
                                <svg className="home-map-routes" viewBox="0 0 1000 500" aria-hidden="true">
                                    <path d="M205 205 C340 75 438 112 505 190 S655 260 712 228" />
                                    <path d="M505 190 C600 112 742 104 836 178" />
                                    <path d="M672 248 C742 306 802 352 858 363" />
                                </svg>
                                <span className="home-map-compass" aria-hidden="true"><MaterialIcon name="explore" /></span>
                                <Link to="/locations?search=USA" className="homev3-map-pin pin-usa"><small>USA</small><strong>From $899</strong></Link>
                                <Link to="/locations?search=Italy" className="homev3-map-pin pin-italy"><small>Italy</small><strong>From $1,099</strong></Link>
                                <Link to="/locations?search=Sri%20Lanka" className="homev3-map-pin pin-sri-lanka"><small>Sri Lanka</small><strong>From $799</strong></Link>
                                <Link to="/locations?search=India" className="homev3-map-pin pin-india"><small>India</small><strong>From $749</strong></Link>
                                <Link to="/locations?search=Australia" className="homev3-map-pin pin-australia"><small>Australia</small><strong>From $1,299</strong></Link>
                                <Link to="/locations?search=Japan" className="homev3-map-pin pin-japan"><small>Japan</small><strong>From $1,399</strong></Link>
                            </div>
                            <p>Choose a region and discover journeys designed around the places you want to see.</p>
                        </div>

                        <Link to="/tours" className="homev3-feature-card">
                            <img
                                src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=84"
                                alt="Traveler exploring a new destination"
                                loading="lazy"
                                decoding="async"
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

                <FormModal
                    isOpen={searchOpen}
                    onClose={() => setSearchOpen(false)}
                    eyebrow="Plan your journey"
                    title="Where would you like to go?"
                    description="Choose a destination, travel date, and group size to explore matching tours."
                >
                    <form className="home-search-popup-form" onSubmit={submitSearch}>
                        <label>
                            <span>Destination</span>
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="City, country, or experience"
                                autoFocus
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
                        <button className="btn" type="submit">Search tours <MaterialIcon name="arrow_forward" /></button>
                    </form>
                </FormModal>

                <section className="home-story-section" aria-labelledby="home-story-title">
                    <div className="home-story-art">
                        <div className="home-story-art-visual">
                            <img
                                src="https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=1500&q=88"
                                alt="Sigiriya rising above Sri Lanka's green landscape"
                                loading="lazy"
                                decoding="async"
                                onError={handleRemoteImageError}
                            />
                            <span className="home-story-art-wash" />
                        </div>
                    </div>

                    <div className="home-story-copy">
                        <p className="home-story-script">“The world is full of stories. Go meet them.”</p>
                        <span className="homev3-kicker">Travel with meaning</span>
                        <p>
                            The journeys we remember are shaped by the people we meet, the stories we hear,
                            and the moments that make us slow down. TravelGo brings those details together in
                            beautifully considered escapes across Sri Lanka and beyond.
                        </p>
                        <Link to="/about" className="home-story-link">
                            Discover our approach
                            <span><MaterialIcon name="arrow_forward" /></span>
                        </Link>
                    </div>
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
                                <img src={destination.image} alt={`${destination.title}, ${destination.country}`} loading="lazy" decoding="async" onError={handleRemoteImageError} />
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

                <section className="home-inspiration-section" aria-labelledby="home-inspiration-title">
                    <div className="home-inspiration-heading">
                        <span className="homev3-kicker">Choose your feeling</span>
                        <h2 id="home-inspiration-title">Where will the next story begin?</h2>
                        <p>Three ways to find a journey that feels unmistakably yours.</p>
                    </div>
                    <div className="home-inspiration-grid">
                        {[
                            { title: "Ancient wonders", copy: "Temples, fortresses, and living traditions.", icon: "account_balance", image: "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=900&q=84" },
                            { title: "Wild encounters", copy: "Quiet mornings in Sri Lanka's national parks.", icon: "nature", image: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=84" },
                            { title: "Coastal calm", copy: "Slow days, warm water, and sunset horizons.", icon: "beach_access", image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=84" }
                        ].map((item) => (
                            <Link to="/tours" className="home-inspiration-card" key={item.title}>
                                <img src={item.image} alt="" loading="lazy" decoding="async" onError={handleRemoteImageError} />
                                <span className="home-inspiration-shade" />
                                <span className="home-inspiration-icon"><MaterialIcon name={item.icon} /></span>
                                <div>
                                    <h3>{item.title}</h3>
                                    <p>{item.copy}</p>
                                    <strong>Explore <MaterialIcon name="arrow_forward" /></strong>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="homev3-section home-discovery-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Closer to home</span><h2>Explore Sri Lanka</h2><p>Beautiful cities, hill country, heritage sites, and warm southern shores.</p></div><Link to="/locations">See every place <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-place-strip">{sriLankaPlaces.map((place) => <Link className="home-place-card" to={`/locations?search=${encodeURIComponent(place.title)}`} key={place.title}><img src={place.image} alt={place.title} loading="lazy" decoding="async" onError={handleRemoteImageError} /><h3>{place.title} <span aria-label="Sri Lanka">🇱🇰</span></h3><p>{place.properties} experiences</p></Link>)}</div>
                </section>

                <section className="homev3-section home-activities-section" id="experiences">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Make the most of every day</span><h2>Popular things to do</h2><p>Local experiences that turn a good trip into a memorable one.</p></div><Link to="/tours">See more activities <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-activity-tabs" role="tablist" aria-label="Activity categories">
                        {activityCategories.map((category) => (
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeActivityCategory === category.id}
                                className={activeActivityCategory === category.id ? "is-active" : ""}
                                onClick={() => setActiveActivityCategory(category.id)}
                                key={category.id}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>
                    <div className="home-activity-grid home-activity-grid-animated" key={activeActivityCategory}>{visibleActivities.map((activity) => <Link className="home-activity-card" to={`/tours?search=${encodeURIComponent(activity.location)}`} key={activity.title}><div><img src={activity.image} alt={activity.title} loading="lazy" decoding="async" onError={handleRemoteImageError} /><span>{activity.tag}</span></div><section><h3>{activity.title}</h3><p>{activity.location}</p><div className="home-activity-rating"><MaterialIcon name="star" filled /> <strong>{activity.rating}</strong> · {activity.reviews} reviews</div><footer><small>From</small><strong>${activity.price}</strong><span>Free cancellation</span></footer></section></Link>)}</div>
                </section>

                <section className="homev3-section home-stays-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Sleep beautifully</span><h2>Hotel stays worth remembering</h2><p>Comfortable bases for city breaks, beach days, and cool mountain mornings.</p></div><Link to="/hotels">Browse all hotels <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-stay-grid">{featuredStays.map((stay) => <Link className="home-stay-card" to="/hotels" key={stay.title}><img src={stay.image} alt={stay.title} loading="lazy" decoding="async" onError={handleRemoteImageError} /><div><span>{stay.location}</span><h3>{stay.title}</h3><p><MaterialIcon name="star" filled /> {stay.rating}<strong>${stay.price}<small> / night</small></strong></p></div></Link>)}</div>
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
                                <div className="homev3-journey-image">
                                    <img src={journey.image} alt={journey.title} loading="lazy" decoding="async" onError={handleRemoteImageError} />
                                    <span>{journey.route}</span>
                                </div>
                                <div className="homev3-journey-content">
                                    <div>
                                        <span>{journey.label}</span>
                                        <span>{journey.duration}</span>
                                    </div>
                                    <h3>{journey.title}</h3>
                                    <p>Guided experiences · Selected stays · Daily breakfast</p>
                                    <p className="homev3-journey-description">{journey.description}</p>
                                    <ul aria-label="Journey inclusions">
                                        <li><MaterialIcon name="groups" /> Small groups</li>
                                        <li><MaterialIcon name="hotel" /> Selected stays</li>
                                        <li><MaterialIcon name="restaurant" /> Daily breakfast</li>
                                    </ul>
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
                        loading="lazy"
                        decoding="async"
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
