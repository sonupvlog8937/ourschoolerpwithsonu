import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Alert, Box, Button, Card, CircularProgress, Fade,
  Grid, MenuItem, TextField, Typography,
} from "@mui/material";
import { APP_NAME, LOGO_URL } from "../../branding";

const VISITOR_TYPES = [
  ["Parent", "#4f46e5"], ["Staff", "#0f766e"], ["Student", "#0369a1"],
  ["Vendor", "#c2410c"], ["Guest", "#be185d"], ["Other", "#475569"],
];

const EMPTY_FORM = {
  name: "", phone: "", visitorType: "Guest", numberOfPersons: 1,
  purpose: "", meetingWith: "", vehicleNumber: "", note: "",
};

const purposeLabel = (p) =>
  typeof p === "string" ? p : p?.purpose || p?.name || p?.label || "";

const sectionSx = (color, tint) => ({
  p: 1.75, mb: 1.5, bgcolor: tint, borderRadius: "4px", borderLeft: `3px solid ${color}`,
  "& .MuiOutlinedInput-root": {
    bgcolor: "#fff", borderRadius: "3px", fontSize: 13, transition: "box-shadow .2s",
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${color}26` },
    "&.Mui-focused fieldset": { borderColor: color },
  },
  "& .MuiInputLabel-root": { fontSize: 13 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const headingSx = (color) => ({ fontSize: 13.5, fontWeight: 700, color, mb: 1.25 });

export default function VisitorCheckIn() {
  const [searchParams] = useSearchParams();
  const school = searchParams.get("school") || "";

  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get("/api/school-activity/public/visitor-checkin/info", {
          params: { school },
        });
        if (!cancelled) setInfo(res.data?.data ?? res.data);
      } catch (err) {
        if (!cancelled) setLoadError(err.response?.data?.message || "Could not load school details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [school]);

  const purposes = info?.purposes || info?.visitorPurposes || [];
  const schoolName = info?.schoolName || info?.name || "School";

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const field = (key, label, props = {}, sm = 6) => (
    <Grid item xs={12} sm={sm}>
      <TextField fullWidth size="small" label={label} value={form[key]}
        onChange={(e) => setField(key, e.target.value)} {...props} />
    </Grid>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) { setError("Please enter your name."); return; }
    setSubmitting(true);
    try {
      const res = await axios.post(
        "/api/school-activity/public/visitor-checkin",
        { ...form, school },
        { params: { school } }
      );
      setMessage(res.data?.message || "Checked in successfully. Please meet the receptionist.");
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Check-in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => { setForm(EMPTY_FORM); setMessage(""); setDone(false); };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#ecfeff", py: 3, px: 1.5 }}>
      <Fade in timeout={450}>
        <Card sx={{ maxWidth: 580, mx: "auto", borderRadius: "6px", boxShadow: "0 8px 28px rgba(15,118,110,.14)" }}>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 1.5, p: 2, color: "#fff",
            background: "linear-gradient(110deg,#0f766e,#0369a1 55%,#4f46e5)",
          }}>
            <Box component="img" src={LOGO_URL} alt={APP_NAME}
              sx={{ width: 42, height: 42, borderRadius: "4px", objectFit: "cover", bgcolor: "#fff" }} />
            <Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800 }}>Visitor Check-In</Typography>
              <Typography sx={{ fontSize: 12, opacity: 0.9 }}>
                {loading || loadError ? APP_NAME : `${APP_NAME} | ${schoolName}`}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
            {loading ? (
              <Box sx={{ py: 6, textAlign: "center" }}><CircularProgress size={30} /></Box>
            ) : loadError ? (
              <Alert severity="error">{loadError}</Alert>
            ) : done ? (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography sx={{ fontSize: 17, fontWeight: 700, color: "success.main", mb: 1 }}>
                  ✓ Checked In
                </Typography>
                <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 2 }}>{message}</Typography>
                <Button variant="outlined" size="small" onClick={reset} sx={{ borderRadius: "4px" }}>
                  Next visitor
                </Button>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleSubmit}>
                <Box sx={sectionSx("#4f46e5", "#f5f5ff")}>
                  <Typography sx={headingSx("#4f46e5")}>Your details</Typography>
                  <Grid container spacing={1.5}>
                    {field("name", "Name", { required: true, autoComplete: "name" })}
                    {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
                  </Grid>

                  <Typography sx={{ fontSize: 12.5, color: "text.secondary", mt: 1.5, mb: 0.75 }}>
                    I am a
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {VISITOR_TYPES.map(([type, color]) => {
                      const active = form.visitorType === type;
                      return (
                        <Button key={type} type="button" size="small" aria-pressed={active}
                          onClick={() => setField("visitorType", type)}
                          sx={{
                            minWidth: 72, borderRadius: "3px", fontSize: 12, textTransform: "none",
                            border: `1px solid ${color}`, color: active ? "#fff" : color,
                            bgcolor: active ? color : "#fff",
                            "&:hover": { bgcolor: active ? color : `${color}14` },
                          }}>
                          {type}
                        </Button>
                      );
                    })}
                  </Box>
                </Box>

                <Box sx={sectionSx("#0f766e", "#f0fdfa")}>
                  <Typography sx={headingSx("#0f766e")}>Visit details</Typography>
                  <Grid container spacing={1.5}>
                    {purposes.length > 0
                      ? field("purpose", "Purpose", {
                          select: true,
                          children: [
                            <MenuItem key="none" value="">Select</MenuItem>,
                            ...purposes.map((p, i) => (
                              <MenuItem key={i} value={purposeLabel(p)}>{purposeLabel(p)}</MenuItem>
                            )),
                          ],
                        })
                      : field("purpose", "Purpose")}
                    {field("meetingWith", "Meeting With")}
                    {field("numberOfPersons", "No. of Persons", {
                      type: "number", slotProps: { htmlInput: { min: 1 } },
                    })}
                    {field("vehicleNumber", "Vehicle Number")}
                    {field("note", "Note", { multiline: true, minRows: 2 }, 12)}
                  </Grid>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 1.5, fontSize: 13 }}>{error}</Alert>}

                <Button type="submit" fullWidth variant="contained" disabled={submitting}
                  sx={{
                    py: 1.1, borderRadius: "4px", fontSize: 14, fontWeight: 700, textTransform: "none",
                    background: "linear-gradient(110deg,#0f766e,#4f46e5)", transition: "filter .2s",
                    "&:hover": { filter: "brightness(1.1)" },
                  }}>
                  {submitting ? <CircularProgress size={22} color="inherit" /> : "Check In"}
                </Button>
              </Box>
            )}
          </Box>
        </Card>
      </Fade>
    </Box>
  );
}