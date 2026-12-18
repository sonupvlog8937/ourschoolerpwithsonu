import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Button, Card, CardContent, Checkbox, FormControl,
  FormControlLabel, Grid, InputAdornment, InputLabel,
  MenuItem, Select, Snackbar, Stack, TextField, Typography,
} from "@mui/material";
import { Print, Search } from "@mui/icons-material";
import { useReactToPrint } from "react-to-print";
import {
  fetchIdCardSettings, saveIdCardSettings, fetchIdCardStudents,
  fetchIdCardData, clearIdCardMessages, selectIdCardState,
} from "../../../state/activityStudentIdCardSlice";
import { ActivityPage, useActivitySnackbar } from "./activityUi";

const FIELD_OPTIONS = [
  { key: "idNo", label: "ID No" },
  { key: "admissionNo", label: "Admission No" },
  { key: "dob", label: "Date of Birth" },
  { key: "gender", label: "Gender" },
  { key: "bloodGroup", label: "Blood Group" },
  { key: "houseName", label: "House Name" },
  { key: "fatherName", label: "Father's Name" },
  { key: "motherName", label: "Mother's Name" },
  { key: "contactNo", label: "Contact No" },
  { key: "address", label: "Address" },
  { key: "logo", label: "School Logo" },
  { key: "rteLabel", label: "RTE Label" },
];

const BACKGROUNDS = ["default", "blue", "green", "maroon"];

const DEFAULT_SETTINGS = {
  fields: {},
  sizes: { photoWidth: 120, photoHeight: 140, detailFontSize: 12, nameSize: 16 },
  fontColor: "#111827",
  background: "default",
};

export default function StudentIdCard() {
  const dispatch = useDispatch();
  const { settings, students, cardData, loading, submitLoading, error, successMsg } =
    useSelector(selectIdCardState);

  const printRef = useRef(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [localSettings, setLocalSettings] = useState(DEFAULT_SETTINGS);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearIdCardMessages())
  );

  useEffect(() => {
    dispatch(fetchIdCardSettings());
    dispatch(fetchIdCardStudents({}));
  }, [dispatch]);

  useEffect(() => {
    if (settings) {
      setLocalSettings({
        fields: settings.fields || {},
        sizes: { ...DEFAULT_SETTINGS.sizes, ...(settings.sizes || {}) },
        fontColor: settings.fontColor || DEFAULT_SETTINGS.fontColor,
        background: settings.background || "default",
      });
    }
  }, [settings]);

  const loadStudents = useCallback((q) => {
    dispatch(fetchIdCardStudents({ search: q || "", status: "Admitted" }));
  }, [dispatch]);

  useEffect(() => {
    const t = setTimeout(() => loadStudents(search), 400);
    return () => clearTimeout(t);
  }, [search, loadStudents]);

  const selectStudent = (id) => {
    setSelectedId(id);
    if (id) dispatch(fetchIdCardData(id));
  };

  const toggleField = (key) =>
    setLocalSettings((s) => ({
      ...s,
      fields: { ...s.fields, [key]: !s.fields[key] },
    }));

  const setSize = (key, value) =>
    setLocalSettings((s) => ({ ...s, sizes: { ...s.sizes, [key]: value } }));

  const handleSaveSettings = async () => {
    await dispatch(saveIdCardSettings(localSettings));
  };

  const handlePrint = useReactToPrint({ contentRef: printRef });

  const student = cardData?.student || cardData || {};
  const school = cardData?.school || {};
  const f = localSettings.fields || {};
  const sizes = localSettings.sizes || DEFAULT_SETTINGS.sizes;

  const bgSx = {
    default: { background: "#fff", color: "#111" },
    blue: { background: "linear-gradient(135deg,#1e3a8a,#3b82f6)", color: "#fff" },
    green: { background: "linear-gradient(135deg,#14532d,#22c55e)", color: "#fff" },
    maroon: { background: "linear-gradient(135deg,#7f1d1d,#dc2626)", color: "#fff" },
  }[localSettings.background] || {};

  return (
    <ActivityPage
      title="Student ID Card"
      subtitle="Configure ID card layout and print student cards"
      maxWidth={1600}
    >
      <Grid container spacing={3}>
        {/* Left: settings */}
        <Grid item xs={12} md={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                Card Settings
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                Fields to show on card
              </Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap>
                {FIELD_OPTIONS.map((opt) => (
                  <FormControlLabel
                    key={opt.key}
                    control={
                      <Checkbox
                        size="small"
                        checked={!!f[opt.key]}
                        onChange={() => toggleField(opt.key)}
                      />
                    }
                    label={<Typography variant="body2">{opt.label}</Typography>}
                  />
                ))}
              </Stack>

              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, mb: 1, display: "block" }}>
                Sizes
              </Typography>
              <Stack direction="row" spacing={1}>
                <TextField
                  size="small" type="number" label="Photo W"
                  value={sizes.photoWidth}
                  onChange={(e) => setSize("photoWidth", e.target.value)}
                />
                <TextField
                  size="small" type="number" label="Photo H"
                  value={sizes.photoHeight}
                  onChange={(e) => setSize("photoHeight", e.target.value)}
                />
                <TextField
                  size="small" type="number" label="Font Size"
                  value={sizes.detailFontSize}
                  onChange={(e) => setSize("detailFontSize", e.target.value)}
                />
                <TextField
                  size="small" type="number" label="Name Size"
                  value={sizes.nameSize ?? 16}
                  onChange={(e) => setSize("nameSize", e.target.value)}
                />
              </Stack>

              <TextField
                fullWidth size="small" type="color" label="Font Color"
                value={localSettings.fontColor || "#111827"}
                onChange={(e) => setLocalSettings((s) => ({ ...s, fontColor: e.target.value }))}
                sx={{ mt: 2 }}
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <FormControl fullWidth size="small" sx={{ mt: 2 }}>
                <InputLabel>Background</InputLabel>
                <Select
                  label="Background" value={localSettings.background}
                  onChange={(e) => setLocalSettings((s) => ({ ...s, background: e.target.value }))}
                >
                  {BACKGROUNDS.map((b) => (
                    <MenuItem key={b} value={b} sx={{ textTransform: "capitalize" }}>{b}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                fullWidth variant="contained" color="error" sx={{ mt: 2 }}
                onClick={handleSaveSettings} disabled={submitLoading}
              >
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: student selector + card preview */}
        <Grid item xs={12} md={8}>
          <Card variant="outlined" sx={{ mb: 2 }}>
            <CardContent>
              <TextField
                fullWidth size="small" label="Search Admitted Students"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>
                  ),
                }}
              />
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }} useFlexGap>
                {students.slice(0, 12).map((s) => {
                  const id = s._id || s.id;
                  const name = s.name || s.studentName || `${s.firstName || ""} ${s.lastName || ""}`.trim();
                  return (
                    <Button
                      key={id} size="small"
                      variant={selectedId === id ? "contained" : "outlined"}
                      color={selectedId === id ? "error" : "inherit"}
                      onClick={() => selectStudent(id)}
                    >
                      {name}
                    </Button>
                  );
                })}
                {students.length === 0 && !loading && (
                  <Typography variant="body2" color="text.secondary">
                    No admitted students found.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Printable card */}
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Box
              ref={printRef}
              sx={{
                width: 340,
                borderRadius: 1,
                overflow: "hidden",
                border: "2px solid #333",
                ...bgSx,
                color: localSettings.fontColor || "#111",
                p: 2,
              }}
            >
              {/* Header */}
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                {f.logo && (school.logo || student.schoolLogo) && (
                  <Box
                    component="img"
                    src={school.logo || student.schoolLogo}
                    alt="logo"
                    sx={{ width: 44, height: 44, objectFit: "contain" }}
                  />
                )}
                <Box>
                  <Typography variant="subtitle1" fontWeight={800}>
                    {school.name || student.schoolName || "School Name"}
                  </Typography>
                  <Typography variant="caption">Student Identity Card</Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={2}>
                {/* Photo */}
                <Box
                  sx={{
                    width: sizes.photoWidth || 110,
                    height: sizes.photoHeight || 130,
                    border: "1px solid rgba(128,128,128,0.4)",
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
                    bgcolor: "rgba(255,255,255,0.7)",
                  }}
                >
                  {(student.photo || student.photoUrl) ? (
                    <Box component="img" src={student.photo || student.photoUrl}
                      alt="student" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <Typography variant="caption" color="text.secondary">Photo</Typography>
                  )}
                </Box>

                {/* Details */}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={800}
                    sx={{ fontSize: sizes.nameSize ?? 16 }}>
                    {student.name || student.studentName || "Student Name"}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                    Class: {student.className || student.class || "—"} {student.section ? `/ ${student.section}` : ""}
                  </Typography>
                  {student.rollNo && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Roll No: {student.rollNo}
                    </Typography>
                  )}
                  {f.idNo && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      ID No: {student.idNo || student._id || "—"}
                    </Typography>
                  )}
                  {f.admissionNo && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Admission No: {student.admissionNo || "—"}
                    </Typography>
                  )}
                  {f.dob && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      DOB: {student.dob ? new Date(student.dob).toLocaleDateString("en-IN") : "—"}
                    </Typography>
                  )}
                  {f.bloodGroup && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Blood Group: {student.bloodGroup || "—"}
                    </Typography>
                  )}
                  {f.houseName && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      House: {student.houseName || student.house || "—"}
                    </Typography>
                  )}
                  {f.gender && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Gender: {student.gender || "—"}
                    </Typography>
                  )}
                  {f.fatherName && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Father: {student.fatherName || student.father?.name || "—"}
                    </Typography>
                  )}
                  {f.motherName && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Mother: {student.motherName || student.mother?.name || "—"}
                    </Typography>
                  )}
                  {f.contactNo && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Contact: {student.contactNo || student.mobile || student.phone || "—"}
                    </Typography>
                  )}
                  {f.address && (
                    <Typography variant="body2" sx={{ fontSize: sizes.detailFontSize }}>
                      Address: {student.address || "—"}
                    </Typography>
                  )}
                </Box>
              </Stack>

              {f.rteLabel && (
                <Typography
                  variant="caption"
                  sx={{
                    display: "block", textAlign: "center", mt: 1.5,
                    fontWeight: 700, letterSpacing: 1,
                  }}
                >
                  RTE ADMISSION
                </Typography>
              )}
            </Box>
          </Box>

          <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
            <Button
              variant="contained" color="error" startIcon={<Print />}
              onClick={handlePrint} disabled={!selectedId}
            >
              Print ID Card
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
