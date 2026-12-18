import React, { useState, useContext } from 'react';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  Container,
  Avatar,
  Button,
  Tooltip,
  MenuItem,
  Divider,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import MenuIcon from '@mui/icons-material/Menu';
import LoginIcon from '@mui/icons-material/Login';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import PhoneIcon from '@mui/icons-material/Phone';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { LOGO_URL } from '../../../branding';

import "./Navbar.css";

const SCHOOL = {
  name: 'American Public School',
  phoneDisplay: '093089 40377',
  phoneLink: 'tel:+919308940377',
};
const R = '4px'; // single small radius
const PRIMARY = '#4f46e5';
const PRIMARY_DARK = '#3730a3';
const PINK = '#ec4899';
const GREEN = '#10b981';
const ACCENTS = ['#4f46e5', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9'];

// Landing-page sections use "/#id" so the links work from every page
const NAV_ITEMS = [
  { label: 'About', to: '/#about' },
  { label: 'Academics', to: '/#academics' },
  { label: 'Admission', to: '/#admission' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'Contact', to: '/contact' },
];

function Navbar() {
  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const { authenticated, user } = useContext(AuthContext);
  const location = useLocation();
  const theme = useTheme();

  const handleOpenNavMenu = (event) => setAnchorElNav(event.currentTarget);
  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseNavMenu = () => setAnchorElNav(null);
  const handleCloseUserMenu = () => setAnchorElUser(null);

  const dashboardPath = `/${user?.role?.toLowerCase()}`;
  const onLoginPage = location.pathname === '/login';

  const isActive = (to) => {
    if (to.startsWith('/#')) return location.pathname === '/' && location.hash === to.slice(1);
    return location.pathname === to;
  };

  const linkSx = (active, color) => ({
    position: 'relative',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.8rem',
    color: active ? color : theme.palette.text.secondary,
    py: 0.5,
    transition: 'color .2s ease',
    '&:hover': { color },
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: -2,
      height: 2,
      bgcolor: color,
      transform: active ? 'scaleX(1)' : 'scaleX(0)',
      transformOrigin: 'left',
      transition: 'transform .25s ease',
    },
    '&:hover::after': { transform: 'scaleX(1)' },
  });

  const solidBtn = {
    borderRadius: R,
    fontWeight: 700,
    textTransform: 'none',
    px: 2.25,
    py: 0.7,
    fontSize: '0.8rem',
    background: `linear-gradient(135deg, ${PRIMARY} 0%, #8b5cf6 100%)`,
    color: '#fff',
    boxShadow: 'none',
    transition: 'all .2s ease',
    '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 6px 14px ${alpha(PRIMARY, 0.35)}` },
  };

  const callBtn = {
    borderRadius: R,
    fontWeight: 700,
    textTransform: 'none',
    px: 1.75,
    py: 0.65,
    fontSize: '0.78rem',
    color: GREEN,
    borderColor: alpha(GREEN, 0.5),
    bgcolor: alpha(GREEN, 0.06),
    '&:hover': { borderColor: GREEN, bgcolor: alpha(GREEN, 0.14) },
  };

  const menuPaper = { sx: { borderRadius: R, mt: 0.75, minWidth: 190, border: `1px solid ${theme.palette.divider}` } };
  const menuItemSx = { fontSize: '0.8rem', py: 0.9, '& .MuiSvgIcon-root': { fontSize: 18, mr: 1.25 } };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={{
        backgroundColor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.82 : 0.95),
        backdropFilter: 'blur(10px) saturate(1.2)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        borderTop: '3px solid transparent',
        borderImage: 'linear-gradient(90deg,#4f46e5,#ec4899,#f59e0b,#10b981,#0ea5e9) 1',
        color: theme.palette.text.primary,
        zIndex: 1100,
      }}
    >
      <Container maxWidth={false} sx={{ px: { xs: 1.5, sm: 3, md: 5 } }}>
        {/* minHeight 65 + 3px top border = 68px total (login page uses 68px) */}
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: { xs: 55, md: 65 }, gap: 1 }}>

          {/* LOGO + SCHOOL NAME */}
          <Box
            component={Link}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.1, textDecoration: 'none', minWidth: 0 }}
          >
            <Box
              component="img"
              src={LOGO_URL}
              alt={`${SCHOOL.name} logo`}
              sx={{ width: { xs: 30, md: 36 }, height: { xs: 30, md: 36 }, objectFit: 'contain', flexShrink: 0 }}
            />
            <Typography
              noWrap
              sx={{
                fontWeight: 800,
                letterSpacing: '-0.01em',
                fontSize: { xs: '0.84rem', md: '1rem' },
                background: `linear-gradient(90deg, ${PRIMARY}, ${PINK})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {SCHOOL.name}
            </Typography>
          </Box>

          {/* DESKTOP: links + actions */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3, alignItems: 'center' }}>
            {NAV_ITEMS.map((item, i) => (
              <Box key={item.label} component={Link} to={item.to} sx={linkSx(isActive(item.to), ACCENTS[i % ACCENTS.length])}>
                {item.label}
              </Box>
            ))}

            <Button component="a" href={SCHOOL.phoneLink} variant="outlined" startIcon={<PhoneIcon sx={{ fontSize: 15 }} />} sx={callBtn}>
              {SCHOOL.phoneDisplay}
            </Button>

            {!authenticated ? (
              <Button component={Link} to="/login" variant="contained" disableElevation sx={solidBtn}>
                Login
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center' }}>
                <Button component={Link} to={dashboardPath} variant="contained" disableElevation startIcon={<DashboardIcon sx={{ fontSize: 16 }} />} sx={solidBtn}>
                  Dashboard
                </Button>
                <Tooltip title="Account">
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0, border: `2px solid ${PRIMARY}`, transition: 'box-shadow .2s ease', '&:hover': { boxShadow: `0 0 0 3px ${alpha(PRIMARY, 0.2)}` } }}>
                    <Avatar alt={user?.name || 'User'} src={user?.avatar} sx={{ width: 32, height: 32, fontSize: '0.85rem', fontWeight: 700, bgcolor: PINK }}>
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorElUser}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  keepMounted
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                  slotProps={{ paper: menuPaper }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography sx={{ fontSize: '0.82rem', fontWeight: 700 }}>{user?.name || 'User'}</Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', textTransform: 'capitalize' }}>{user?.role?.toLowerCase()}</Typography>
                  </Box>
                  <Divider />
                  <MenuItem component={Link} to={dashboardPath} onClick={handleCloseUserMenu} sx={menuItemSx}>
                    <DashboardIcon sx={{ color: PRIMARY }} />
                    Dashboard
                  </MenuItem>
                  <MenuItem component={Link} to="/logout" onClick={handleCloseUserMenu} sx={{ ...menuItemSx, color: 'error.main' }}>
                    <LogoutIcon sx={{ color: 'error.main' }} />
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            )}
          </Box>

          {/* MOBILE: call + login + menu */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
            <IconButton
              component="a"
              href={SCHOOL.phoneLink}
              aria-label="Call school"
              size="small"
              sx={{ borderRadius: R, color: '#fff', bgcolor: GREEN, '&:hover': { bgcolor: '#059669' } }}
            >
              <PhoneIcon sx={{ fontSize: 17 }} />
            </IconButton>
            {!authenticated && (
              <Button
                component={Link}
                to="/login"
                variant="contained"
                size="small"
                disableElevation
                startIcon={<LoginIcon sx={{ fontSize: 14 }} />}
                sx={{ ...solidBtn, px: 1.25, py: 0.35, minHeight: 30, fontSize: '0.74rem' }}
              >
                Login
              </Button>
            )}
            <IconButton
              aria-label="open menu"
              edge="end"
              size="small"
              onClick={handleOpenNavMenu}
              sx={{ borderRadius: R, border: `1px solid ${theme.palette.divider}` }}
            >
              <MenuIcon fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              sx={{ display: { xs: 'block', md: 'none' } }}
              slotProps={{ paper: menuPaper }}
            >
              {NAV_ITEMS.map((item, i) => (
                <MenuItem
                  key={item.label}
                  onClick={handleCloseNavMenu}
                  component={Link}
                  to={item.to}
                  sx={{ ...menuItemSx, borderLeft: `3px solid ${ACCENTS[i % ACCENTS.length]}` }}
                >
                  {item.label}
                </MenuItem>
              ))}
              <Divider />
              <MenuItem component="a" href={SCHOOL.phoneLink} onClick={handleCloseNavMenu} sx={menuItemSx}>
                <PhoneIcon sx={{ color: GREEN }} /> {SCHOOL.phoneDisplay}
              </MenuItem>
              {!authenticated
                ? [
                    !onLoginPage ? (
                      <MenuItem key="login" onClick={handleCloseNavMenu} component={Link} to="/login" sx={menuItemSx}>
                        <LoginIcon sx={{ color: PRIMARY }} /> Login
                      </MenuItem>
                    ) : null,
                  ].filter(Boolean)
                : [
                    <MenuItem key="dashboard" onClick={handleCloseNavMenu} component={Link} to={dashboardPath} sx={menuItemSx}>
                      <DashboardIcon sx={{ color: PRIMARY }} /> Dashboard
                    </MenuItem>,
                    <MenuItem key="logout" onClick={handleCloseNavMenu} component={Link} to="/logout" sx={{ ...menuItemSx, color: 'error.main' }}>
                      <LogoutIcon sx={{ color: 'error.main' }} /> Logout
                    </MenuItem>,
                  ]}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;