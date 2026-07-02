import Hero from "../components/Hero";
import { Link } from "react-router-dom";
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
        <div className="home-page">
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
                                    <div className="traveler-story-stars">★★★★★</div>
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
    );
};

export default Home;
