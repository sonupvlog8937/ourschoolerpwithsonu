import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Alert, Box, Button, Card, CircularProgress, Fade,
  Grid, TextField, Typography,
} from "@mui/material";
import { APP_NAME, LOGO_URL } from "../../branding";

const EMPTY_FORM = {
  studentName: "", dob: "", residentialArea: "", fatherName: "",
  fatherContact: "", fatherEmail: "", motherName: "",
  currentSchool: "", currentClass: "", notes: "",
};

const SECTIONS = [
  {
    title: "Student details", color: "#4f46e5", tint: "#f5f5ff",
    fields: [
      { key: "studentName", label: "Student Name", required: true },
      { key: "dob", label: "Date of Birth", type: "date" },
      { key: "currentClass", label: "Current Class", required: true },
      { key: "currentSchool", label: "Current School" },
    ],
  },
  {
    title: "Parent details", color: "#0f766e", tint: "#f0fdfa",
    fields: [
      { key: "fatherName", label: "Father Name", required: true },
      { key: "fatherContact", label: "Father Contact", required: true, type: "tel", autoComplete: "tel" },
      { key: "fatherEmail", label: "Father Email", type: "email", autoComplete: "email" },
      { key: "motherName", label: "Mother Name" },
    ],
  },
  {
    title: "Other information", color: "#c2410c", tint: "#fff7ed",
    fields: [
      { key: "residentialArea", label: "Residential Area", full: true },
      { key: "notes", label: "Notes", full: true, multiline: true },
    ],
  },
];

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
        if (!cancelled) setLoadError(err.response?.data?.message || "Could not load school details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [school]);

  const schoolName = info?.schoolName || info?.name || "School";

  const handleChange = (key) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.studentName.trim()) { setError("Please enter the student name."); return; }
    if (!form.fatherName.trim()) { setError("Please enter the father's name."); return; }
    if (!form.fatherContact.trim()) { setError("Please enter the father contact number."); return; }
    if (!form.currentClass.trim()) { setError("Please enter the current class."); return; }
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

  const reset = () => { setForm(EMPTY_FORM); setMessage(""); setDone(false); };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#eef2ff", py: 3, px: 1.5 }}>
      <Fade in timeout={450}>
        <Card sx={{ maxWidth: 640, mx: "auto", borderRadius: "6px", boxShadow: "0 8px 28px rgba(49,46,129,.14)" }}>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 1.5, p: 2, color: "#fff",
            background: "linear-gradient(110deg,#4f46e5,#7c3aed 55%,#db2777)",
          }}>
            <Box component="img" src={LOGO_URL} alt={APP_NAME}
              sx={{ width: 42, height: 42, borderRadius: "4px", objectFit: "cover", bgcolor: "#fff" }} />
            <Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800 }}>Admission Enquiry</Typography>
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
                  ✓ Enquiry Submitted
                </Typography>
                <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 2 }}>{message}</Typography>
                <Button variant="outlined" size="small" onClick={reset} sx={{ borderRadius: "4px" }}>
                  New enquiry
                </Button>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleSubmit}>
                <Typography sx={{ fontSize: 12.5, color: "text.secondary", mb: 1.5 }}>
                  Fields marked * are required. Our team will contact you.
                </Typography>

                {SECTIONS.map((s) => (
                  <Box key={s.title} sx={sectionSx(s.color, s.tint)}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: s.color, mb: 1.25 }}>
                      {s.title}
                    </Typography>
                    <Grid container spacing={1.5}>
                      {s.fields.map((f) => (
                        <Grid item xs={12} sm={f.full ? 12 : 6} key={f.key}>
                          <TextField
                            fullWidth size="small" label={f.label} required={f.required}
                            type={f.type || "text"} autoComplete={f.autoComplete}
                            multiline={f.multiline} minRows={f.multiline ? 3 : undefined}
                            slotProps={f.type === "date" ? { inputLabel: { shrink: true } } : undefined}
                            value={form[f.key]} onChange={handleChange(f.key)}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                ))}

                {error && <Alert severity="error" sx={{ mb: 1.5, fontSize: 13 }}>{error}</Alert>}

                <Button type="submit" fullWidth variant="contained" disabled={submitting}
                  sx={{
                    py: 1.1, borderRadius: "4px", fontSize: 14, fontWeight: 700, textTransform: "none",
                    background: "linear-gradient(110deg,#4f46e5,#db2777)", transition: "filter .2s",
                    "&:hover": { filter: "brightness(1.1)" },
                  }}>
                  {submitting ? <CircularProgress size={22} color="inherit" /> : "Submit Enquiry"}
                </Button>
              </Box>
            )}
          </Box>
        </Card>
      </Fade>
    </Box>
  );
}