import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/axios";

const Dashboard = () => {
    const [stats, setStats] = useState({
        locations: 0,
        tours: 0,
        users: 0,
        bookings: 0,
        bookingStatuses: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            const [locationsRes, toursRes, usersRes, bookingsRes] = await Promise.all([
                api.get("/locations"),
                api.get("/tours"),
                api.get("/users"),
                api.get("/bookings")
            ]);

            const statuses = ["pending", "confirmed", "cancelled"].map((status) => ({
                status,
                count: bookingsRes.data.filter((booking) => booking.status === status).length
            }));

            setStats({
                locations: locationsRes.data.length,
                tours: toursRes.data.length,
                users: usersRes.data.length,
                bookings: bookingsRes.data.length,
                bookingStatuses: statuses
            });
        };

        fetchStats();
    }, []);

    const items = [
        { title: "Manage Locations", text: "Update destination inventory and pricing.", path: "/admin/locations" },
        { title: "Manage Tours", text: "Publish tours, schedules, and capacity.", path: "/admin/tours" },
        { title: "Manage Bookings", text: "Review travelers and booking status.", path: "/admin/bookings" },
        { title: "Manage Users", text: "Audit customers and admin access.", path: "/admin/users" }
    ];

    const maxStatus = Math.max(...stats.bookingStatuses.map((item) => item.count), 1);

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header page-header-left">
                    <span className="eyebrow page-eyebrow">Operations center</span>
                    <h2>Admin Dashboard</h2>
                    <p className="page-copy">Track platform health with quick stats, booking trends, and direct links into every management area.</p>
                </div>

                <div className="stats-grid">
                    <article className="info-box dashboard-link dashboard-link-light">
                        <span className="dashboard-kicker">Destinations</span>
                        <h3>{stats.locations}</h3>
                        <p>Locations currently published</p>
                    </article>
                    <article className="info-box dashboard-link dashboard-link-light">
                        <span className="dashboard-kicker">Tours</span>
                        <h3>{stats.tours}</h3>
                        <p>Bookable itineraries</p>
                    </article>
                    <article className="info-box dashboard-link dashboard-link-light">
                        <span className="dashboard-kicker">Travelers</span>
                        <h3>{stats.users}</h3>
                        <p>Registered accounts</p>
                    </article>
                    <article className="info-box dashboard-link dashboard-link-light">
                        <span className="dashboard-kicker">Bookings</span>
                        <h3>{stats.bookings}</h3>
                        <p>Total reservations in the system</p>
                    </article>
                </div>

                <div className="admin-dashboard-layout">
                    <div className="details-panel details-panel-light">
                        <h3>Booking Status Chart</h3>
                        <div className="chart-list">
                            {stats.bookingStatuses.map((item) => (
                                <div className="chart-row" key={item.status}>
                                    <div className="chart-label-row">
                                        <span className="status-badge">{item.status}</span>
                                        <strong>{item.count}</strong>
                                    </div>
                                    <div className="chart-track">
                                        <div
                                            className={`chart-bar chart-bar-${item.status}`}
                                            style={{ width: `${(item.count / maxStatus) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid-2 dashboard-grid">
                        {items.map((item) => (
                            <Link to={item.path} className="info-box dashboard-link dashboard-link-light" key={item.path}>
                                <span className="dashboard-kicker">Admin</span>
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Dashboard;
