/* eslint-disable react/prop-types */
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import PageLoader from "../components/system/PageLoader";
import { getRoleHomePath } from "../utils/authUtils";

/**
 * Redirects already-authenticated users away from public landing/login pages
 * directly into their role's dashboard/module.
 */
export default function RedirectIfAuthenticated({ children }) {
  const { user, loading, authenticated } = useContext(AuthContext);

  if (loading && localStorage.getItem("token")) {
    return <PageLoader message="Checking your session…" />;
  }

  if (authenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return children;
}
