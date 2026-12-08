import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import api from "./api/axios";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/HomeModern";
import Locations from "./pages/Locations";
import LocationDetails from "./pages/LocationDetails";
import Tours from "./pages/Tours";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyBookings from "./pages/MyBookingsHotels";
import Profile from "./pages/Profile";
import Wishlist from "./pages/Wishlist";
import Contact from "./pages/Contact";
import Faq from "./pages/Faq";
import About from "./pages/About";
import TourDetails from "./pages/TourDetails";
import Checkout from "./pages/Checkout";
import Hotels from "./pages/Hotels";
import HotelDetails from "./pages/HotelDetails";
import HotelCheckout from "./pages/HotelCheckout";
import Dashboard from "./pages/admin/Dashboard";
import ManageLocations from "./pages/admin/ManageLocations";
import ManageTours from "./pages/admin/ManageTours";
import ManageBookings from "./pages/admin/ManageAllBookings";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageHotels from "./pages/admin/ManageHotels";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  const { pathname } = useLocation();
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    const warmCatalog = () => {
      api.get("/locations").catch(() => {});
      api.get("/locations?sort=newest").catch(() => {});
      api.get("/tours").catch(() => {});
      api.get("/tours?sort=newest").catch(() => {});
      api.get("/hotels").catch(() => {});
      api.get("/hotels", { params: { sort: "recommended" } }).catch(() => {});
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warmCatalog, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = window.setTimeout(warmCatalog, 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
      <div className={`app-shell${isAuthPage ? " app-shell-auth" : ""}`}>
        <ScrollToTop />
        {!isAuthPage && <Navbar />}
        <main className="app-main">
          <div className="page-transition-stage" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/locations" element={<Locations />} />
            <Route path="/locations/:id" element={<LocationDetails />} />
            <Route path="/tours" element={<Tours />} />
            <Route path="/tours/:id" element={<TourDetails />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/hotels/:id" element={<HotelDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                }
            />
            <Route
                path="/checkout/:id"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
            />

            <Route
                path="/hotel-checkout/:id"
                element={
                  <ProtectedRoute>
                    <HotelCheckout />
                  </ProtectedRoute>
                }
            />
            <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
            />
            <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
            />

            <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Dashboard />
                  </AdminRoute>
                }
            />
            <Route
                path="/admin/locations"
                element={
                  <AdminRoute>
                    <ManageLocations />
                  </AdminRoute>
                }
            />
            <Route
                path="/admin/tours"
                element={
                  <AdminRoute>
                    <ManageTours />
                  </AdminRoute>
                }
            />
            <Route
                path="/admin/hotels"
                element={
                  <AdminRoute>
                    <ManageHotels />
                  </AdminRoute>
                }
            />
            <Route
                path="/admin/bookings"
                element={
                  <AdminRoute>
                    <ManageBookings />
                  </AdminRoute>
                }
            />
            <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <ManageUsers />
                  </AdminRoute>
                }
            />
          </Routes>
          </div>
        </main>
        {!isAuthPage && !isAdminPage && <Footer />}
      </div>
  );
}

export default App;
