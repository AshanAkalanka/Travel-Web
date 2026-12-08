import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import fileToDataUrl from "../../utils/fileToDataUrl";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Dropdown from "../../components/Dropdown";
import Price from "../../components/Price";
import FormModal from "../../components/FormModal";

const countryOptions = ["Sri Lanka", "India", "Japan", "Italy", "USA", "Australia", "United Kingdom", "France", "Maldives", "Indonesia"];

const initialForm = {
    title: "",
    country: "",
    city: "",
    description: "",
    image: "",
    gallery: [],
    priceFrom: "",
    category: "city"
};

const ManageLocations = () => {
    const [locations, setLocations] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [editorOpen, setEditorOpen] = useState(false);

    const fetchLocations = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/locations");
            setLocations(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editId) {
                await api.put(`/locations/${editId}`, form);
            } else {
                await api.post("/locations", form);
            }
            setForm(initialForm);
            setEditId(null);
            setEditorOpen(false);
            await fetchLocations();
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (loc) => {
        setEditId(loc._id);
        setForm({
            title: loc.title || "",
            country: loc.country || "",
            city: loc.city || "",
            description: loc.description || "",
            image: loc.image || "",
            gallery: [],
            priceFrom: loc.priceFrom || "",
            category: loc.category || "city"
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

    const deleteLocation = async (id) => {
        if (!window.confirm("Are you sure you want to delete this location?")) return;
        await api.delete(`/locations/${id}`);
        await fetchLocations();
    };

    const filteredLocations = locations.filter((location) => {
        const matchesSearch = `${location.title} ${location.city} ${location.country}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch && (categoryFilter === "all" || location.category === categoryFilter);
    });

    return (
        <AdminShell
            eyebrow="Catalog management"
            title="Locations"
            description="Create, edit, and organize the destinations shown across the TravelGo experience."
            actions={<span className="admin-header-count"><strong>{locations.length}</strong> destinations</span>}
        >
            <div className="admin-popup-toolbar">
                <button className="admin-primary-button" type="button" onClick={() => { cancelEdit(); setEditorOpen(true); }}>
                    <MaterialIcon name="location_on" /> Add destination
                </button>
            </div>
            <div className="admin-content-grid admin-popup-content-grid">
                <FormModal isOpen={editorOpen} onClose={() => setEditorOpen(false)} eyebrow="Catalog management" title={editId ? "Update destination" : "Add destination"} description="Create the location details, pricing, category, and gallery." size="large">
                <section className="admin-panel admin-editor-panel">
                    <div className="admin-panel-heading admin-editor-heading">
                        <div><span>{editId ? "Editing record" : "New record"}</span><h2>{editId ? "Update destination" : "Add destination"}</h2></div>
                        {editId && <button className="admin-text-button" type="button" onClick={cancelEdit}>Cancel edit</button>}
                    </div>

                    <form className="admin-editor-form" onSubmit={handleSubmit}>
                        
                        <div className="form-group">
                            <label>Title</label>
                            <input required placeholder="E.g., Sigiriya Rock Fortress" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>
                        
                        <div className="form-group">
                            <label>Country</label>
                            <Dropdown required value={form.country} name="country" ariaLabel="Country" onChange={(e) => setForm({ ...form, country: e.target.value })}>
                                <option value="">Select country</option>
                                {!countryOptions.includes(form.country) && form.country && <option value={form.country}>{form.country}</option>}
                                {countryOptions.map((country) => <option value={country} key={country}>{country}</option>)}
                            </Dropdown>
                        </div>
                        
                        <div className="form-group">
                            <label>City</label>
                            <input required placeholder="E.g., Dambulla" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Starting Price ($)</label>
                            <input required type="number" placeholder="0" value={form.priceFrom} onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <Dropdown value={form.category} name="category" ariaLabel="Category" onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                <option value="city">City</option>
                                <option value="beach">Beach</option>
                                <option value="mountain">Mountain</option>
                                <option value="adventure">Adventure</option>
                                <option value="culture">Culture</option>
                            </Dropdown>
                        </div>
                        
                        <div className="form-group form-group-full">
                            <label>Destination Gallery</label>
                            <input type="file" accept="image/*" multiple onChange={handleImageChange} />
                            
                            {form.gallery.length > 0 ? (
                                <div className="multi-upload-grid">
                                    {form.gallery.map((image) => (
                                        <div className="upload-preview" key={image}>
                                            <img src={image} alt="Location preview" className="upload-preview-image" />
                                        </div>
                                    ))}
                                </div>
                            ) : form.image && (
                                <div className="image-preview-area">
                                    <img src={form.image} alt="Current location" />
                                </div>
                            )}
                        </div>

                        <div className="form-group form-group-full">
                            <label>Description</label>
                            <textarea required placeholder="Describe what makes this location special..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}></textarea>
                        </div>
                        
                        <div className="form-actions">
                            <button className="admin-primary-button" disabled={submitting}>
                                <MaterialIcon name="save" /> {submitting ? "Saving..." : editId ? "Save destination" : "Save destination"}
                            </button>
                        </div>
                    </form>
                </section>
                </FormModal>

                <section className="admin-panel admin-catalog-panel">
                    <div className="admin-panel-heading">
                        <div><span>Destination catalog</span><h2>Published locations</h2></div>
                        <strong>{filteredLocations.length} shown</strong>
                    </div>
                    <div className="admin-filter-bar">
                        <label className="admin-search-field">
                            <MaterialIcon name="search" />
                            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search destinations..." />
                        </label>
                        <Dropdown value={categoryFilter} name="category" onChange={(event) => setCategoryFilter(event.target.value)} ariaLabel="Filter by category">
                            <option value="all">All categories</option>
                            <option value="city">City</option>
                            <option value="beach">Beach</option>
                            <option value="mountain">Mountain</option>
                            <option value="adventure">Adventure</option>
                            <option value="culture">Culture</option>
                        </Dropdown>
                    </div>

                    <div className="admin-record-list">
                        {filteredLocations.map((loc) => (
                            <article className="admin-record-card" key={loc._id}>
                                <div className="admin-record-media">
                                    {loc.image ? <img src={loc.image} alt="" /> : <AdminIcon name="locations" />}
                                </div>
                                <div className="admin-record-copy">
                                    <div className="admin-record-title"><h3>{loc.title}</h3><span className="admin-record-pill">{loc.category}</span></div>
                                    <p>{loc.city}, {loc.country}</p>
                                    <div className="admin-record-meta">
                                        <span><small>Starting from</small><strong><Price amount={loc.priceFrom} /></strong></span>
                                        <span><small>Status</small><strong className="admin-published-state"><i /> Published</strong></span>
                                    </div>
                                </div>
                                <div className="admin-record-actions">
                                    <button className="admin-icon-button" onClick={() => handleEdit(loc)} aria-label={`Edit ${loc.title}`} title="Edit">
                                        <MaterialIcon name="edit" />
                                    </button>
                                    <button className="admin-icon-button admin-icon-danger" onClick={() => deleteLocation(loc._id)} aria-label={`Delete ${loc.title}`} title="Delete">
                                        <MaterialIcon name="delete" />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    {loading && <div className="admin-list-state">Loading destinations...</div>}
                    {!loading && filteredLocations.length === 0 && (
                        <div className="admin-list-state">
                            <AdminIcon name="locations" />
                            <h3>{locations.length ? "No matching destinations" : "No locations created"}</h3>
                            <p>{locations.length ? "Try another search or category." : "Use the form to create your first destination."}</p>
                        </div>
                    )}
                </section>
            </div>
        </AdminShell>
    );
};

export default ManageLocations;
