import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/users");
            setUsers(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const deleteUser = async (id) => {
        await api.delete(`/users/${id}`);
        await fetchUsers();
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Admin users</span>
                    <h2>Manage Users</h2>
                    <p className="page-copy">Review account roles and keep access under control.</p>
                </div>
                <div className="grid-2 dashboard-grid">
                    {users.map((user) => (
                        <article className="card info-card-light" key={user._id}>
                            <div className="card-body">
                                <div className="card-topline">
                                    <span className="pill">{user.role}</span>
                                    <span className="muted-dark">{user.email}</span>
                                </div>
                                <h3>{user.name}</h3>
                                <p className="muted-dark">Account access: {user.role === "admin" ? "Administrator" : "Traveler"}</p>
                                <div className="spaced-top">
                                    <button className="btn small danger" onClick={() => deleteUser(user._id)}>
                                        Delete User
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                {!loading && users.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No users found</h3>
                        <p>Registered users will appear here once accounts are created.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ManageUsers;
