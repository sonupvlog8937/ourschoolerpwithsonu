import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./utility components/app bar/Navbar";
import Footer from "./utility components/footer/Footer";
import { Box } from "@mui/material";
import { useTheme } from "@emotion/react";

export default function Client() {
  const theme = useTheme();
  const location = useLocation();
  const isLoginOrRegister =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/forgot-password";

  return (
    <>
      <Navbar />
      <Box
        component="main"
        sx={{
          minHeight: isLoginOrRegister ? "auto" : "calc(100vh - 68px)",
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Outlet />
      </Box>
      {!isLoginOrRegister && <Footer />}
    </>
  );
}