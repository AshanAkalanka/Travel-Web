import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Price from "../../components/Price";

const formatDate = (dateString) => {
    if (!dateString) return "Recent";
    const d = new Date(dateString);
    return isNaN(d.getTime())
        ? "Recent"
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const Dashboard = () => {
    const [stats, setStats] = useState({
        locations: 0,
        tours: 0,
        hotels: 0,
        users: 0,
        bookings: 0,
        tourBookingsCount: 0,
        hotelBookingsCount: 0,
        revenue: 0,
        tourRevenue: 0,
        hotelRevenue: 0,
        avgBookingValue: 0,
        confirmationRate: 0,
        totalSlots: 0,
        totalRooms: 0,
        travelersCount: 0,
        adminsCount: 0,
        bookingStatuses: [],
        monthlyTrends: [],
        categories: [],
        recentBookings: []
    });
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [locRes, tourRes, hotelRes, userRes, bookRes, hotelBookRes] = await Promise.allSettled([
                    api.get("/locations"),
                    api.get("/tours"),
                    api.get("/hotels"),
                    api.get("/users"),
                    api.get("/bookings"),
                    api.get("/hotel-bookings")
                ]);

                const locations = locRes.status === "fulfilled" ? locRes.value.data || [] : [];
                const tours = tourRes.status === "fulfilled" ? tourRes.value.data || [] : [];
                const hotels = hotelRes.status === "fulfilled" ? hotelRes.value.data || [] : [];
                const users = userRes.status === "fulfilled" ? userRes.value.data || [] : [];
                const tourBookings = bookRes.status === "fulfilled" ? bookRes.value.data || [] : [];
                const hotelBookings = hotelBookRes.status === "fulfilled" ? hotelBookRes.value.data || [] : [];

                const allBookings = [
                    ...tourBookings.map((b) => ({
                        ...b,
                        bookingType: "tour",
                        itemName: b.tour?.title || "Guided Tour",
                        travelerName: b.user?.name || "Traveler",
                        travelerEmail: b.user?.email || ""
                    })),
                    ...hotelBookings.map((b) => ({
                        ...b,
                        bookingType: "hotel",
                        itemName: b.hotel?.name || "Hotel Stay",
                        travelerName: b.user?.name || "Traveler",
                        travelerEmail: b.user?.email || ""
                    }))
                ];

                const tourConfirmed = tourBookings.filter((b) => b.status === "confirmed");
                const hotelConfirmed = hotelBookings.filter((b) => b.status === "confirmed");
                const tourRevenue = tourConfirmed.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
                const hotelRevenue = hotelConfirmed.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
                const totalRevenue = tourRevenue + hotelRevenue;

                const totalConfirmedCount = tourConfirmed.length + hotelConfirmed.length;
                const avgBookingValue = totalConfirmedCount > 0 ? Math.round(totalRevenue / totalConfirmedCount) : 0;
                const confirmationRate = allBookings.length > 0 ? Math.round((totalConfirmedCount / allBookings.length) * 100) : 0;

                const statuses = ["confirmed", "pending", "cancelled"].map((status) => {
                    const matched = allBookings.filter((b) => b.status === status);
                    return {
                        status,
                        count: matched.length,
                        revenue: matched.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0)
                    };
                });

                // 6 Months Timeline (May to Oct 2026)
                const baseMonths = [
                    { key: "2026-05", label: "May", year: 2026 },
                    { key: "2026-06", label: "Jun", year: 2026 },
                    { key: "2026-07", label: "Jul", year: 2026 },
                    { key: "2026-08", label: "Aug", year: 2026 },
                    { key: "2026-09", label: "Sep", year: 2026 },
                    { key: "2026-10", label: "Oct", year: 2026 }
                ];

                const monthlyTrends = baseMonths.map((m) => {
                    const matched = allBookings.filter((b) => {
                        const d = new Date(b.createdAt || b.travelDate || b.checkIn);
                        if (isNaN(d.getTime())) return false;
                        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                        return k === m.key;
                    });

                    const bCount = matched.length;
                    const rev = matched
                        .filter((b) => b.status === "confirmed")
                        .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

                    return {
                        key: m.key,
                        label: m.label,
                        bookings: bCount,
                        revenue: rev
                    };
                });

                // Destination categories distribution
                const catMap = { city: 0, beach: 0, mountain: 0, adventure: 0, culture: 0 };
                locations.forEach((l) => {
                    const cat = (l.category || "other").toLowerCase();
                    catMap[cat] = (catMap[cat] || 0) + 1;
                });
                const totalLocs = locations.length || 1;
                const categories = Object.entries(catMap).map(([name, count]) => ({
                    name,
                    count,
                    percentage: Math.round((count / totalLocs) * 100)
                })).sort((a, b) => b.count - a.count);

                // Capacity & users
                const totalSlots = tours.reduce((sum, t) => sum + Number(t.availableSlots || 0), 0);
                const totalRooms = hotels.reduce((sum, h) => sum + Number(h.availableRooms || 0), 0);
                const travelersCount = users.filter((u) => u.role !== "admin").length;
                const adminsCount = users.filter((u) => u.role === "admin").length;

                // 5 Most recent reservations
                const recentBookings = [...allBookings]
                    .sort((a, b) => new Date(b.createdAt || b.travelDate || 0) - new Date(a.createdAt || a.travelDate || 0))
                    .slice(0, 5);

                setStats({
                    locations: locations.length,
                    tours: tours.length,
                    hotels: hotels.length,
                    users: users.length,
                    bookings: allBookings.length,
                    tourBookingsCount: tourBookings.length,
                    hotelBookingsCount: hotelBookings.length,
                    revenue: totalRevenue,
                    tourRevenue,
                    hotelRevenue,
                    avgBookingValue,
                    confirmationRate,
                    totalSlots,
                    totalRooms,
                    travelersCount,
                    adminsCount,
                    bookingStatuses: statuses,
                    monthlyTrends,
                    categories,
                    recentBookings
                });
            } catch (error) {
                setErrorMessage(error.response?.data?.message || "Dashboard data could not be loaded.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const shortcutItems = [
        { title: "Location catalog", text: "Update destination inventory and categories.", path: "/admin/locations", icon: "locations", meta: `${stats.locations} published` },
        { title: "Tour inventory", text: "Publish itineraries, schedules, and trip pricing.", path: "/admin/tours", icon: "tours", meta: `${stats.tours} active tours` },
        { title: "Hotel inventory", text: "Manage properties, rooms, and nightly rates.", path: "/admin/hotels", icon: "hotels", meta: `${stats.hotels} bookable stays` },
        { title: "Booking operations", text: "Review travelers, payments, and reservations.", path: "/admin/bookings", icon: "bookings", meta: `${stats.bookings} reservations` },
        { title: "User access", text: "Review customer accounts and admin permissions.", path: "/admin/users", icon: "users", meta: `${stats.users} accounts` }
    ];

    const maxStatus = Math.max(...stats.bookingStatuses.map((item) => item.count), 1);
    const maxMonthBookings = Math.max(...stats.monthlyTrends.map((m) => m.bookings), 4);
    const peakMonth = [...stats.monthlyTrends].sort((a, b) => b.bookings - a.bookings)[0] || { label: "Oct", bookings: 0 };

    const totalRev = stats.revenue || 0;
    const tourShare = totalRev > 0 ? Math.round((stats.tourRevenue / totalRev) * 100) : 50;
    const hotelShare = totalRev > 0 ? 100 - tourShare : 50;

    const summaryCards = [
        { label: "Published locations", value: stats.locations, icon: "locations", tone: "blue" },
        { label: "Active tours", value: stats.tours, icon: "tours", tone: "violet" },
        { label: "Bookable hotels", value: stats.hotels, icon: "hotels", tone: "green" },
        { label: "Confirmed revenue", value: <Price amount={stats.revenue} />, icon: "bookings", tone: "orange" }
    ];

    return (
        <AdminShell
            eyebrow="Operations center"
            title="Dashboard overview"
            description="Real-time performance analytics, reservation momentum, inventory health, and management tools."
            actions={<span className="admin-live-indicator"><i /> System operational</span>}
        >
            {errorMessage && <p className="admin-alert admin-alert-error">{errorMessage}</p>}

            {/* 1. Primary Image 2 Metric Cards */}
            <div className="admin-metric-grid">
                {summaryCards.map((card) => (
                    <article className={`admin-metric-card admin-tone-${card.tone}`} key={card.label}>
                        <div className="admin-metric-info">
                            <span className="admin-metric-label">{card.label}</span>
                            <strong className="admin-metric-value">{loading ? "—" : card.value}</strong>
                        </div>
                        <div className="admin-metric-icon">
                            <AdminIcon name={card.icon} />
                        </div>
                    </article>
                ))}
            </div>

            {/* 2. Secondary Lite KPI Strip */}
            <div className="admin-micro-metrics">
                <article className="admin-micro-card">
                    <span className="admin-micro-card-label">
                        <MaterialIcon name="bookings" /> Total reservations
                    </span>
                    <strong className="admin-micro-card-value">{loading ? "—" : stats.bookings}</strong>
                    <span className="admin-micro-card-sub">{stats.tourBookingsCount} tours · {stats.hotelBookingsCount} stays</span>
                </article>

                <article className="admin-micro-card">
                    <span className="admin-micro-card-label">
                        <MaterialIcon name="check_circle" /> Confirmation rate
                    </span>
                    <strong className="admin-micro-card-value">{loading ? "—" : `${stats.confirmationRate}%`}</strong>
                    <span className="admin-micro-card-sub">Booking conversion rate</span>
                </article>

                <article className="admin-micro-card">
                    <span className="admin-micro-card-label">
                        <MaterialIcon name="payments" /> Avg. booking value
                    </span>
                    <strong className="admin-micro-card-value">
                        {loading ? "—" : <Price amount={stats.avgBookingValue} />}
                    </strong>
                    <span className="admin-micro-card-sub">Per confirmed reservation</span>
                </article>

                <article className="admin-micro-card">
                    <span className="admin-micro-card-label">
                        <MaterialIcon name="users" /> Platform travelers
                    </span>
                    <strong className="admin-micro-card-value">{loading ? "—" : stats.travelersCount}</strong>
                    <span className="admin-micro-card-sub">{stats.adminsCount} administrators</span>
                </article>
            </div>

            {/* 3. Interactive Reservation & Revenue Trend Chart */}
            <section className="admin-chart-card">
                <header className="admin-chart-header">
                    <div className="admin-chart-header-copy">
                        <h2>Reservation & Revenue Momentum</h2>
                        <p>Monthly reservation volume and confirmed revenue over the last 6 months</p>
                    </div>
                    <div className="admin-chart-legend">
                        <span><i className="admin-legend-dot legend-bookings" /> Bookings volume</span>
                        <span><i className="admin-legend-dot legend-revenue" /> Confirmed revenue</span>
                    </div>
                </header>

                <div className="admin-chart-body-grid">
                    <div className="admin-bar-chart-stage">
                        {stats.monthlyTrends.map((m) => {
                            const isSelected = selectedMonth === m.key;
                            const heightPercent = m.bookings > 0
                                ? Math.max(16, Math.round((m.bookings / maxMonthBookings) * 100))
                                : 6;

                            return (
                                <div
                                    className={`admin-bar-column ${isSelected ? "is-selected" : ""}`}
                                    key={m.key}
                                    onMouseEnter={() => setSelectedMonth(m.key)}
                                    onMouseLeave={() => setSelectedMonth(null)}
                                >
                                    <div className="admin-bar-tooltip">
                                        <strong>{m.bookings} Reservations</strong>
                                        <span>Revenue: {m.revenue ? <Price amount={m.revenue} /> : "$0"}</span>
                                    </div>
                                    <span className="admin-bar-value-pill">{m.bookings}</span>
                                    <div className="admin-bar-track">
                                        <div
                                            className="admin-bar-fill"
                                            style={{ height: `${heightPercent}%` }}
                                        />
                                    </div>
                                    <span className="admin-bar-month">{m.label}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="admin-chart-side-stats">
                        <div className="admin-chart-stat-tile">
                            <small>Peak activity</small>
                            <strong>{peakMonth.label} · {peakMonth.bookings} bookings</strong>
                            <span>Highest volume period</span>
                        </div>
                        <div className="admin-chart-stat-tile">
                            <small>Total confirmed revenue</small>
                            <strong><Price amount={stats.revenue} /></strong>
                            <span>Across tours & hotels</span>
                        </div>
                        <div className="admin-chart-stat-tile">
                            <small>Average monthly volume</small>
                            <strong>{Math.round((stats.bookings || 0) / 6)} bookings / mo</strong>
                            <span>Steady platform demand</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Channel Split & Booking Status Health */}
            <div className="admin-two-col-grid">
                {/* Revenue by Channel */}
                <section className="admin-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <span>Revenue mix</span>
                            <h2>Channel performance</h2>
                        </div>
                        <strong><Price amount={stats.revenue} /></strong>
                    </div>

                    <div className="admin-channel-body">
                        <div className="admin-channel-progress">
                            <div className="admin-channel-bar-tour" style={{ width: `${tourShare}%` }} title={`Tours: ${tourShare}%`} />
                            <div className="admin-channel-bar-hotel" style={{ width: `${hotelShare}%` }} title={`Hotels: ${hotelShare}%`} />
                        </div>

                        <div className="admin-channel-cards">
                            <div className="admin-channel-item">
                                <div className="admin-channel-item-header">
                                    <MaterialIcon name="tours" className="channel-icon-tour" />
                                    <span>Tours & Safaris</span>
                                </div>
                                <strong><Price amount={stats.tourRevenue} /></strong>
                                <div className="admin-channel-item-meta">
                                    <span>{stats.tourBookingsCount} bookings</span>
                                    <span>{tourShare}% share</span>
                                </div>
                            </div>

                            <div className="admin-channel-item">
                                <div className="admin-channel-item-header">
                                    <MaterialIcon name="hotels" className="channel-icon-hotel" />
                                    <span>Hotel Stays</span>
                                </div>
                                <strong><Price amount={stats.hotelRevenue} /></strong>
                                <div className="admin-channel-item-meta">
                                    <span>{stats.hotelBookingsCount} bookings</span>
                                    <span>{hotelShare}% share</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Booking Health & Status */}
                <section className="admin-panel admin-booking-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <span>Reservations</span>
                            <h2>Booking status & health</h2>
                        </div>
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
                                    <div
                                        className={`admin-chart-fill chart-fill-${item.status}`}
                                        style={{ width: `${(item.count / maxStatus) * 100}%` }}
                                    />
                                </div>
                                <small>
                                    {stats.bookings ? Math.round((item.count / stats.bookings) * 100) : 0}% of inquiries
                                    {item.revenue > 0 && <> · <Price amount={item.revenue} /></>}
                                </small>
                            </div>
                        ))}
                        {!loading && !stats.bookingStatuses.length && (
                            <p className="admin-muted">No reservation data available.</p>
                        )}
                    </div>
                    <Link className="admin-panel-link" to="/admin/bookings">
                        Review all bookings <AdminIcon name="arrow_forward" />
                    </Link>
                </section>
            </div>

            {/* 5. Destination Catalog Mix & Quick Shortcuts */}
            <div className="admin-two-col-grid">
                {/* Catalog Mix */}
                <section className="admin-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <span>Catalog distribution</span>
                            <h2>Destination categories</h2>
                        </div>
                        <strong>{stats.locations} destinations</strong>
                    </div>

                    <div className="admin-category-body">
                        <div className="admin-category-progress-track">
                            {stats.categories.map((cat) => (
                                <div
                                    key={cat.name}
                                    className={`admin-cat-segment cat-seg-${cat.name}`}
                                    style={{ width: `${cat.percentage}%` }}
                                    title={`${cat.name}: ${cat.count} (${cat.percentage}%)`}
                                />
                            ))}
                        </div>

                        <div className="admin-category-chips">
                            {stats.categories.map((cat) => (
                                <div className="admin-cat-chip" key={cat.name}>
                                    <span className={`admin-cat-chip-dot cat-seg-${cat.name}`} />
                                    <span>{cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}</span>
                                    <strong>{cat.count}</strong>
                                    <small>({cat.percentage}%)</small>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Management Shortcuts */}
                <section className="admin-panel admin-quick-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <span>Shortcuts</span>
                            <h2>Quick operations</h2>
                        </div>
                    </div>
                    <div className="admin-quick-grid">
                        {shortcutItems.map((item) => (
                            <Link to={item.path} className="admin-quick-card" key={item.path}>
                                <span className="admin-quick-icon"><AdminIcon name={item.icon} /></span>
                                <div>
                                    <strong>{item.title}</strong>
                                    <small>{item.text}</small>
                                    <em>{item.meta}</em>
                                </div>
                                <AdminIcon name="arrow_forward" />
                            </Link>
                        ))}
                    </div>
                </section>
            </div>

            {/* 6. Recent Live Reservations Feed */}
            <section className="admin-recent-panel">
                <div className="admin-panel-heading">
                    <div>
                        <span>Live stream</span>
                        <h2>Recent platform reservations</h2>
                    </div>
                    <Link className="admin-panel-link" to="/admin/bookings" style={{ border: 0, padding: 0 }}>
                        View all <AdminIcon name="arrow_forward" />
                    </Link>
                </div>

                <div className="admin-recent-table-wrap">
                    <table className="admin-recent-table">
                        <thead>
                            <tr>
                                <th>Traveler</th>
                                <th>Service</th>
                                <th>Channel</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recentBookings.map((b, idx) => (
                                <tr key={b._id || idx}>
                                    <td>
                                        <div className="admin-user-cell">
                                            <div className="admin-user-initial">
                                                {b.travelerName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="admin-user-info-text">
                                                <strong>{b.travelerName}</strong>
                                                <small>{b.travelerEmail || "Direct booking"}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <strong>{b.itemName}</strong>
                                    </td>
                                    <td>
                                        <span className={`admin-type-badge type-${b.bookingType}`}>
                                            <MaterialIcon name={b.bookingType === "tour" ? "tours" : "hotels"} />
                                            {b.bookingType === "tour" ? "Tour Trip" : "Hotel Stay"}
                                        </span>
                                    </td>
                                    <td>
                                        <strong><Price amount={b.totalPrice} /></strong>
                                    </td>
                                    <td>
                                        <span className={`admin-status-pill status-pill-${b.status}`}>
                                            {b.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span>{formatDate(b.createdAt || b.travelDate || b.checkIn)}</span>
                                    </td>
                                </tr>
                            ))}
                            {!loading && stats.recentBookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: "30px", color: "#64748b" }}>
                                        No reservations recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </AdminShell>
    );
};

export default Dashboard;
