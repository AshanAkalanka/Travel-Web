import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Dropdown from "../../components/Dropdown";

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [deletingId, setDeletingId] = useState(null);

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
        if (!window.confirm("Permanently delete this user account?")) return;
        setDeletingId(id);
        try {
            await api.delete(`/users/${id}`);
            await fetchUsers();
        } finally {
            setDeletingId(null);
        }
    };

    const filteredUsers = users.filter((user) => {
        const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch && (roleFilter === "all" || user.role === roleFilter);
    });

    const adminCount = users.filter((user) => user.role === "admin").length;

    return (
        <AdminShell
            eyebrow="Access management"
            title="Users"
            description="Review registered accounts and keep administrator access clearly visible."
            actions={<span className="admin-header-count"><strong>{users.length}</strong> accounts</span>}
        >
            <div className="admin-user-metrics">
                <article><div><small>Total accounts</small><strong>{users.length}</strong></div><span className="admin-user-metric-icon"><AdminIcon name="users" /></span></article>
                <article><div><small>Administrators</small><strong>{adminCount}</strong></div><span className="admin-user-metric-icon admin-user-metric-admin"><AdminIcon name="shield" /></span></article>
                <article><div><small>Travelers</small><strong>{users.length - adminCount}</strong></div><span className="admin-user-metric-icon admin-user-metric-traveler"><AdminIcon name="locations" /></span></article>
            </div>

            <section className="admin-panel admin-users-panel">
                <div className="admin-panel-heading admin-users-heading">
                    <div><span>Account directory</span><h2>Registered users</h2></div>
                    <div className="admin-user-filters">
                        <label className="admin-search-field">
                            <MaterialIcon name="search" />
                            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search name or email..." />
                        </label>
                        <Dropdown value={roleFilter} name="roleFilter" onChange={(event) => setRoleFilter(event.target.value)} ariaLabel="Filter users by role">
                            <option value="all">All roles</option>
                            <option value="user">Travelers</option>
                            <option value="admin">Administrators</option>
                        </Dropdown>
                    </div>
                </div>

                <div className="admin-user-table">
                    <div className="admin-user-table-head"><span>User</span><span>Role</span><span>Account access</span><span>Action</span></div>
                    {filteredUsers.map((user) => (
                        <article className="admin-user-row" key={user._id}>
                            <div className="admin-user-identity">
                                {user.profileImage ? <img src={user.profileImage} alt="" /> : <span>{user.name?.charAt(0)?.toUpperCase() || "U"}</span>}
                                <div><strong>{user.name}</strong><small>{user.email}</small></div>
                            </div>
                            <span className={`admin-role-badge admin-role-${user.role}`}><i /> {user.role === "admin" ? "Administrator" : "Traveler"}</span>
                            <span className="admin-access-label"><AdminIcon name={user.role === "admin" ? "shield" : "users"} />{user.role === "admin" ? "Full management" : "Customer account"}</span>
                            <button className="admin-delete-user" disabled={deletingId === user._id} onClick={() => deleteUser(user._id)}>
                                <MaterialIcon name="delete" />
                                {deletingId === user._id ? "Deleting..." : "Delete"}
                            </button>
                        </article>
                    ))}
                </div>

                {loading && <div className="admin-list-state">Loading users...</div>}
                {!loading && filteredUsers.length === 0 && (
                    <div className="admin-list-state">
                        <AdminIcon name="users" />
                        <h3>No matching users</h3>
                        <p>Try a different search or role filter.</p>
                    </div>
                )}
            </section>
        </AdminShell>
    );
};

export default ManageUsers;
