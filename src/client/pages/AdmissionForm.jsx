import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  Grid, TextField, Typography,
} from "@mui/material";
import { APP_NAME, LOGO_URL } from "../../branding";

const EMPTY_FORM = {
  studentName: "",
  dob: "",
  residentialArea: "",
  fatherName: "",
  fatherContact: "",
  fatherEmail: "",
  motherName: "",
  currentSchool: "",
  currentClass: "",
  notes: "",
};

export default function AdmissionForm() {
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
        const res = await axios.get("/api/school-activity/public/admission-form/info", {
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

  const schoolName = info?.schoolName || info?.name || "School";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.studentName.trim()) { setError("Please enter the student name."); return; }
    if (!form.fatherContact.trim()) { setError("Please enter the father contact number."); return; }
    setSubmitting(true);
    try {
      const res = await axios.post(
        "/api/school-activity/public/admission-form",
        { ...form, school },
        { params: { school } }
      );
      setMessage(res.data?.message || "Your admission enquiry has been submitted successfully.");
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6fb", py: 4, px: 2 }}>
      <Box sx={{ maxWidth: 640, mx: "auto" }}>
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
                  Enquiry Submitted
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {message}
                </Typography>
              </Box>
            ) : (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                  Admission Enquiry Form
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {schoolName} — fill in the details below and our team will contact you.
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth required label="Student Name" size="small"
                        value={form.studentName}
                        onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Date of Birth" type="date" size="small"
                        slotProps={{ inputLabel: { shrink: true } }}
                        value={form.dob}
                        onChange={(e) => setForm({ ...form, dob: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Residential Area" size="small"
                        value={form.residentialArea}
                        onChange={(e) => setForm({ ...form, residentialArea: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Father Name" size="small"
                        value={form.fatherName}
                        onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth required label="Father Contact" size="small"
                        value={form.fatherContact}
                        onChange={(e) => setForm({ ...form, fatherContact: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Father Email" type="email" size="small"
                        value={form.fatherEmail}
                        onChange={(e) => setForm({ ...form, fatherEmail: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Mother Name" size="small"
                        value={form.motherName}
                        onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Current School" size="small"
                        value={form.currentSchool}
                        onChange={(e) => setForm({ ...form, currentSchool: e.target.value })} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Current Class" size="small"
                        value={form.currentClass}
                        onChange={(e) => setForm({ ...form, currentClass: e.target.value })} />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth label="Notes" multiline minRows={3} size="small"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </Grid>
                  </Grid>
                  <Button
                    type="submit" fullWidth variant="contained" size="large"
                    disabled={submitting} sx={{ mt: 3 }}
                  >
                    {submitting ? <CircularProgress size={22} /> : "Submit Enquiry"}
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
