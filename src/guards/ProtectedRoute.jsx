/* eslint-disable react/prop-types */

import React, { useContext, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Paper, Typography } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { AuthContext } from "../context/AuthContext";
import PageLoader from "../components/system/PageLoader";
import { canAccessRoute } from "../utils/rbacUtils";
import { getRoleHomePath } from "../utils/authUtils";
import { fetchMyPermissions } from "../state/rbacSlice";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, authenticated } = useContext(AuthContext);
  const dispatch = useDispatch();
  const { myPermissions, myPermissionsLoaded, myPermissionsError, catalog } = useSelector((state) => state.rbac);
  const location = useLocation();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setChecked(true);
  }, [user, authenticated]);

  if (loading) {
    return <PageLoader message="Checking your session…" />;
  }

  if (checked && !authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (checked && allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  if (checked && authenticated && !myPermissionsLoaded) {
    return <PageLoader message="Loading your permissions…" />;
  }

  if (checked && authenticated && !myPermissions) {
    return (
      <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center", p: 3, bgcolor: "#f8fafc" }}>
        <Paper elevation={0} sx={{ p: 4, maxWidth: 440, textAlign: "center", border: "1px solid #e2e8f0", borderRadius: 2 }}>
          <LockOutlinedIcon sx={{ fontSize: 44, color: "#ef4444", mb: 1 }} />
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Unable to verify access
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {myPermissionsError || "Permission data is unavailable. Try checking again."}
          </Typography>
          <Button
            variant="contained"
            onClick={() => dispatch(fetchMyPermissions())}
            sx={{ textTransform: "none", bgcolor: "#f26522", "&:hover": { bgcolor: "#d9531e" } }}
          >
            Retry permission check
          </Button>
        </Paper>
      </Box>
    );
  }

  if (
    checked &&
    authenticated &&
    myPermissionsLoaded &&
    myPermissions &&
    !canAccessRoute(myPermissions, location.pathname, catalog)
  ) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "grid",
          placeItems: "center",
          p: 3,
          bgcolor: "#f8fafc",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 4,
            maxWidth: 440,
            textAlign: "center",
            border: "1px solid #e2e8f0",
            borderRadius: 2,
          }}
        >
          <LockOutlinedIcon sx={{ fontSize: 44, color: "#ef4444", mb: 1 }} />
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Access Denied (403)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            You do not have permission to access this module or page. Contact your School Admin or Super Admin if you need access.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(getRoleHomePath(user?.role), { replace: true })}
            sx={{ textTransform: "none", bgcolor: "#f26522", "&:hover": { bgcolor: "#d9531e" } }}
          >
            Go to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return children;
};

export default ProtectedRoute;
