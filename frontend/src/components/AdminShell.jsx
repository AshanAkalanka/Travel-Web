import { Link, NavLink } from "react-router-dom";
import useAuth from "../context/useAuth";
import BrandLogo from "./BrandLogo";
import MaterialIcon from "./MaterialIcon";

const AdminIcon = ({ name }) => {
    const icons = {
        dashboard: "dashboard",
        locations: "location_on",
        tours: "luggage",
        hotels: "hotel",
        bookings: "calendar_month",
        users: "group",
        external: "open_in_new",
        shield: "shield"
    };

    return <MaterialIcon name={icons[name] || name} />;
};

const adminLinks = [
    { path: "/admin", label: "Overview", icon: "dashboard", end: true },
    { path: "/admin/locations", label: "Locations", icon: "locations" },
    { path: "/admin/tours", label: "Tours", icon: "tours" },
    { path: "/admin/hotels", label: "Hotels", icon: "hotels" },
    { path: "/admin/bookings", label: "Bookings", icon: "bookings" },
    { path: "/admin/users", label: "Users", icon: "users" }
];

const AdminShell = ({ eyebrow, title, description, actions, children }) => {
    const { userInfo } = useAuth();

    return (
        <section className="admin-portal">
            <div className="admin-portal-shell">
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-brand">
                        <BrandLogo className="admin-sidebar-brand-icon" />
                        <span><strong>Admin workspace</strong><small>TravelGo operations</small></span>
                    </div>

                    <nav className="admin-sidebar-nav" aria-label="Administration">
                        <span className="admin-nav-label">Workspace</span>
                        {adminLinks.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => `admin-sidebar-link${isActive ? " is-active" : ""}`}
                            >
                                <AdminIcon name={item.icon} />
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="admin-sidebar-footer">
                        <div className="admin-user-chip">
                            <span>{userInfo?.name?.charAt(0)?.toUpperCase() || "A"}</span>
                            <div><strong>{userInfo?.name || "Administrator"}</strong><small>{userInfo?.email || "Secure access"}</small></div>
                        </div>
                        <Link to="/" className="admin-view-site">View live website <AdminIcon name="external" /></Link>
                    </div>
                </aside>

                <main className="admin-workspace">
                    <header className="admin-page-header">
                        <div>
                            <span className="admin-page-eyebrow">{eyebrow}</span>
                            <h1>{title}</h1>
                            <p>{description}</p>
                        </div>
                        {actions && <div className="admin-page-actions">{actions}</div>}
                    </header>
                    {children}
                </main>
            </div>
        </section>
    );
};

export { AdminIcon };
export default AdminShell;
