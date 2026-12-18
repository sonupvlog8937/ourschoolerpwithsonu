import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import { useFormik } from "formik";
import { loginSchema } from "../../../yupSchema/loginSchema";
import axios from "axios";
import { baseUrl } from "../../../environment";
import CustomizedSnackbars from "../../../basic utility components/CustomizedSnackbars";
import { useContext, useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link as RouterLink } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { storeUserSession } from "../../../utils/authUtils";
import { LOGO_URL } from "../../../branding";

import SecurityIcon from "@mui/icons-material/Security";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import DevicesIcon from "@mui/icons-material/Devices";

const SCHOOL_BRAND = {
  name: "American Public School",
  nameHindi: "अमेरिकन पब्लिक स्कूल",
  address: "Paibigha Kodihara Road, Pai Bigha, Bihar 804424",
  plusCode: "3W39+86R",
  phoneDisplay: "093089 40377",
  phoneLink: "tel:+919308940377",
  opens: "Opens 7:15 AM",
};

const R = "4px"; // single small radius used everywhere

// ─── Design tokens: white base, colourful multi-accent theme ───
const C = {
  page: "#ffffff",
  border: "#e6e9f0",
  heading: "#0f172a",
  body: "#5b6472",
  muted: "#94a3b8",
};

const GRADIENT = "linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)";

const HIGHLIGHTS = [
  { icon: <VerifiedUserIcon sx={{ fontSize: 16 }} />, text: "Secure sign-in", color: "#4ade80" },
  { icon: <FlashOnIcon sx={{ fontSize: 16 }} />, text: "Role-based instant access", color: "#fbbf24" },
  { icon: <DevicesIcon sx={{ fontSize: 16 }} />, text: "Works on mobile & desktop", color: "#60a5fa" },
];

const REMEMBER_KEY = "login_remember_email";

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 13, borderRadius: R, bgcolor: "#fff", transition: "box-shadow .2s ease" },
  "& .MuiInputLabel-root": { fontSize: 13 },
  "& .MuiFormHelperText-root": { fontSize: 11.5, mx: 0.25 },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#a5b4fc" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${alpha("#8b5cf6", 0.14)}` },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#8b5cf6", borderWidth: 1.5 },
};

const InfoRow = ({ icon, color, label, children, href }) => (
  <Box
    component={href ? "a" : "div"}
    href={href}
    sx={{ display: "flex", alignItems: "flex-start", gap: 1.1, color: "#fff", textDecoration: "none" }}
  >
    <Box sx={{ mt: 0.2, color, flexShrink: 0, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography sx={{ fontSize: "0.64rem", textTransform: "uppercase", letterSpacing: 0.6, opacity: 0.8, fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: "0.8rem", fontWeight: 500, lineHeight: 1.45 }}>{children}</Typography>
    </Box>
  </Box>
);

export default function Login() {
  const { login } = useContext(AuthContext);

  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const session = searchParams.get("session");
    if (session === "expired" || session === "forbidden") {
      setMessage(
        session === "expired"
          ? "Your session expired. Please sign in again."
          : "You do not have access to that resource."
      );
      setType("error");
      const next = new URLSearchParams(searchParams);
      next.delete("session");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Restore remembered email on mount
  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      Formik.setFieldValue("email", saved);
      setRememberMe(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetMessage = () => setMessage("");

  const initialValues = { email: "", password: "" };

  const Formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setSubmitting(true);
      try {
        const resp = await axios.post(`${baseUrl}/rbac/login`, {
          identifier: values.email,
          password: values.password,
        });
        setMessage(resp.data.message || "Login successful");
        setType("success");
        const token = resp.headers?.get?.("Authorization") || resp.headers?.authorization || resp.data.token;
        if (resp.data.success) {
          storeUserSession(token, resp.data.user);
          if (rememberMe) {
            localStorage.setItem(REMEMBER_KEY, values.email);
          } else {
            localStorage.removeItem(REMEMBER_KEY);
          }
          navigate(resp.data.nav || "/school");
          login(resp.data.user);
        }
        Formik.resetForm();
      } catch (e) {
        setMessage(e.response?.data?.message || "Sign-in failed. Please try again.");
        setType("error");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box sx={{ minHeight: "calc(100vh - 68px)", bgcolor: C.page, display: "flex" }}>
      {message && <CustomizedSnackbars reset={resetMessage} type={type} message={message} />}

      {/* ── Left brand panel (desktop) ── */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          width: "42%",
          minHeight: "calc(100vh - 68px)",
          p: 5,
          background: "linear-gradient(160deg, #6366f1 0%, #8b5cf6 45%, #ec4899 100%)",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", top: -50, right: -50, width: 200, height: 200, borderRadius: R, transform: "rotate(25deg)", bgcolor: "rgba(255,255,255,0.1)" }} />
        <Box sx={{ position: "absolute", bottom: -70, left: -40, width: 240, height: 240, borderRadius: R, transform: "rotate(15deg)", bgcolor: "rgba(255,255,255,0.08)" }} />
        <Box sx={{ position: "absolute", top: "42%", left: "62%", width: 120, height: 120, borderRadius: R, transform: "rotate(40deg)", bgcolor: "rgba(255,255,255,0.06)" }} />

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 4 }}>
            <Box sx={{ width: 42, height: 42, borderRadius: R, bgcolor: "#fff", display: "grid", placeItems: "center", boxShadow: "0 4px 14px rgba(0,0,0,0.18)" }}>
              <Box component="img" src={LOGO_URL} alt={`${SCHOOL_BRAND.name} logo`} sx={{ width: 32, height: 32, objectFit: "contain" }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", lineHeight: 1.2 }}>{SCHOOL_BRAND.name}</Typography>
              <Typography sx={{ fontSize: "0.72rem", opacity: 0.85 }}>{SCHOOL_BRAND.nameHindi}</Typography>
            </Box>
          </Box>

          <Typography sx={{ fontWeight: 800, lineHeight: 1.25, mb: 0.75, fontSize: "1.5rem" }}>
            Sign in to your school portal
          </Typography>
          <Typography sx={{ fontSize: "0.82rem", opacity: 0.88, mb: 3, maxWidth: 360, lineHeight: 1.6 }}>
            Attendance, fees, results and announcements — everything in one place.
          </Typography>

          <Box
            sx={{
              p: 2,
              borderRadius: R,
              bgcolor: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.25)",
              borderLeft: "4px solid #fde68a",
              backdropFilter: "blur(6px)",
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
              maxWidth: 380,
            }}
          >
            <InfoRow icon={<PhoneIcon sx={{ fontSize: 17 }} />} color="#a7f3d0" label="Phone" href={SCHOOL_BRAND.phoneLink}>
              {SCHOOL_BRAND.phoneDisplay}
            </InfoRow>
            <InfoRow icon={<LocationOnIcon sx={{ fontSize: 17 }} />} color="#fde68a" label="Location">
              {SCHOOL_BRAND.address}
              <Box component="span" sx={{ display: "block", fontFamily: "monospace", fontSize: "0.7rem", opacity: 0.85 }}>
                Plus Code: {SCHOOL_BRAND.plusCode}
              </Box>
            </InfoRow>
            <InfoRow icon={<AccessTimeIcon sx={{ fontSize: 17 }} />} color="#bae6fd" label="Timing">
              {SCHOOL_BRAND.opens}
            </InfoRow>
          </Box>
        </Box>

        <Box sx={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 1.25, mt: 4 }}>
          {HIGHLIGHTS.map((item) => (
            <Box key={item.text} sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
              <Box sx={{ width: 26, height: 26, borderRadius: R, bgcolor: alpha(item.color, 0.25), color: item.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {item.icon}
              </Box>
              <Typography sx={{ fontSize: "0.78rem", opacity: 0.95 }}>{item.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── Right form panel ── */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2, md: 5 },
          background: { xs: "linear-gradient(180deg,#eef2ff 0%,#fff 40%)", md: "linear-gradient(135deg,#ffffff 0%,#faf5ff 100%)" },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 410 }}>
          {/* Mobile brand header */}
          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.25, mb: 2.25 }}>
            <Box component="img" src={LOGO_URL} alt={`${SCHOOL_BRAND.name} logo`} sx={{ width: 36, height: 36, objectFit: "contain" }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 800, color: C.heading, fontSize: "0.92rem", lineHeight: 1.2 }}>{SCHOOL_BRAND.name}</Typography>
              <Typography sx={{ fontSize: "0.68rem", color: C.muted }}>{SCHOOL_BRAND.address}</Typography>
            </Box>
          </Box>

          <Typography sx={{ fontWeight: 800, color: C.heading, mb: 0.25, fontSize: "1.25rem" }}>Welcome back</Typography>
          <Typography sx={{ color: C.body, mb: 2.25, fontSize: "0.8rem" }}>
            Sign in to continue to your dashboard
          </Typography>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3 },
              borderRadius: R,
              border: `1px solid ${C.border}`,
              borderTop: "4px solid transparent",
              borderImage: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b) 1",
              bgcolor: "#fff",
              boxShadow: `0 10px 30px ${alpha("#6366f1", 0.1)}`,
            }}
          >
            <Box component="form" noValidate autoComplete="off" onSubmit={Formik.handleSubmit}>
              <TextField
                fullWidth
                size="small"
                sx={{ ...fieldSx, mb: 1.75 }}
                id="email"
                label="Username"
                placeholder="Enter username or email"
                variant="outlined"
                name="email"
                autoFocus
                value={Formik.values.email}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.email && Boolean(Formik.errors.email)}
                helperText={Formik.touched.email && Formik.errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon sx={{ fontSize: 18, color: "#6366f1" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                size="small"
                sx={fieldSx}
                id="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                name="password"
                value={Formik.values.password}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.password && Boolean(Formik.errors.password)}
                helperText={Formik.touched.password && Formik.errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ fontSize: 18, color: "#8b5cf6" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword((p) => !p)}
                        edge="end"
                        size="small"
                        sx={{ borderRadius: R }}
                      >
                        {showPassword ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5, mb: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{ color: C.muted, "&.Mui-checked": { color: "#8b5cf6" } }}
                    />
                  }
                  label={<Typography sx={{ fontSize: "0.78rem", color: C.body }}>Remember me</Typography>}
                />
                <Typography
                  component={RouterLink}
                  to="/forgot-password"
                  sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#ec4899", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                >
                  Forgot password?
                </Typography>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disableElevation
                disabled={submitting}
                sx={{
                  py: 1.05,
                  borderRadius: R,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  background: GRADIENT,
                  boxShadow: `0 8px 18px ${alpha("#8b5cf6", 0.32)}`,
                  transition: "all .2s ease",
                  "&:hover": { boxShadow: `0 10px 22px ${alpha("#8b5cf6", 0.45)}`, transform: "translateY(-1px)", opacity: 0.96 },
                  "&.Mui-disabled": { background: alpha("#8b5cf6", 0.4), color: "#fff" },
                }}
              >
                {submitting ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : "Login"}
              </Button>
            </Box>
          </Paper>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, my: 2.25 }}>
            <Divider sx={{ flex: 1, borderColor: C.border }} />
            <Chip
              icon={<SecurityIcon sx={{ fontSize: 13 }} />}
              label="Secure login"
              size="small"
              sx={{ bgcolor: "#ecfdf5", color: "#059669", fontWeight: 600, fontSize: "0.66rem", height: 22, borderRadius: R, "& .MuiChip-icon": { color: "#059669" } }}
            />
            <Divider sx={{ flex: 1, borderColor: C.border }} />
          </Box>

          <Typography sx={{ textAlign: "center", fontSize: "0.76rem", color: C.muted }}>
            Need help signing in? Call{" "}
            <Box component="a" href={SCHOOL_BRAND.phoneLink} sx={{ color: "#059669", fontWeight: 700, textDecoration: "none" }}>
              {SCHOOL_BRAND.phoneDisplay}
            </Box>{" "}
            or{" "}
            <RouterLink to="/contact" style={{ color: "#6366f1", fontWeight: 600, textDecoration: "none" }}>
              contact support
            </RouterLink>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}