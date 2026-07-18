import Hero from "../components/Hero";
import { Link } from "react-router-dom";
import MaterialIcon from "../components/MaterialIcon";
import image2 from "../assets/image2.jpg";
import image14 from "../assets/image14.jpg";
import image21 from "../assets/image21.jpg";
import image1 from "../assets/italy.jpg";
import image3 from "../assets/canada.jpg";
import image4 from "../assets/germany.jpg";
import image5 from "../assets/spain.jpg";
import image6 from "../assets/france.jpg";
import image22 from "../assets/norway.jpg";

const Home = () => {
    const destinations = [
        {
            title: "Sigiriya",
            label: "Heritage Escape",
            text: "Browse scenic destinations and travel-ready stays.",
            image: image2
        },
        {
            title: "Ella",
            label: "Hill Country",
            text: "Pair every trip with memorable local dining experiences.",
            image: image14
        },
        {
            title: "Mirissa",
            label: "Beach Escape",
            text: "Find quiet coastlines, spa retreats, and slower escapes.",
            image: image21
        }
    ];

    const destinationMoments = [
        {
            title: "Sigiriya",
            label: "Golden Rock",
            image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
        },
        {
            title: "Ella",
            label: "Cloud Trails",
            image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1200&q=80"
        },
        {
            title: "Mirissa",
            label: "Coastal Glow",
            image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80"
        },
        {
            title: "Canada",
            label: "Wild Routes",
            image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
        },
        {
            title: "Norway",
            label: "Nordic Peaks",
            image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80"
        }
    ];

    const cityHighlights = [
        {
            title: "Sri Lanka",
            text: "Discover colorful streets, cultural landmarks, and vibrant local energy woven through every corner of the island.",
            image: "https://images.unsplash.com/photo-1653959699604-1eb000740b57?auto=format&fit=crop&fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=80&w=1200"
        },
        {
            title: "Ella & Highlands",
            text: "Take in dramatic viewpoints, misty rail journeys, and slower mountain escapes surrounded by tea country scenery.",
            image: "https://unsplash.com/photos/jpTT_SAU034/download?force=true&w=1200"
        },
        {
            title: "Southern Coast",
            text: "From golden beaches to oceanfront sunsets, experience the relaxed rhythm that makes the coast unforgettable.",
            image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80"
        }
    ];

    const travelerStories = [
        {
            quote: "I had the most incredible journey with TravelGo. It was truly unforgettable and every detail felt thoughtfully planned.",
            author: "User"
        },
        {
            quote: "TravelGo made my dream vacation a reality. Everything from booking to arrival felt smooth, clear, and exciting.",
            author: "User"
        },
        {
            quote: "One of the best travel experiences I have ever had. I would happily recommend TravelGo to anyone planning a memorable trip.",
            author: "User"
        }
    ];

    return (
        <div className="home-page home-dashboard-page">
            <div className="container home-dashboard-wrap">
                <div className="home-dashboard-grid">
                    <main className="home-dashboard-main">
                        <Hero />

                        <section className="home-dashboard-section">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-kicker">Handpicked for you</span>
                                    <h2>Featured destinations</h2>
                                </div>
                                <Link to="/locations">View all <MaterialIcon name="arrow_forward" /></Link>
                            </div>
                            <div className="featured-destination-grid">
                                {[...destinations, { title: "Kandy", label: "Hill Capital", image: image3 }].map((destination, index) => (
                                    <Link to="/locations" className="featured-destination-card" key={destination.title}>
                                        <img src={destination.image} alt={destination.title} />
                                        <span className="destination-heart" aria-hidden="true"><MaterialIcon name="favorite_border" /></span>
                                        <div className="featured-destination-overlay">
                                            <span>{destination.label}</span>
                                            <h3>{destination.title}</h3>
                                            <p>From <strong>${[399, 299, 349, 279][index]}</strong></p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        <section className="home-dashboard-section">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-kicker">Ready-made escapes</span>
                                    <h2>Top trip packages</h2>
                                </div>
                                <Link to="/tours">Explore tours <MaterialIcon name="arrow_forward" /></Link>
                            </div>
                            <div className="home-trip-grid">
                                {[
                                    { title: "Highland Rail Escape", duration: "4 Days", price: 499, rating: "4.8", image: image14 },
                                    { title: "Coastal Discovery", duration: "6 Days", price: 749, rating: "4.9", image: image21 },
                                    { title: "Heritage Island Tour", duration: "8 Days", price: 999, rating: "4.7", image: image2 }
                                ].map((trip) => (
                                    <Link className="home-trip-card" to="/tours" key={trip.title}>
                                        <div className="home-trip-image">
                                            <img src={trip.image} alt={trip.title} />
                                            <span>{trip.duration}</span>
                                        </div>
                                        <div className="home-trip-body">
                                            <h3>{trip.title}</h3>
                                            <p>Guide · Hotel · Breakfast</p>
                                            <div>
                                                <strong>${trip.price}<small> / person</small></strong>
                                                <span className="home-trip-rating"><MaterialIcon name="star" filled /> {trip.rating}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        <section className="home-dashboard-section home-category-section">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-kicker">Find your travel style</span>
                                    <h2>Explore by category</h2>
                                </div>
                            </div>
                            <div className="home-category-grid">
                                {[
                                    { icon: "auto_awesome", title: "Beach", copy: "Sunlit coastlines" },
                                    { icon: "travel_explore", title: "Nature", copy: "Wild island trails" },
                                    { icon: "map", title: "Culture", copy: "Stories and heritage" },
                                    { icon: "flight_takeoff", title: "Adventure", copy: "Trips with a thrill" }
                                ].map((category) => (
                                    <Link to="/tours" className="home-category-card" key={category.title}>
                                        <span className="home-category-icon"><MaterialIcon name={category.icon} /></span>
                                        <div>
                                            <h3>{category.title}</h3>
                                            <p>{category.copy}</p>
                                        </div>
                                        <MaterialIcon name="arrow_forward" />
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </main>

                    <aside className="home-dashboard-aside">
                        <section className="dashboard-side-card destination-map-card">
                            <div className="side-card-heading">
                                <div>
                                    <span className="dashboard-kicker">Plan visually</span>
                                    <h2>Find destinations</h2>
                                </div>
                                <span className="side-card-icon"><MaterialIcon name="location_on" /></span>
                            </div>
                            <div className="mini-map" role="img" aria-label="World map showing travel destinations">
                                <img className="world-map-image" src="/world-map.svg" alt="World map with country borders" />
                                <span className="map-route" />
                                <span className="map-pin map-pin-one">$299</span>
                                <span className="map-pin map-pin-two">$399</span>
                                <span className="map-pin map-pin-three">$749</span>
                            </div>
                            <Link className="side-card-link" to="/locations"><MaterialIcon name="location_on" /> Explore all destinations</Link>
                        </section>

                        <section className="dashboard-side-card upcoming-trip-card">
                            <div className="side-card-heading">
                                <div>
                                    <span className="dashboard-kicker">Next adventure</span>
                                    <h2>Your upcoming trip</h2>
                                </div>
                                <Link to="/my-bookings">View</Link>
                            </div>
                            <div className="upcoming-trip-summary">
                                <img src={image14} alt="Ella highlands" />
                                <div>
                                    <span className="trip-status">Confirmed</span>
                                    <h3>Ella Highlands</h3>
                                    <p>Aug 12 – Aug 16 · 2 travelers</p>
                                </div>
                            </div>
                            <div className="trip-timeline">
                                <div><span>12</span><p><strong>Train to Ella</strong><small>09:30 AM</small></p></div>
                                <div><span>13</span><p><strong>Little Adam’s Peak</strong><small>07:00 AM</small></p></div>
                                <div><span>14</span><p><strong>Tea country tour</strong><small>10:00 AM</small></p></div>
                            </div>
                        </section>

                        <section className="dashboard-side-card travel-deal-card">
                            <img src={image21} alt="Sri Lankan coast" />
                            <div>
                                <span>Limited summer offer</span>
                                <h2>Save 20% on coastal escapes</h2>
                                <Link to="/tours">View deals <MaterialIcon name="arrow_forward" /></Link>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>

            <div className="legacy-home-content" aria-hidden="true">
            <Hero />

            <section className="home-welcome-section">
                <div className="home-welcome-overlay">
                    <div className="container">
                        <div className="welcome-header">
                            <h2 className="welcome-title">Why TravelGo</h2>
                            <span className="welcome-divider"></span>
                            <p className="welcome-subtitle">
                                <em>A polished travel platform designed for discovering the world with more clarity, inspiration, and confidence.</em>
                            </p>
                        </div>
                        <div className="welcome-grid">
                            {[
                                { 
                                    title: "Curated Tours", 
                                    link: "/tours",
                                    text: "Compare curated tours and book guided journeys across the island with ease. TravelGo makes exploring simpler." 
                                },
                                { 
                                    title: "Scenic Locations", 
                                    link: "/locations",
                                    text: "From coastal retreats to hill country journeys, discover breathtaking heritage landmarks and premium island stays." 
                                },
                                { 
                                    title: "Seamless Planning", 
                                    link: "/contact",
                                    text: "Save favorite places for later, manage upcoming plans, and chat with local experts from a single modern interface." 
                                }
                            ].map((item, idx) => (
                                <div className="welcome-card" key={idx}>
                                    <h3 className="welcome-card-title">{item.title}</h3>
                                    <p className="welcome-card-text">
                                        <em>{item.text}</em>
                                    </p>
                                    <span className="welcome-divider-small"></span>
                                    <a href={item.link} className="welcome-link">Read More</a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="home-premium-section">
                <div className="container">
                    <div className="sleet-news-header">
                        <h2 className="sleet-news-heading">Popular Destinations</h2>
                        <p className="sleet-news-copy">
                            TravelGo brings together destinations, tours, and booking in one <br />
                            polished place so planning feels simple from the very first click.<br />
                            Everything you need for the perfect travel experience.
                        </p>
                    </div>

                    <div className="sleet-news-grid">
                        {destinations.map((item) => (
                            <article className="sleet-news-card" key={item.title}>
                                <img src={item.image} alt={item.title} className="sleet-news-image" />
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="traveler-stories-section">
                <div className="container">
                    <div className="traveler-stories-layout">
                        <div className="traveler-stories-intro">
                            <h2>Traveler Stories</h2>
                            <p>
                                Each story reflects the unique experiences of travelers who trusted
                                TravelGo to shape memorable escapes. Let their journeys inspire your next one.
                            </p>
                        </div>

                        <div className="traveler-stories-grid">
                            {travelerStories.map((story, index) => (
                                <article className="traveler-story-card" key={`${story.author}-${index}`}>
                                    <div className="traveler-story-stars">{[1, 2, 3, 4, 5].map((star) => <MaterialIcon key={star} name="star" filled />)}</div>
                                    <p className="traveler-story-quote">"{story.quote}"</p>
                                    <h3 className="traveler-story-author">{story.author}</h3>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="home-moments-section">
                <div className="container">
                    <div className="destination-showcase-header">
                        <span className="destination-showcase-kicker">Travel Moments</span>
                        <h2 className="destination-showcase-heading">Collect beautiful travel moments</h2>
                        <p className="destination-showcase-copy">
                            Discover the places travelers keep coming back to, from misty hill country mornings
                            to sunlit coastlines and cinematic mountain views.
                        </p>
                    </div>

                    <div className="destination-showcase-grid">
                        {destinationMoments.map((item) => (
                            <article className="destination-showcase-card" key={item.title}>
                                <img src={item.image} alt={item.title} className="destination-showcase-image" />
                                <div className="destination-showcase-overlay">
                                    <p className="destination-showcase-label">{item.label}</p>
                                    <h3 className="destination-showcase-title">{item.title}</h3>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="city-explore-section">
                <div className="container">
                    <div className="city-explore-header">
                        <span className="city-explore-kicker">Explore The City</span>
                    </div>

                    <div className="city-explore-grid">
                        {cityHighlights.map((item) => (
                            <article className="city-explore-card" key={item.title}>
                                <div className="city-explore-image-frame">
                                    <img src={item.image} alt={item.title} className="city-explore-image" />
                                </div>
                                <div className="city-explore-content">
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="home-contact-callout-section">
                <div className="container">
                    <div className="home-contact-callout">
                        <div className="home-contact-callout-overlay">
                            <div className="home-contact-callout-content">
                                <h2>Start planning your next adventure</h2>
                                <Link to="/contact" className="home-contact-callout-btn">
                                    Contact Us
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="home-faq-callout-section">
                <div className="container">
                    <div className="home-faq-callout">
                        <h2>Have some questions?</h2>
                        <p>
                            Find quick answers about bookings, payments, planning your next escape,
                            and everything else you need before you travel.
                        </p>
                        <Link to="/faq" className="home-faq-callout-btn">
                            View FAQ&apos;s
                        </Link>
                    </div>
                </div>
            </section>

            <section className="home-collage-section">
                <div className="destinations-collage">
                    <div className="collage-item item-1">
                        <img src={image1} alt="italy" />
                        <h3 className="collage-text">Italy</h3>
                    </div>
                    <div className="collage-item item-2">
                        <img src={image22} alt="norway" />
                        <h3 className="collage-text">Norway</h3>
                    </div>
                    <div className="collage-item item-3">
                        <img src={image3} alt="canada" />
                        <h3 className="collage-text">Canada</h3>
                    </div>
                    <div className="collage-item item-4">
                        <img src={image4} alt="germany" />
                        <h3 className="collage-text">Germany</h3>
                    </div>
                    <div className="collage-item item-5">
                        <img src={image5} alt="spain" />
                        <h3 className="collage-text">Spain</h3>
                    </div>
                    <div className="collage-item item-6">
                        <img src={image6} alt="france" />
                        <h3 className="collage-text">France</h3>
                    </div>
                </div>
            </section>
            </div>
        </div>
    );
};

export default Home;
