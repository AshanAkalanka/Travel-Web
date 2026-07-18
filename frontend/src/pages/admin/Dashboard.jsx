import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminShell, { AdminIcon } from "../../components/AdminShell";

const Dashboard = () => {
    const [stats, setStats] = useState({
        locations: 0,
        tours: 0,
        hotels: 0,
        users: 0,
        bookings: 0,
        revenue: 0,
        bookingStatuses: []
    });
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [locationsRes, toursRes, hotelsRes, usersRes, bookingsRes, hotelBookingsRes] = await Promise.all([
                    api.get("/locations"),
                    api.get("/tours"),
                    api.get("/hotels"),
                    api.get("/users"),
                    api.get("/bookings"),
                    api.get("/hotel-bookings")
                ]);

                const allBookings = [...bookingsRes.data, ...hotelBookingsRes.data];

                const statuses = ["pending", "confirmed", "cancelled"].map((status) => ({
                    status,
                    count: allBookings.filter((booking) => booking.status === status).length
                }));

                setStats({
                    locations: locationsRes.data.length,
                    tours: toursRes.data.length,
                    hotels: hotelsRes.data.length,
                    users: usersRes.data.length,
                    bookings: allBookings.length,
                    revenue: allBookings
                        .filter((booking) => booking.status === "confirmed")
                        .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0),
                    bookingStatuses: statuses
                });
            } catch (error) {
                setErrorMessage(error.response?.data?.message || "Dashboard data could not be loaded.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const items = [
        { title: "Location catalog", text: "Update destination inventory, media, categories, and pricing.", path: "/admin/locations", icon: "locations", meta: `${stats.locations} published` },
        { title: "Tour inventory", text: "Publish itineraries, schedules, availability, and trip pricing.", path: "/admin/tours", icon: "tours", meta: `${stats.tours} active tours` },
        { title: "Hotel inventory", text: "Manage properties, room availability, amenities, and nightly rates.", path: "/admin/hotels", icon: "hotels", meta: `${stats.hotels} bookable stays` },
        { title: "Booking operations", text: "Review travelers, payments, and reservation status.", path: "/admin/bookings", icon: "bookings", meta: `${stats.bookings} reservations` },
        { title: "User access", text: "Review customer accounts and administrator access.", path: "/admin/users", icon: "users", meta: `${stats.users} accounts` }
    ];

    const maxStatus = Math.max(...stats.bookingStatuses.map((item) => item.count), 1);

    const summaryCards = [
        { label: "Published locations", value: stats.locations, icon: "locations", tone: "blue" },
        { label: "Active tours", value: stats.tours, icon: "tours", tone: "violet" },
        { label: "Bookable hotels", value: stats.hotels, icon: "hotels", tone: "green" },
        { label: "Confirmed revenue", value: `$${stats.revenue.toLocaleString()}`, icon: "bookings", tone: "orange" }
    ];

    return (
        <AdminShell
            eyebrow="Operations center"
            title="Dashboard overview"
            description="Monitor the TravelGo platform and move quickly into daily management tasks."
            actions={<span className="admin-live-indicator"><i /> System operational</span>}
        >
            {errorMessage && <p className="admin-alert admin-alert-error">{errorMessage}</p>}

            <div className="admin-metric-grid">
                {summaryCards.map((card) => (
                    <article className={`admin-metric-card admin-tone-${card.tone}`} key={card.label}>
                        <div className="admin-metric-icon"><AdminIcon name={card.icon} /></div>
                        <div><span>{card.label}</span><strong>{loading ? "—" : card.value}</strong></div>
                        <small>Live platform total</small>
                    </article>
                ))}
            </div>

            <div className="admin-overview-grid">
                <section className="admin-panel admin-booking-panel">
                    <div className="admin-panel-heading">
                        <div><span>Reservations</span><h2>Booking status</h2></div>
                        <strong>{stats.bookings} total</strong>
                    </div>
                    <div className="admin-status-chart">
                        {stats.bookingStatuses.map((item) => (
                            <div className="admin-status-row" key={item.status}>
                                <div className="admin-status-label">
                                    <span className={`admin-status-dot status-dot-${item.status}`} />
                                    <span>{item.status}</span>
                                    <strong>{item.count}</strong>
                                </div>
                                <div className="admin-chart-track">
                                    <div className={`admin-chart-fill chart-fill-${item.status}`} style={{ width: `${(item.count / maxStatus) * 100}%` }} />
                                </div>
                                <small>{stats.bookings ? Math.round((item.count / stats.bookings) * 100) : 0}% of bookings</small>
                            </div>
                        ))}
                        {!loading && !stats.bookingStatuses.length && <p className="admin-muted">No reservation data available.</p>}
                    </div>
                    <Link className="admin-panel-link" to="/admin/bookings">Review all bookings <AdminIcon name="arrow_forward" /></Link>
                </section>

                <section className="admin-panel admin-quick-panel">
                    <div className="admin-panel-heading"><div><span>Shortcuts</span><h2>Manage platform</h2></div></div>
                    <div className="admin-quick-grid">
                        {items.map((item) => (
                            <Link to={item.path} className="admin-quick-card" key={item.path}>
                                <span className="admin-quick-icon"><AdminIcon name={item.icon} /></span>
                                <div><strong>{item.title}</strong><small>{item.text}</small><em>{item.meta}</em></div>
                                <AdminIcon name="arrow_forward" />
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </AdminShell>
    );
};

export default Dashboard;
