import { Navigate, Outlet } from "react-router-dom";

function AdminRoute({ authData }) {
  if (!authData?.access_token) {
    return <Navigate to="/login" replace />;
  }

  if (authData.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;