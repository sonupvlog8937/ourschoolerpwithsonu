import * as React from "react";
import { styled, useTheme, alpha } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RecentActorsIcon from "@mui/icons-material/RecentActors";
import ExplicitIcon from "@mui/icons-material/Explicit";
import CircleNotificationsIcon from "@mui/icons-material/CircleNotifications";
import LogoutIcon from "@mui/icons-material/Logout";
import TheatersIcon from "@mui/icons-material/Theaters";
import Chip from "@mui/material/Chip";
import { APP_NAME } from "../branding";
import { AuthContext } from "../context/AuthContext";

const drawerWidth = 250;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  variants: [
    {
      props: ({ open }) => open,
      style: {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(["width", "margin"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== "open" })(
  ({ theme }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    variants: [
      {
        props: ({ open }) => open,
        style: {
          ...openedMixin(theme),
          "& .MuiDrawer-paper": openedMixin(theme),
        },
      },
      {
        props: ({ open }) => !open,
        style: {
          ...closedMixin(theme),
          "& .MuiDrawer-paper": closedMixin(theme),
        },
      },
    ],
  })
);

export default function Teacher() {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const { user } = React.useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const topbarName =
    user?.school_name ||
    user?.schoolName ||
    user?.school?.school_name ||
    user?.school?.name ||
    APP_NAME;

  const navArr = [
    { link: "/", component: "Home", icon: HomeIcon },
    { link: "/teacher/details", component: "Details", icon: TheatersIcon },
    { link: "/teacher/periods", component: "Periods", icon: CalendarMonthIcon },
    { link: "/teacher/attendance", component: "Attendance", icon: RecentActorsIcon },
    { link: "/teacher/examinations", component: "Examinations", icon: ExplicitIcon },
    { link: "/teacher/notice", component: "Notice", icon: CircleNotificationsIcon },
    { link: "/logout", component: "Log Out", icon: LogoutIcon },
  ];

  const isActive = (link) => {
    if (!link || link === "/logout") return false;
    if (link === "/teacher/details") return location.pathname === "/teacher" || location.pathname === "/teacher/details";
    return location.pathname.startsWith(link);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={() => setOpen(true)}
            edge="start"
            sx={[
              {
                mr: 2,
              },
              open && { display: "none" },
            ]}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 800 }}>
            {topbarName}
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <DrawerHeader sx={{ px: 1 }}>
          {open ? (
            <Box sx={{ pl: 1, display: "flex", flexDirection: "column" }}>
              <Typography sx={{ fontWeight: 900, lineHeight: 1.1 }}>{topbarName}</Typography>
              <Chip
                size="small"
                label="Teacher Panel"
                sx={{
                  mt: 0.4,
                  height: 20,
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.24 : 0.1),
                  color: theme.palette.primary.main,
                }}
              />
            </Box>
          ) : (
            <Box />
          )}
          <IconButton onClick={() => setOpen(false)}>
            {theme.direction === "rtl" ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List sx={{ height: "100%", px: open ? 1 : 0.5 }}>
          {navArr.map((navItem) => {
            const active = isActive(navItem.link);
            const isLogout = navItem.link === "/logout";
            const button = (
              <ListItemButton
                selected={active}
                sx={{
                  minHeight: 44,
                  px: open ? 1.5 : 1.2,
                  mb: 0.5,
                  borderRadius: 2,
                  justifyContent: open ? "initial" : "center",
                  color: isLogout ? "error.main" : "text.primary",
                  "&.Mui-selected": {
                    bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.24 : 0.12),
                    color: theme.palette.primary.main,
                    "& .MuiListItemIcon-root": { color: theme.palette.primary.main },
                  },
                  "&:hover": {
                    bgcolor: alpha(
                      isLogout ? theme.palette.error.main : theme.palette.primary.main,
                      theme.palette.mode === "dark" ? 0.18 : 0.1
                    ),
                  },
                }}
                onClick={() => navigate(navItem.link)}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 1.5 : "auto",
                    justifyContent: "center",
                    color: isLogout ? "error.main" : "text.secondary",
                  }}
                >
                  <navItem.icon />
                </ListItemIcon>
                <ListItemText primary={navItem.component} sx={{ opacity: open ? 1 : 0 }} />
              </ListItemButton>
            );

            return (
              <ListItem key={navItem.link} disablePadding sx={{ display: "block" }}>
                {open ? button : (
                  <Tooltip title={navItem.component} placement="right" arrow>
                    {button}
                  </Tooltip>
                )}
              </ListItem>
            );
          })}
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, minHeight: "100vh" }}>
        <DrawerHeader />
        <Outlet />
      </Box>
    </Box>
  );
}
