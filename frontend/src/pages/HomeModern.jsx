import { useState, useEffect, useRef } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import MaterialIcon from "../components/MaterialIcon";
import Price from "../components/Price";
import StayCalendar from "../components/StayCalendar";
import Dropdown from "../components/Dropdown";
import heroImage from "../assets/hero.jpg";
import qrImage from "../assets/qr.png";
import mobileImage from "../assets/mobile.png";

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

const travelBenefits = [
    { icon: "auto_awesome", title: "Handpicked stays", copy: "Beautiful places selected for comfort and character." },
    { icon: "travel_explore", title: "Local expertise", copy: "Travel with trusted guides who know every destination." },
    { icon: "check_circle", title: "Simple booking", copy: "Clear pricing and a smooth booking experience." },
    { icon: "verified_user", title: "Helpful support", copy: "Friendly assistance before and during your journey." }
];

const heroSlides = [
    {
        id: "sigiriya",
        title: "Sigiriya",
        caption: "Sigiriya Rock Fortress, Sri Lanka",
        heroImage: "https://images.unsplash.com/photo-1559038331-02f4bae92a3d?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
    },
    {
        id: "galle",
        title: "Galle",
        caption: "Galle Dutch Fort Coast, Sri Lanka",
        heroImage: "https://images.unsplash.com/photo-1653959699604-1eb000740b57?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
    },
    {
        id: "yala",
        title: "Yala",
        caption: "Yala National Park, Sri Lanka",
        heroImage: "https://images.unsplash.com/photo-1714281346649-3594296cc13f?q=80&w=1228&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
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
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [activeHeroIndex, setActiveHeroIndex] = useState(0);
    const [activeActivityCategory, setActiveActivityCategory] = useState("all");
    const [signatureIndex, setSignatureIndex] = useState(0);
    const [visibleCards, setVisibleCards] = useState(() => {
        if (typeof window === "undefined") return 3;
        if (window.innerWidth <= 640) return 1;
        if (window.innerWidth <= 980) return 2;
        return 3;
    });
    const [isSignatureHovered, setIsSignatureHovered] = useState(false);
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartX = useRef(null);
    const wasDragging = useRef(false);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 640) setVisibleCards(1);
            else if (window.innerWidth <= 980) setVisibleCards(2);
            else setVisibleCards(3);
        };
        window.addEventListener("resize", handleResize, { passive: true });
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const [catalog, setCatalog] = useState(() => ({
        locations: api.peekCache("/locations") || [],
        tours: api.peekCache("/tours") || [],
        hotels: api.peekCache("/hotels") || []
    }));
    const [catalogError, setCatalogError] = useState(false);
    const [catalogLoading, setCatalogLoading] = useState(
        () => !(api.peekCache("/locations") && api.peekCache("/tours") && api.peekCache("/hotels"))
    );
    const [catalogVersion, setCatalogVersion] = useState(0);
    useEffect(() => {
        let active = true;
        Promise.all([api.get("/locations"), api.get("/tours"), api.get("/hotels")])
            .then(([locations, tours, hotels]) => {
                if (active) { setCatalog({ locations: locations.data, tours: tours.data, hotels: hotels.data }); setCatalogError(false); }
            })
            .catch(() => { if (active) setCatalogError(true); })
            .finally(() => { if (active) setCatalogLoading(false); });
        return () => { active = false; };
    }, [catalogVersion]);
    const destinations = catalog.locations.slice(0, 6).map(place => ({ ...place, price: place.priceFrom }));
    const preferredSignatureTitles = [
        "One Week Epic Hiking",
        "City tour with breakfast and lunch",
        "Amalfi Coast Cliffside & Capri Escape",
        "Cappadocia Dawn Balloons & Cave Valleys",
        "Santorini Caldera & Aegean Sunset Odyssey"
    ];
    const orderedSignatureTours = [
        ...preferredSignatureTitles
            .map((title) => catalog.tours.find((tour) => tour.title?.toLowerCase() === title.toLowerCase()))
            .filter(Boolean),
        ...catalog.tours.filter(
            (tour) => !preferredSignatureTitles.some((title) => title.toLowerCase() === tour.title?.toLowerCase())
        )
    ];
    const journeys = orderedSignatureTours.slice(0, 8).map(tour => ({
        ...tour,
        label: tour.location?.category || "Curated journey",
        route: [tour.location?.city, tour.location?.country].filter(Boolean).join(" · ")
    }));
    const maxSignatureIndex = Math.max(0, journeys.length - visibleCards);
    const clampedSignatureIndex = Math.min(signatureIndex, maxSignatureIndex);

    // Auto-advance smooth movement every 4.2 seconds when not interacting
    useEffect(() => {
        if (isSignatureHovered || isDragging || maxSignatureIndex <= 0) return;
        const timer = setInterval(() => {
            if (document.hidden) return;
            setSignatureIndex((prev) => (prev >= maxSignatureIndex ? 0 : prev + 1));
        }, 4200);
        return () => clearInterval(timer);
    }, [isSignatureHovered, isDragging, maxSignatureIndex]);

    const handleSignaturePrev = () => {
        setSignatureIndex((prev) => (prev <= 0 ? maxSignatureIndex : prev - 1));
    };

    const handleSignatureNext = () => {
        setSignatureIndex((prev) => (prev >= maxSignatureIndex ? 0 : prev + 1));
    };

    const handlePointerDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        dragStartX.current = e.clientX;
        setIsDragging(true);
        setDragOffset(0);
    };

    const handlePointerMove = (e) => {
        if (!isDragging || dragStartX.current === null) return;
        const diff = e.clientX - dragStartX.current;
        setDragOffset(diff);
    };

    const handlePointerUp = () => {
        if (!isDragging) return;
        setIsDragging(false);
        const diff = dragOffset;
        if (Math.abs(diff) > 8) {
            wasDragging.current = true;
            setTimeout(() => { wasDragging.current = false; }, 120);
        }
        setDragOffset(0);
        dragStartX.current = null;

        if (diff > 45) {
            handleSignaturePrev();
        } else if (diff < -45) {
            handleSignatureNext();
        }
    };
    const featuredStays = catalog.hotels.slice(0, 3).map(hotel => ({ ...hotel, title: hotel.name, location: hotel.city, price: hotel.pricePerNight }));
    const calendarMinDate = new Date().toISOString().slice(0, 10);
    const calendarWrapRef = useRef(null);

    useEffect(() => {
        if (!calendarOpen) return;
        const handleOutsideClick = (event) => {
            if (calendarWrapRef.current && !calendarWrapRef.current.contains(event.target)) {
                setCalendarOpen(false);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setCalendarOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("touchstart", handleOutsideClick);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [calendarOpen]);

    useEffect(() => {
        journeys.forEach((journey) => {
            if (journey.image) {
                const img = new Image();
                img.src = journey.image;
            }
        });
    }, [journeys]);

    useEffect(() => {
        heroSlides.forEach((slide) => {
            const img = new Image();
            img.src = slide.heroImage;
        });

        const timer = setInterval(() => {
            setActiveHeroIndex((prev) => (prev + 1) % heroSlides.length);
        }, 5000);

        return () => clearInterval(timer);
    }, []);

    const handlePrevHero = () => {
        setActiveHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    };

    const handleNextHero = () => {
        setActiveHeroIndex((prev) => (prev + 1) % heroSlides.length);
    };

    const submitSearch = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (date) params.set("startDate", date);
        navigate(`/tours?${params.toString()}`);
    };

    const resolvedActivities = activities.map((activity) => {
        const matchedTour = catalog.tours.find(
            (tour) => tour.title?.toLowerCase() === activity.title.toLowerCase()
        );
        return matchedTour
            ? {
                ...activity,
                _id: matchedTour._id,
                price: matchedTour.price ?? activity.price,
                image: matchedTour.image || activity.image,
                rating: matchedTour.averageRating ? String(matchedTour.averageRating) : activity.rating,
                reviews: matchedTour.reviewsCount || activity.reviews
            }
            : activity;
    });

    const visibleActivities = activeActivityCategory === "all"
        ? resolvedActivities
        : resolvedActivities.filter((activity) => activity.categories.includes(activeActivityCategory));

    return (
        <div className="homev3-page">
            <div className="container homev3-container">
                <section className="homev3-hero-grid">
                    <div className="homev3-hero homev4-teardrop-hero">
                        {heroSlides.map((slide, index) => (
                            <img
                                key={slide.id}
                                className={`homev4-hero-image homev4-hero-image-${slide.id} ${index === activeHeroIndex ? "is-active" : ""}`}
                                src={slide.heroImage}
                                alt={`${slide.title}, Sri Lanka`}
                                onError={handleRemoteImageError}
                                loading={index === 0 ? "eager" : "lazy"}
                            />
                        ))}
                        <div className="homev3-hero-overlay" />

                        <button
                            type="button"
                            className="homev4-hero-arrow homev4-hero-arrow-prev"
                            onClick={handlePrevHero}
                            aria-label="Previous destination slide"
                        >
                            <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                                <path d="M35 8H2M8 2L1.5 8L8 14" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

                        <div className="homev3-hero-content">
                            <span className="homev3-kicker">Handpicked journeys across the world</span>
                            <p className="homev4-script">Journeys that stay with you.</p>
                            <p className="homev4-copy">Remarkable places, thoughtfully planned tours, and stays worth remembering.</p>
                            <Link to="/tours" className="homev4-explore-cta">
                                <span>Explore journeys</span>
                            </Link>
                        </div>

                        <button
                            type="button"
                            className="homev4-hero-arrow homev4-hero-arrow-next"
                            onClick={handleNextHero}
                            aria-label="Next destination slide"
                        >
                            <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                                <path d="M1 8H34M28 2L34.5 8L28 14" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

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
                            <label className="homev3-travelers-field">
                                <span>Travelers</span>
                                <Dropdown
                                    value={travelers}
                                    onChange={(event) => setTravelers(event.target.value)}
                                    name="travelers"
                                    ariaLabel="Select travelers"
                                    options={[
                                        { value: "1", label: "1 traveler" },
                                        { value: "2", label: "2 travelers" },
                                        { value: "3", label: "3 travelers" },
                                        { value: "4", label: "4 travelers" },
                                        { value: "5", label: "5+ travelers" }
                                    ]}
                                />
                            </label>
                            <button type="submit" aria-label="Search tours">Search <MaterialIcon name="arrow_forward" /></button>
                        </form>

                        <div className="home-calendar-floating-wrap" ref={calendarWrapRef}>
                            <button
                                type="button"
                                className="home-calendar-trigger-btn"
                                onClick={() => setCalendarOpen((open) => !open)}
                                aria-expanded={calendarOpen}
                            >
                                <MaterialIcon name="calendar_month" />
                                <span>Travel calendar</span>
                            </button>

                            {calendarOpen && (
                                <div className="home-calendar-popover" role="dialog" aria-label="Travel calendar">
                                    <StayCalendar
                                        compact
                                        mode="single"
                                        checkIn={date}
                                        minDate={calendarMinDate}
                                        tours={catalog.tours}
                                        onSelectTour={(tour) => {
                                            const tourDate = String(tour.startDate).split("T")[0];
                                            setDate(tourDate);
                                            setCalendarOpen(false);
                                            navigate(`/tours?search=${encodeURIComponent(tour.title)}`);
                                        }}
                                        onChange={({ checkIn }) => {
                                            setDate(checkIn);
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="homev4-hero-scroll"
                            aria-label="Scroll down"
                            onClick={() => window.scrollBy({ top: window.innerHeight * 0.88, behavior: "smooth" })}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>
                    </div>
                </section>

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

                {catalogLoading && <p role="status">Loading the latest destinations, tours, and stays…</p>}
                {catalogError && <p role="alert">We could not load the latest journeys. <button type="button" onClick={() => { setCatalogLoading(true); setCatalogVersion(value => value + 1); }}>Try again</button></p>}
                {!catalogLoading && !catalogError && !catalog.locations.length && !catalog.tours.length && !catalog.hotels.length && <p>New journeys are on their way. Check back soon.</p>}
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
                            <Link to={`/locations/${destination._id}`} className="homev3-destination-card" key={destination._id}>
                                <img src={destination.image} alt={`${destination.title}, ${destination.country}`} loading="lazy" decoding="async" onError={handleRemoteImageError} />
                                <span className="homev3-card-favorite" aria-hidden="true">
                                    <MaterialIcon name="favorite_border" />
                                </span>
                                <div className="homev3-destination-shade" />
                                <div className="homev3-destination-content">
                                    <span>{destination.country}</span>
                                    <h3>{destination.title}</h3>
                                    <p>Journeys from <strong><Price amount={destination.price} /></strong></p>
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
                    <div className="home-activity-grid home-activity-grid-animated" key={activeActivityCategory}>{visibleActivities.map((activity) => <Link className="home-activity-card" to={activity._id ? `/tours/${activity._id}` : `/tours?search=${encodeURIComponent(activity.location)}`} key={activity.title}><div><img src={activity.image} alt={activity.title} loading="lazy" decoding="async" onError={handleRemoteImageError} /><span>{activity.tag}</span></div><section><h3>{activity.title}</h3><p>{activity.location}</p><div className="home-activity-rating"><MaterialIcon name="star" filled /> <strong>{activity.rating}</strong> · {activity.reviews} reviews</div><footer><small>From</small><strong><Price amount={activity.price} /></strong><span>Free cancellation</span></footer></section></Link>)}</div>
                </section>

                <section className="homev3-section home-stays-section">
                    <div className="homev3-section-heading"><div><span className="homev3-kicker">Sleep beautifully</span><h2>Hotel stays worth remembering</h2><p>Comfortable bases for city breaks, beach days, and cool mountain mornings.</p></div><Link to="/hotels">Browse all hotels <MaterialIcon name="arrow_forward" /></Link></div>
                    <div className="home-stay-grid">{featuredStays.map((stay) => <Link className="home-stay-card" to={`/hotels/${stay._id}`} key={stay._id}><img src={stay.image} alt={stay.title} loading="lazy" decoding="async" onError={handleRemoteImageError} /><div><span>{stay.location}</span><h3>{stay.title}</h3><p><MaterialIcon name="star" filled /> {stay.rating}<strong><Price amount={stay.price} /><small> / night</small></strong></p></div></Link>)}</div>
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

                <section className="homev3-section homev3-signature-section">
                    <div className="homev3-signature-header">
                        <span className="homev3-kicker">Thoughtfully planned</span>
                        <h2>Signature journeys</h2>
                        <Link to="/tours" className="homev3-signature-explore">Explore</Link>
                    </div>

                    <div
                        className="homev3-signature-carousel"
                        onMouseEnter={() => setIsSignatureHovered(true)}
                        onMouseLeave={() => {
                            setIsSignatureHovered(false);
                            if (isDragging) handlePointerUp();
                        }}
                    >
                        <button
                            type="button"
                            className="homev3-signature-nav homev3-signature-nav-prev"
                            onClick={handleSignaturePrev}
                            aria-label="Previous signature journeys"
                        >
                            <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                                <path d="M35 8H2M8 2L1.5 8L8 14" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

                        <div
                            className="homev3-signature-viewport"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                        >
                            <div
                                className="homev3-signature-track"
                                style={{
                                    "--signature-index": clampedSignatureIndex,
                                    transform: isDragging && dragOffset !== 0
                                        ? `translateX(calc(-1 * ${clampedSignatureIndex} * (100% + var(--signature-gap, 28px)) / var(--visible-cards, 3) + ${dragOffset}px))`
                                        : undefined,
                                    transition: isDragging ? "none" : undefined
                                }}
                            >
                                {journeys.map((journey) => (
                                    <Link
                                        to={`/tours/${journey._id}`}
                                        className="homev3-signature-card"
                                        key={journey._id}
                                        draggable={false}
                                        onClick={(e) => {
                                            if (wasDragging.current) e.preventDefault();
                                        }}
                                    >
                                        <div className="homev3-signature-media">
                                            <img
                                                src={journey.image}
                                                alt={journey.title}
                                                loading="lazy"
                                                decoding="async"
                                                onError={handleRemoteImageError}
                                                draggable={false}
                                            />
                                            <span className="homev3-signature-card-arrow" aria-hidden="true">
                                                <MaterialIcon name="arrow_forward" />
                                            </span>
                                        </div>
                                        <div className="homev3-signature-body">
                                            <h3>{journey.title}</h3>
                                            <p>{journey.description}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            className="homev3-signature-nav homev3-signature-nav-next"
                            onClick={handleSignatureNext}
                            aria-label="Next signature journeys"
                        >
                            <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                                <path d="M1 8H34M28 2L34.5 8L28 14" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>

                    {maxSignatureIndex > 0 && (
                        <div className="homev3-signature-dots" role="tablist" aria-label="Signature journeys navigation">
                            {Array.from({ length: maxSignatureIndex + 1 }).map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    role="tab"
                                    aria-selected={clampedSignatureIndex === idx}
                                    className={`homev3-signature-dot ${clampedSignatureIndex === idx ? "is-active" : ""}`}
                                    onClick={() => setSignatureIndex(idx)}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Mobile App Download Showcase */}
                <section className="homev3-app-showcase" aria-labelledby="app-showcase-title">
                    <div className="app-showcase-inner">
                        {/* Left Column: Copy, Feature Pills, QR & Stores */}
                        <div className="app-showcase-content">
                            <header className="app-showcase-header">
                                <h2 id="app-showcase-title">
                                    Smart Travel Experience <br />
                                    <span className="app-showcase-accent">Right In Your Pocket</span>
                                </h2>
                                <p className="app-showcase-desc">
                                    Enjoy effortless island exploration. Browse handpicked Sri Lanka tours, reserve luxury hotels &amp; villas with instant confirmation, manage itineraries, and access your offline digital passes anytime, anywhere.
                                </p>
                            </header>

                            {/* 4 Feature Pills in 2x2 grid */}
                            <div className="app-showcase-pills">
                                <div className="app-pill-item">
                                    <span className="app-pill-check" aria-hidden="true">
                                        <svg viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    <span>Instant Tour &amp; Hotel Bookings</span>
                                </div>
                                <div className="app-pill-item">
                                    <span className="app-pill-check" aria-hidden="true">
                                        <svg viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    <span>Curated Destination Guides</span>
                                </div>
                                <div className="app-pill-item">
                                    <span className="app-pill-check" aria-hidden="true">
                                        <svg viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    <span>Live Itinerary &amp; QR Passes</span>
                                </div>
                                <div className="app-pill-item">
                                    <span className="app-pill-check" aria-hidden="true">
                                        <svg viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    <span>24/7 Traveler Assistance</span>
                                </div>
                            </div>

                            {/* QR & App Stores Block */}
                            <div className="app-showcase-download-card">
                                <div className="app-qr-col">
                                    <div className="app-qr-frame">
                                        <img src={qrImage} alt="TravelGo QR Code" className="app-qr-image" />
                                    </div>
                                    <div className="app-qr-tag">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                                            <path d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <span>SCAN QR</span>
                                    </div>
                                </div>
                                <div className="app-download-details">
                                    <h3>Scan QR Code to Download</h3>
                                    <p>Point your phone camera at this QR code to download and install the TravelGo mobile app on iOS or Android.</p>
                                    <div className="app-store-row">
                                        <a href="#app-store" className="app-store-pill" onClick={(e) => e.preventDefault()} aria-label="Download on the App Store">
                                            <svg className="app-store-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.61 1.34-.54.63-.99 1.68-.87 2.7.99.08 2.01-.5 2.56-1.19z" />
                                            </svg>
                                            <div className="app-store-meta">
                                                <small>DOWNLOAD ON THE</small>
                                                <strong>App Store</strong>
                                            </div>
                                        </a>

                                        <a href="#google-play" className="app-store-pill" onClick={(e) => e.preventDefault()} aria-label="Get it on Google Play">
                                            <svg className="app-store-svg google-play-svg" viewBox="0 0 466 512" fill="none" aria-hidden="true">
                                                <path fill="#EA4335" d="M199.9 237.8 1.4 470.17c7.22 24.57 30.16 41.81 55.8 41.81 11.16 0 20.93-2.79 29.3-8.37l244.16-139.46L199.9 237.8z" />
                                                <path fill="#FBBC04" d="m433.91 205.1-104.65-60-111.61 110.22 113.01 108.83 104.64-58.6c18.14-9.77 30.7-29.3 30.7-50.23-1.4-20.93-13.95-40.46-32.09-50.22z" />
                                                <path fill="#34A853" d="M199.42 273.45 329.27 145.1 87.9 8.37C79.53 2.79 68.36 0 57.2 0 30.7 0 6.98 18.14 1.4 41.86l198.02 231.59z" />
                                                <path fill="#4285F4" d="M1.39 41.86C0 46.04 0 51.63 0 57.2v397.64c0 5.57 0 9.76 1.4 15.34l216.27-214.86L1.39 41.86z" />
                                            </svg>
                                            <div className="app-store-meta">
                                                <small>GET IT ON</small>
                                                <strong>Google Play</strong>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Phone Mockup with Floating Badge */}
                        <div className="app-showcase-visual">
                            {/* Floating Rating Badge (Top Left of Phone) */}
                            <div className="app-floating-card app-floating-card-rating">
                                <div className="app-rating-stars-col" aria-label="5 stars">
                                    <span>★</span>
                                    <span>★</span>
                                    <span>★</span>
                                    <span>★</span>
                                    <span>★</span>
                                </div>
                                <div className="app-rating-copy">
                                    <div className="app-rating-number">4.9 / 5.0 Rating</div>
                                    <div className="app-rating-label">Traveler Satisfaction</div>
                                </div>
                            </div>

                            {/* Center Phone Mockup */}
                            <div className="app-phone-container">
                                <img
                                    src={mobileImage}
                                    alt="TravelGo Mobile App on Smartphone"
                                    className="app-phone-image"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="homev3-cta">
                    <img
                        src="https://images.unsplash.com/photo-1552055642-554ec085233a?q=80&w=1920&h=1080&fit=crop&auto=format"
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
