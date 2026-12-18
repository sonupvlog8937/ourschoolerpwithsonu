import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  FormControl, Grid, InputLabel, MenuItem, Select, TextField,
  Typography,
} from "@mui/material";
import { APP_NAME, LOGO_URL } from "../../branding";

const VISITOR_TYPES = ["Parent", "Staff", "Student", "Vendor", "Guest", "Other"];

const purposeLabel = (p) =>
  typeof p === "string" ? p : p?.purpose || p?.name || p?.label || "";

export default function VisitorCheckIn() {
  const [searchParams] = useSearchParams();
  const school = searchParams.get("school") || "";

  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({
    name: "", phone: "", visitorType: "Guest", numberOfPersons: 1,
    purpose: "", meetingWith: "", vehicleNumber: "", note: "",
  });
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
        if (!cancelled) {
          setLoadError(err.response?.data?.message || "Could not load school details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [school]);

  const purposes = info?.purposes || info?.visitorPurposes || [];
  const schoolName = info?.schoolName || info?.name || "School";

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

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6fb", py: 4, px: 2 }}>
      <Box sx={{ maxWidth: 560, mx: "auto" }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box component="img" src={LOGO_URL} alt={APP_NAME}
            sx={{ width: 52, height: 52, borderRadius: 2, objectFit: "cover", mb: 1 }} />
          <Typography variant="h5" fontWeight={800} color="primary">
            {APP_NAME}
          </Typography>
        </Box>

        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            {loading ? (
              <Box sx={{ py: 6, textAlign: "center" }}>
                <CircularProgress />
              </Box>
            ) : loadError ? (
              <Alert severity="error">{loadError}</Alert>
            ) : done ? (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography variant="h6" color="success.main" fontWeight={700} sx={{ mb: 1 }}>
                  Checked In
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {message}
                </Typography>
              </Box>
            ) : (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                  Visitor Check-In
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {schoolName} — please fill in your details
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth required label="Name" size="small"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Phone" size="small"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Visitor Type</InputLabel>
                        <Select label="Visitor Type" value={form.visitorType}
                          onChange={(e) => setForm({ ...form, visitorType: e.target.value })}>
                          {VISITOR_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="No. of Persons" type="number" size="small"
                        value={form.numberOfPersons}
                        onChange={(e) => setForm({ ...form, numberOfPersons: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      {purposes.length > 0 ? (
                        <FormControl fullWidth size="small">
                          <InputLabel>Purpose</InputLabel>
                          <Select label="Purpose" value={form.purpose}
                            onChange={(e) => setForm({ ...form, purpose: e.target.value })}>
                            <MenuItem value="">Select</MenuItem>
                            {purposes.map((p, i) => (
                              <MenuItem key={i} value={purposeLabel(p)}>{purposeLabel(p)}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      ) : (
                        <TextField fullWidth label="Purpose" size="small"
                          value={form.purpose}
                          onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Meeting With" size="small"
                        value={form.meetingWith}
                        onChange={(e) => setForm({ ...form, meetingWith: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Vehicle Number" size="small"
                        value={form.vehicleNumber}
                        onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth label="Note" multiline minRows={2} size="small"
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })} />
                    </Grid>
                  </Grid>
                  <Button
                    type="submit" fullWidth variant="contained" size="large"
                    disabled={submitting} sx={{ mt: 3 }}
                  >
                    {submitting ? <CircularProgress size={22} /> : "Check In"}
                  </Button>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
