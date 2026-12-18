import { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  Alert,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import { useFormik } from "formik";
import axios from "axios";
import { descriptionSchema } from "../../../yupSchema/contactSchema";
import { baseUrl } from "../../../environment";

import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SendIcon from "@mui/icons-material/Send";
import SubjectIcon from "@mui/icons-material/Subject";
import DirectionsIcon from "@mui/icons-material/Directions";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

const SCHOOL = {
  name: "American Public School",
  nameHindi: "अमेरिकन पब्लिक स्कूल",
  address: "Paibigha Kodihara Road, Pai Bigha, Bihar 804424",
  plusCode: "3W39+86R",
  phoneDisplay: "093089 40377",
  phoneLink: "tel:+919308940377",
  opens: "Opens 7:15 AM",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=American+Public+School+Paibigha+Kodihara+Road+Pai+Bigha+Bihar+804424",
};

const R = "4px"; // single small radius

// ─── Design tokens: white + colourful accents ───
const C = {
  page: "#ffffff",
  border: "#e6e9f0",
  heading: "#0f172a",
  body: "#5b6472",
  navy: "#0f172a",
  pink: "#ec4899",
  purple: "#8b5cf6",
  blue: "#3b82f6",
  teal: "#14b8a6",
  amber: "#f59e0b",
  rose: "#f43f5e",
  green: "#10b981",
};

const DESCRIPTION_LIMIT = 500;

const CONTACT_DETAILS = [
  { icon: <PhoneIcon sx={{ fontSize: 18 }} />, label: "Phone", value: SCHOOL.phoneDisplay, href: SCHOOL.phoneLink },
  {
    icon: <LocationOnIcon sx={{ fontSize: 18 }} />,
    label: "Address",
    value: SCHOOL.address,
    sub: `Plus Code: ${SCHOOL.plusCode}`,
    href: SCHOOL.mapsLink,
  },
  { icon: <AccessTimeIcon sx={{ fontSize: 18 }} />, label: "Timing", value: SCHOOL.opens },
];

const SOCIALS = [
  { Icon: FacebookIcon, color: C.blue },
  { Icon: TwitterIcon, color: C.teal },
  { Icon: LinkedInIcon, color: C.purple },
];

const focusSx = (color) => ({
  "& .MuiInputBase-root": { fontSize: 13, borderRadius: R },
  "& .MuiInputLabel-root": { fontSize: 13 },
  "& .MuiFormHelperText-root": { fontSize: 11.5, mx: 0.25 },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.14)}` },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color, borderWidth: 1.5 },
  "& label.Mui-focused": { color },
});

export default function Contact() {
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, type: "success", message: "" });

  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  const initialValues = { email: "", subject: "", description: "" };

  const Formik = useFormik({
    initialValues,
    validationSchema: descriptionSchema,
    onSubmit: (values) => {
      setSubmitting(true);
      axios
        .post(`${baseUrl}/contact`, { ...values })
        .then((resp) => {
          setSnackbar({ open: true, type: "success", message: resp.data?.message || "Message sent — we'll get back to you soon." });
          Formik.resetForm();
        })
        .catch((e) => {
          setSnackbar({ open: true, type: "error", message: e.response?.data?.message || "Something went wrong. Please try again." });
        })
        .finally(() => setSubmitting(false));
    },
  });

  const descLength = Formik.values.description?.length || 0;

  return (
    <Box sx={{ width: "100%", bgcolor: C.page }}>
      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={closeSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={closeSnackbar} severity={snackbar.type} variant="filled" sx={{ width: "100%", borderRadius: R, fontSize: "0.82rem" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* ── Header ── */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${C.navy} 0%, #1e1b4b 100%)`,
          color: "#fff",
          textAlign: "center",
          py: { xs: 5, md: 7 },
          px: 2,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: R, transform: "rotate(25deg)", bgcolor: alpha(C.pink, 0.22) }} />
        <Box sx={{ position: "absolute", bottom: -60, left: -40, width: 180, height: 180, borderRadius: R, transform: "rotate(15deg)", bgcolor: alpha(C.blue, 0.2) }} />
        <Box sx={{ position: "absolute", top: 24, left: "42%", width: 90, height: 90, borderRadius: R, transform: "rotate(40deg)", bgcolor: alpha(C.amber, 0.16) }} />
        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#fde68a", mb: 0.75 }}>
            {SCHOOL.name}
          </Typography>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.6rem", md: "2.1rem" },
              mb: 1,
              background: `linear-gradient(90deg, ${C.pink}, ${C.amber}, ${C.teal})`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "inline-block",
            }}
          >
            Get in touch
          </Typography>
          <Typography sx={{ opacity: 0.85, fontSize: "0.85rem", maxWidth: 460, mx: "auto" }}>
            Have a question about admission or need help? Call us or send a message below.
          </Typography>
          <Button
            component="a"
            href={SCHOOL.phoneLink}
            variant="contained"
            disableElevation
            startIcon={<PhoneIcon sx={{ fontSize: 16 }} />}
            sx={{ mt: 2, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: "0.82rem", bgcolor: C.green, "&:hover": { bgcolor: "#059669" } }}
          >
            Call {SCHOOL.phoneDisplay}
          </Button>
        </Box>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ maxWidth: 1000, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 4, md: 6 } }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: { xs: 3, md: 4 } }}>
          {/* Left: contact info */}
          <Box sx={{ width: { xs: "100%", md: 330 }, flexShrink: 0 }}>
            <Box
              sx={{
                borderRadius: R,
                p: { xs: 2.5, md: 3.25 },
                background: `linear-gradient(160deg, ${C.purple} 0%, ${C.pink} 55%, ${C.rose} 100%)`,
                color: "#fff",
                height: "100%",
              }}
            >
              <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", mb: 0.25 }}>Contact information</Typography>
              <Typography sx={{ opacity: 0.92, fontSize: "0.78rem", mb: 2.5 }}>
                {SCHOOL.name} · {SCHOOL.nameHindi}
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {CONTACT_DETAILS.map((item) => (
                  <Box
                    key={item.label}
                    component={item.href ? "a" : "div"}
                    href={item.href}
                    {...(item.href && item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, color: "#fff", textDecoration: "none" }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: R,
                        bgcolor: "rgba(255,255,255,0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: "0.68rem", opacity: 0.85, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        {item.label}
                      </Typography>
                      <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, lineHeight: 1.45 }}>{item.value}</Typography>
                      {item.sub && (
                        <Typography sx={{ fontSize: "0.7rem", opacity: 0.85, fontFamily: "monospace" }}>{item.sub}</Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>

              <Button
                component="a"
                href={SCHOOL.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                fullWidth
                disableElevation
                variant="contained"
                startIcon={<DirectionsIcon sx={{ fontSize: 16 }} />}
                sx={{ mt: 3, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: "0.8rem", bgcolor: "#fff", color: C.purple, "&:hover": { bgcolor: "#faf5ff" } }}
              >
                Get Directions
              </Button>

              <Box sx={{ display: "flex", gap: 1, mt: 2.5 }}>
                {SOCIALS.map(({ Icon, color }, i) => (
                  <Box
                    key={i}
                    component="a"
                    href="#"
                    aria-label="social link"
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: R,
                      bgcolor: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color,
                      textDecoration: "none",
                      transition: "transform 0.15s",
                      "&:hover": { transform: "translateY(-2px)" },
                    }}
                  >
                    <Icon sx={{ fontSize: 16 }} />
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

          {/* Right: form */}
          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: { xs: 2.25, sm: 3.25 },
              borderRadius: R,
              border: `1px solid ${C.border}`,
              borderTop: "4px solid transparent",
              borderImage: "linear-gradient(90deg,#8b5cf6,#ec4899,#f59e0b,#14b8a6) 1",
              bgcolor: "#fff",
              boxShadow: `0 10px 30px ${alpha("#6366f1", 0.08)}`,
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: C.heading, mb: 0.25 }}>Send us a message</Typography>
            <Typography sx={{ color: C.body, fontSize: "0.8rem", mb: 2.5 }}>
              Fill in the details below and we'll get back to you shortly.
            </Typography>

            <Box component="form" noValidate autoComplete="off" onSubmit={Formik.handleSubmit}>
              <TextField
                fullWidth
                size="small"
                sx={{ mb: 2, ...focusSx(C.blue) }}
                id="email"
                label="Email"
                variant="outlined"
                name="email"
                value={Formik.values.email}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.email && Boolean(Formik.errors.email)}
                helperText={Formik.touched.email && Formik.errors.email}
                InputProps={{
                  startAdornment: <MailOutlineIcon sx={{ fontSize: 18, color: C.blue, mr: 1 }} />,
                }}
              />

              <TextField
                fullWidth
                size="small"
                sx={{ mb: 2, ...focusSx(C.teal) }}
                id="subject"
                label="Subject"
                variant="outlined"
                name="subject"
                value={Formik.values.subject}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.subject && Boolean(Formik.errors.subject)}
                helperText={Formik.touched.subject && Formik.errors.subject}
                InputProps={{
                  startAdornment: <SubjectIcon sx={{ fontSize: 18, color: C.teal, mr: 1 }} />,
                }}
              />

              <TextField
                fullWidth
                size="small"
                sx={focusSx(C.pink)}
                id="description"
                label="Description"
                variant="outlined"
                name="description"
                value={Formik.values.description}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.description && Boolean(Formik.errors.description)}
                helperText={
                  (Formik.touched.description && Formik.errors.description) ||
                  `${descLength}/${DESCRIPTION_LIMIT} characters`
                }
                multiline
                rows={4}
                inputProps={{ maxLength: DESCRIPTION_LIMIT }}
              />

              <Box sx={{ mt: 2.5 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={submitting}
                  fullWidth
                  endIcon={!submitting && <SendIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    py: 1.1,
                    borderRadius: R,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    background: `linear-gradient(90deg, ${C.purple}, ${C.pink} 60%, ${C.amber})`,
                    boxShadow: `0 8px 18px ${alpha(C.pink, 0.3)}`,
                    transition: "all .2s ease",
                    "&:hover": {
                      background: `linear-gradient(90deg, ${C.purple}, ${C.rose} 60%, ${C.amber})`,
                      boxShadow: `0 10px 22px ${alpha(C.pink, 0.42)}`,
                      transform: "translateY(-1px)",
                    },
                    "&.Mui-disabled": { background: alpha(C.purple, 0.4), color: "#fff" },
                  }}
                >
                  {submitting ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : "Send Message"}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}