import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import fileToDataUrl from "../../utils/fileToDataUrl";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Dropdown from "../../components/Dropdown";
import Price from "../../components/Price";
import FormModal from "../../components/FormModal";

const durationOptions = ["1 day", "2 days / 1 night", "3 days / 2 nights", "4 days / 3 nights", "5 days / 4 nights", "7 days / 6 nights", "10 days / 9 nights", "14 days / 13 nights"];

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
    const [searchTerm, setSearchTerm] = useState("");
    const [editorOpen, setEditorOpen] = useState(false);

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
            setEditorOpen(false);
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
        setEditorOpen(true);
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

    const filteredTours = tours.filter((tour) =>
        `${tour.title} ${tour.location?.title || ""}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AdminShell
            eyebrow="Inventory management"
            title="Tours"
            description="Build itineraries, connect destinations, and control trip availability and pricing."
            actions={<span className="admin-header-count"><strong>{tours.length}</strong> tours</span>}
        >
            <div className="admin-popup-toolbar">
                <button className="admin-primary-button" type="button" onClick={() => { cancelEdit(); setEditorOpen(true); }}>
                    <MaterialIcon name="tour" /> Add tour
                </button>
            </div>
            <div className="admin-content-grid admin-popup-content-grid">
                <FormModal isOpen={editorOpen} onClose={() => setEditorOpen(false)} eyebrow="Inventory management" title={editId ? "Update tour" : "Add tour"} description="Build the itinerary, availability, pricing, and gallery." size="large">
                <section className="admin-panel admin-editor-panel">
                    <div className="admin-panel-heading admin-editor-heading">
                        <div><span>{editId ? "Editing itinerary" : "New itinerary"}</span><h2>{editId ? "Update tour" : "Add tour"}</h2></div>
                        {editId && <button className="admin-text-button" type="button" onClick={cancelEdit}>Cancel edit</button>}
                    </div>

                    <form className="admin-editor-form" onSubmit={handleSubmit}>
                        
                        <div className="form-group">
                            <label>Location</label>
                            <Dropdown required value={form.location} name="location" ariaLabel="Location" onChange={(e) => setForm({ ...form, location: e.target.value })}>
                                <option value="">Select Location</option>
                                {locations.map((loc) => (
                                    <option key={loc._id} value={loc._id}>{loc.title}</option>
                                ))}
                            </Dropdown>
                        </div>

                        <div className="form-group">
                            <label>Tour Title</label>
                            <input required placeholder="E.g., 3-Day Heritage Exploration" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Duration</label>
                            <Dropdown required value={form.duration} name="duration" ariaLabel="Duration" onChange={(e) => setForm({ ...form, duration: e.target.value })}>
                                <option value="">Select duration</option>
                                {!durationOptions.includes(form.duration) && form.duration && <option value={form.duration}>{form.duration}</option>}
                                {durationOptions.map((duration) => <option value={duration} key={duration}>{duration}</option>)}
                            </Dropdown>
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
                            <button className="admin-primary-button" disabled={submitting}>
                                <MaterialIcon name="save" /> {submitting ? "Saving..." : editId ? "Save tour" : "Save tour"}
                            </button>
                        </div>
                    </form>
                </section>
                </FormModal>

                <section className="admin-panel admin-catalog-panel">
                    <div className="admin-panel-heading">
                        <div><span>Tour inventory</span><h2>Available itineraries</h2></div>
                        <strong>{filteredTours.length} shown</strong>
                    </div>
                    <div className="admin-filter-bar admin-filter-bar-single">
                        <label className="admin-search-field">
                            <MaterialIcon name="search" />
                            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search tours or locations..." />
                        </label>
                    </div>

                    <div className="admin-record-list">
                        {filteredTours.map((tour) => (
                            <article className="admin-record-card" key={tour._id}>
                                <div className="admin-record-media">
                                    {tour.image ? <img src={tour.image} alt="" /> : <AdminIcon name="tours" />}
                                </div>
                                <div className="admin-record-copy">
                                    <div className="admin-record-title"><h3>{tour.title}</h3><span className="admin-record-pill">{tour.duration}</span></div>
                                    <p>{tour.location?.title || "Unassigned location"}</p>
                                    <div className="admin-record-meta admin-record-meta-tour">
                                        <span><small>Price</small><strong><Price amount={tour.price} /></strong></span>
                                        <span><small>Available</small><strong>{tour.availableSlots} slots</strong></span>
                                        <span><small>Starts</small><strong>{tour.startDate ? new Date(tour.startDate).toLocaleDateString() : "Not set"}</strong></span>
                                    </div>
                                </div>
                                <div className="admin-record-actions">
                                    <button className="admin-icon-button" onClick={() => handleEdit(tour)} aria-label={`Edit ${tour.title}`} title="Edit">
                                        <MaterialIcon name="edit" />
                                    </button>
                                    <button className="admin-icon-button admin-icon-danger" onClick={() => deleteTour(tour._id)} aria-label={`Delete ${tour.title}`} title="Delete">
                                        <MaterialIcon name="delete" />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    {loading && <div className="admin-list-state">Loading tours...</div>}
                    {!loading && filteredTours.length === 0 && (
                        <div className="admin-list-state">
                            <AdminIcon name="tours" />
                            <h3>{tours.length ? "No matching tours" : "No tours created"}</h3>
                            <p>{tours.length ? "Try a different search." : "Use the form to create the first itinerary."}</p>
                        </div>
                    )}
                </section>
            </div>
        </AdminShell>
    );
};

export default ManageTours;
