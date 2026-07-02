import { Navigate } from "react-router-dom";
import useAuth from "../context/useAuth";

const AdminRoute = ({ children }) => {
    const { userInfo } = useAuth();

    if (!userInfo) return <Navigate to="/login" />;
    if (userInfo.role !== "admin") return <Navigate to="/" />;

    return children;
};

export default AdminRoute;
