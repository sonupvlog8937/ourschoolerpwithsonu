/* eslint-disable react/prop-types */
import React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Divider,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import AppsIcon from "@mui/icons-material/Apps";
import { getDynamicPortalModules } from "../../utils/rbacUtils";

export default function DynamicRoleModulesList({ open, excludeModuleKeys = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { myPermissions, catalog } = useSelector((state) => state.rbac || {});

  const modules = React.useMemo(
    () => getDynamicPortalModules(myPermissions, catalog, ["dashboards", ...excludeModuleKeys]),
    [myPermissions, catalog, excludeModuleKeys]
  );

  if (!modules.length) return null;

  return (
    <>
      <Divider sx={{ my: 1 }} />
      {open ? (
        <Box sx={{ px: 1.5, pb: 0.5 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: "text.disabled",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontSize: "0.65rem",
            }}
          >
            Assigned Modules
          </Typography>
        </Box>
      ) : null}
      {modules.map((mod) => {
        const active = location.pathname.startsWith(mod.link);
        const btn = (
          <ListItemButton
            selected={active}
            onClick={() => navigate(mod.link)}
            sx={{
              minHeight: 42,
              px: open ? 1.5 : 1.2,
              mb: 0.5,
              borderRadius: 2,
              justifyContent: open ? "initial" : "center",
              color: "text.primary",
              "&.Mui-selected": {
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
                "& .MuiListItemIcon-root": { color: theme.palette.primary.main },
              },
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 1.5 : "auto",
                justifyContent: "center",
                color: "text.secondary",
              }}
            >
              <AppsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={mod.label} sx={{ opacity: open ? 1 : 0 }} />
          </ListItemButton>
        );

        return (
          <ListItem key={mod.moduleKey} disablePadding sx={{ display: "block" }}>
            {open ? btn : <Tooltip title={mod.label} placement="right" arrow>{btn}</Tooltip>}
          </ListItem>
        );
      })}
    </>
  );
}
