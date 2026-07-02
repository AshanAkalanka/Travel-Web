import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import fileToDataUrl from "../../utils/fileToDataUrl";

const initialForm = {
    location: "",
    title: "",
    image: "",
    gallery: [],
    duration: "",
    price: "",
    availableSlots: "",
    startDate: "",
    description: ""
};

const ManageTours = () => {
    const [tours, setTours] = useState([]);
    const [locations, setLocations] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [toursRes, locationsRes] = await Promise.all([
                api.get("/tours"),
                api.get("/locations")
            ]);
            setTours(toursRes.data);
            setLocations(locationsRes.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editId) {
                await api.put(`/tours/${editId}`, form);
            } else {
                await api.post("/tours", form);
            }
            setForm(initialForm);
            setEditId(null);
            await fetchData();
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (tour) => {
        setEditId(tour._id);
        const tourLocationId = tour.location ? (typeof tour.location === 'object' ? tour.location._id : tour.location) : "";
        
        let formattedDate = "";
        if (tour.startDate) {
            formattedDate = new Date(tour.startDate).toISOString().split('T')[0];
        }

        setForm({
            location: tourLocationId,
            title: tour.title || "",
            image: tour.image || "",
            gallery: [],
            duration: tour.duration || "",
            price: tour.price || "",
            availableSlots: tour.availableSlots || "",
            startDate: formattedDate,
            description: tour.description || ""
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setEditId(null);
        setForm(initialForm);
    };

    const handleImageChange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const gallery = await Promise.all(files.map((file) => fileToDataUrl(file)));
        setForm((current) => ({
            ...current,
            image: gallery[0],
            gallery
        }));
    };

    const deleteTour = async (id) => {
        if (!window.confirm("Are you sure you want to delete this tour?")) return;
        await api.delete(`/tours/${id}`);
        await fetchData();
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Admin tours</span>
                    <h2>Manage Tours</h2>
                    <p className="page-copy">Create itineraries, assign destinations, and control availability.</p>
                </div>

                <div className="admin-layout">
                    <form className="admin-form-horizontal admin-form-light" onSubmit={handleSubmit}>
                        <h3>{editId ? "Edit Tour" : "Add a Tour"}</h3>
                        
                        <div className="form-group">
                            <label>Location</label>
                            <select required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
                                <option value="">Select Location</option>
                                {locations.map((loc) => (
                                    <option key={loc._id} value={loc._id}>{loc.title}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Tour Title</label>
                            <input required placeholder="E.g., 3-Day Heritage Exploration" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Duration</label>
                            <input required placeholder="E.g., 3 Days, 2 Nights" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Price per Person ($)</label>
                            <input required type="number" placeholder="250" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Available Slots</label>
                            <input required type="number" placeholder="10" value={form.availableSlots} onChange={(e) => setForm({ ...form, availableSlots: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Start Date</label>
                            <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                        </div>

                        <div className="form-group form-group-full">
                            <label>Tour Gallery</label>
                            <input type="file" accept="image/*" multiple onChange={handleImageChange} />
                            
                            {form.gallery.length > 0 ? (
                                <div className="multi-upload-grid">
                                    {form.gallery.map((image) => (
                                        <div className="upload-preview" key={image}>
                                            <img src={image} alt="Tour preview" className="upload-preview-image" />
                                        </div>
                                    ))}
                                </div>
                            ) : form.image && (
                                <div className="image-preview-area">
                                    <img src={form.image} alt="Current tour" />
                                </div>
                            )}
                        </div>

                        <div className="form-group form-group-full">
                            <label>Description</label>
                            <textarea required placeholder="Describe the itinerary and highlights..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}></textarea>
                        </div>

                        <div className="form-actions">
                            <button className="btn btn-submit" disabled={submitting}>
                                {submitting ? "Saving..." : editId ? "Update Tour" : "Add Tour"}
                            </button>
                            {editId && (
                                <button type="button" className="btn btn-outline btn-submit" onClick={cancelEdit}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="admin-stack">
                        {tours.map((tour) => (
                            <article className="card info-card-light" key={tour._id}>
                                <div className="card-body row-between">
                                    <div>
                                        <div className="card-topline">
                                            <span className="pill">{tour.duration}</span>
                                            <span className="muted-dark">${tour.price}</span>
                                        </div>
                                        <h3>{tour.title}</h3>
                                        <p className="muted-dark">{tour.location?.title}</p>
                                    </div>
                                    <div className="row-gap action-row">
                                        <button className="btn small" onClick={() => handleEdit(tour)}>
                                            Edit
                                        </button>
                                        <button className="btn small danger" onClick={() => deleteTour(tour._id)}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
                {!loading && tours.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No tours created</h3>
                        <p>Add your first itinerary to make bookings available on the site.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ManageTours;
