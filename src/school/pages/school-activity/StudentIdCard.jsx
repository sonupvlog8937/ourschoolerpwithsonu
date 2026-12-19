import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import PrintIcon from "@mui/icons-material/Print";
import VisibilityIcon from "@mui/icons-material/Visibility";
import UploadIcon from "@mui/icons-material/Upload";
import AddIcon from "@mui/icons-material/Add";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import NoPhotographyIcon from "@mui/icons-material/NoPhotography";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchIdCardSettings,
  saveIdCardSettings,
  fetchIdCardStudents,
  clearIdCardMessages,
  selectIdCardState,
} from "../../../state/activityStudentIdCardSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const BACKGROUNDS = [
  { id: "none", label: "No BG", headerBg: "#1d4ed8", accent: "#1d4ed8", cardBg: "#ffffff", textColor: "#0f172a" },
  { id: "navy-gold", label: "Navy Gold", headerBg: "#0f172a", accent: "#eab308", cardBg: "linear-gradient(155deg, #0f172a 0%, #1e293b 45%, #ffffff 45%, #ffffff 100%)", textColor: "#0f172a" },
  { id: "sunset-orange", label: "Sunset", headerBg: "#ea580c", accent: "#f97316", cardBg: "linear-gradient(160deg, #fff7ed 0%, #ffffff 55%, #ffedd5 100%)", textColor: "#0f172a" },
  { id: "emerald-wave", label: "Emerald", headerBg: "#059669", accent: "#10b981", cardBg: "linear-gradient(160deg, #ecfdf5 0%, #ffffff 55%, #d1fae5 100%)", textColor: "#0f172a" },
  { id: "sunny-yellow", label: "Sunny", headerBg: "#ca8a04", accent: "#facc15", cardBg: "linear-gradient(160deg, #fefce8 0%, #ffffff 60%, #fef08a 100%)", textColor: "#0f172a" },
  { id: "crimson-slate", label: "Crimson", headerBg: "#b91c1c", accent: "#ef4444", cardBg: "linear-gradient(160deg, #ffffff 0%, #f1f5f9 65%, #dc2626 100%)", textColor: "#0f172a" },
  { id: "sky-blue", label: "Sky Blue", headerBg: "#0284c7", accent: "#38bdf8", cardBg: "linear-gradient(160deg, #e0f2fe 0%, #ffffff 60%, #bae6fd 100%)", textColor: "#0f172a" },
  { id: "amber-curve", label: "Amber", headerBg: "#d97706", accent: "#f59e0b", cardBg: "linear-gradient(160deg, #fffbeb 0%, #ffffff 60%, #fde68a 100%)", textColor: "#0f172a" },
];

const FIELD_CHECKBOXES = [
  { key: "idNo", label: "ID No." },
  { key: "name", label: "Name" },
  { key: "studentInfo", label: "Student's Info (Class/Sec/Roll)" },
  { key: "admissionNo", label: "Admission No" },
  { key: "fatherName", label: "Father's Name" },
  { key: "motherName", label: "Mother's Name" },
  { key: "contactNo", label: "Contact No" },
  { key: "address", label: "Address" },
  { key: "dob", label: "Date of Birth" },
  { key: "gender", label: "Gender" },
  { key: "bloodGroup", label: "Blood Group" },
  { key: "houseName", label: "House Name" },
  { key: "logo", label: "School Logo" },
  { key: "affiliationNo", label: "Affiliation No. & Reg. No." },
  { key: "rteLabel", label: "RTE / Staff Kid Label" },
];

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

function StudentIdCard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { students = [], meta = {}, settings, loading, error, successMsg } =
    useSelector(selectIdCardState);

  const school = meta?.school || {};
  const classes = Array.isArray(meta?.classes) ? meta.classes : [];
  const sections = Array.isArray(meta?.sections) ? meta.sections : [];
  const genders = Array.isArray(meta?.genders) ? meta.genders : [];
  const studentTypes = Array.isArray(meta?.studentTypes) ? meta.studentTypes : [];

  // Search Filters
  const [filters, setFilters] = useState({
    username: "",
    classId: "",
    section: "",
    studentType: "",
    gender: "",
    rollNo: "",
    admissionNo: "",
    idNo: "",
    search: "",
  });

  // Quick category pill
  const [quickPill, setQuickPill] = useState("all"); // "all" | "transport" | "self" | "rte" | "staff"

  // Settings
  const [selectedBg, setSelectedBg] = useState("none");
  const [customBgUrl, setCustomBgUrl] = useState("");
  const [customizeFont, setCustomizeFont] = useState(false);
  const [fontColor, setFontColor] = useState("#0f172a");
  const [fields, setFields] = useState({
    idNo: true,
    name: true,
    studentInfo: true,
    admissionNo: true,
    fatherName: true,
    motherName: true,
    contactNo: true,
    address: false,
    dob: false,
    gender: false,
    bloodGroup: false,
    houseName: false,
    logo: true,
    affiliationNo: true,
    rteLabel: false,
  });
  const [sizes, setSizes] = useState({
    photoSize: 100,
    nameSize: 100,
    detailSize: 100,
    idSize: 100,
  });

  const [previewStudent, setPreviewStudent] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [printQueueIds, setPrintQueueIds] = useState([]);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const loadStudents = useCallback(
    (f = filters) => {
      dispatch(fetchIdCardStudents(f));
    },
    [dispatch, filters]
  );

  useEffect(() => {
    dispatch(fetchIdCardSettings());
    dispatch(fetchIdCardStudents({}));
  }, [dispatch]);

  useEffect(() => {
    if (settings) {
      if (settings.fields) setFields((prev) => ({ ...prev, ...settings.fields }));
      if (settings.background) setSelectedBg(settings.background);
      if (settings.fontColor) setFontColor(settings.fontColor);
    }
  }, [settings]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearIdCardMessages());
    }
  }, [successMsg, dispatch]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearIdCardMessages());
    }
  }, [error, dispatch]);

  const visibleStudents = useMemo(() => {
    if (quickPill === "transport") return students.filter((s) => s.transportMode === "School Transport");
    if (quickPill === "self") return students.filter((s) => s.transportMode === "Self");
    if (quickPill === "rte") return students.filter((s) => s.category === "RTE");
    if (quickPill === "staff") return students.filter((s) => s.category === "Staff Kid");
    return students;
  }, [students, quickPill]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setSelectedIds([]);
    setQuickPill("all");
    loadStudents(filters);
  };

  const handleCustomBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomBgUrl(String(reader.result || ""));
      setSelectedBg("custom");
    };
    reader.readAsDataURL(file);
  };

  const toggleField = (key) => {
    const next = { ...fields, [key]: !fields[key] };
    setFields(next);
    dispatch(saveIdCardSettings({ fields: next, background: selectedBg, fontColor }));
  };

  const targetStudents = useMemo(() => {
    const ids = selectedIds.length ? selectedIds : printQueueIds;
    return students.filter((s) => ids.includes(s.id));
  }, [students, selectedIds, printQueueIds]);

  const buildCardHtml = (stu, variant = "themed", bgOverride = null) => {
    const bgObj = bgOverride || BACKGROUNDS.find((b) => b.id === selectedBg) || BACKGROUNDS[0];
    const isClassic = variant === "classic";
    const isParent = variant === "parent";
    const isTransport = variant === "transport";
    const schoolTitle = school.name || "SCHOOL";
    const schoolAddr = school.address || "";
    const schoolPhone = school.phone || "";
    const session = school.session || "";
    const photoWidth = Math.round((68 * sizes.photoSize) / 100);
    const photoHeight = Math.round((78 * sizes.photoSize) / 100);
    const namePx = Math.round((13 * sizes.nameSize) / 100);
    const detailPx = Math.round((10 * sizes.detailSize) / 100);
    const idPx = Math.round((10 * sizes.idSize) / 100);

    const cardBgStyle = isClassic
      ? "#ffffff"
      : selectedBg === "custom" && customBgUrl
      ? `url('${customBgUrl}') center/cover no-repeat`
      : bgObj.cardBg;

    const rows = [];
    if (fields.name) rows.push(["Name", stu.name]);
    if (fields.studentInfo) rows.push(["Student's Info", `${stu.className || "-"} | ${stu.section || "-"} | ${stu.rollNo || "-"}`]);
    if (fields.admissionNo) rows.push(["Admission No", stu.admissionNo || "-"]);
    if (fields.fatherName || isParent) rows.push(["Father's Name", stu.fatherName || "-"]);
    if (fields.motherName || isParent) rows.push(["Mother's Name", stu.motherName || "-"]);
    if (fields.dob) rows.push(["Date of Birth", fmtDate(stu.dob)]);
    if (fields.gender) rows.push(["Gender", stu.gender || "-"]);
    if (fields.bloodGroup) rows.push(["Blood Group", stu.bloodGroup || "-"]);
    if (fields.houseName) rows.push(["House Name", stu.houseName || "-"]);
    if (fields.contactNo) rows.push(["Contact No", stu.contact || "-"]);
    if (fields.address) rows.push(["Address", stu.address || "-"]);
    if (isTransport) rows.push(["Transport", stu.transportMode || "Self"]);
    if (fields.rteLabel && stu.category) rows.push(["Category", stu.category]);

    return `
      <div class="card" style="background: ${cardBgStyle}; color: ${fontColor};">
        <div class="${isClassic ? "classic-hdr" : "themed-hdr"}" style="${isClassic ? "" : `background:${bgObj.headerBg};color:#fff;`}">
          <div class="s-name">${schoolTitle}</div>
          ${schoolAddr ? `<div class="s-addr">${schoolAddr}</div>` : ""}
          ${schoolPhone ? `<div class="s-ph">Ph: ${schoolPhone}</div>` : ""}
          ${isParent ? `<div class="badge">PARENT ID CARD</div>` : isTransport ? `<div class="badge">TRANSPORT PASS</div>` : ""}
        </div>
        <div class="photo-row">
          ${fields.logo && school.logo ? `<img src="${school.logo}" class="logo" alt="Logo" />` : ""}
          <div class="photo-box" style="width:${photoWidth}px;height:${photoHeight}px;">
            ${stu.photo ? `<img src="${stu.photo}" style="width:100%;height:100%;object-fit:cover;" />` : `<div class="no-photo">PHOTO</div>`}
          </div>
        </div>
        ${fields.idNo ? `<div class="id-line" style="font-size:${idPx}px;">ID No. : ${stu.idNo || stu.admissionNo || "-"}</div>` : ""}
        <div class="details" style="font-size:${detailPx}px;">
          ${rows
            .map(
              ([lbl, val], i) =>
                `<div class="d-row"><span class="d-lbl">${lbl}</span><span class="d-col">:</span><span class="d-val" style="${
                  i === 0 ? `font-size:${namePx}px;font-weight:800;` : ""
                }">${val}</span></div>`
            )
            .join("")}
        </div>
        <div class="card-ftr" style="${isClassic ? "" : `background:${bgObj.headerBg};color:#fff;`}">
          <span>Session: ${session}</span>
          <span>Principal Signature</span>
        </div>
      </div>
    `;
  };

  const openPrintWindow = (cardsHtml, title = "Student ID Cards") => {
    const win = window.open("", "_blank", "width=1050,height=850");
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 12px; background: #f8fafc; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
            .card { border: 1.5px solid #cbd5e1; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; min-height: 310px; page-break-inside: avoid; }
            .classic-hdr { text-align: center; padding: 8px 6px 4px; border-bottom: 1px solid #e2e8f0; }
            .themed-hdr { text-align: center; padding: 8px 6px; }
            .s-name { font-size: 12px; font-weight: 800; letter-spacing: 0.3px; }
            .s-addr { font-size: 8.5px; margin-top: 2px; opacity: 0.9; }
            .s-ph { font-size: 8.5px; margin-top: 1px; }
            .badge { display: inline-block; margin-top: 3px; padding: 1px 6px; border-radius: 999px; background: rgba(255,255,255,0.25); font-size: 8px; font-weight: 700; }
            .photo-row { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 8px 6px 4px; position: relative; }
            .logo { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #cbd5e1; }
            .photo-box { border: 1.5px solid #16a34a; border-radius: 4px; overflow: hidden; background: #f1f5f9; display: flex; align-items: center; justify-content: center; }
            .no-photo { font-size: 9px; color: #94a3b8; font-weight: 700; }
            .id-line { text-align: center; font-weight: 800; margin-bottom: 4px; }
            .details { padding: 4px 10px 8px; flex: 1; }
            .d-row { display: grid; grid-template-columns: 78px 8px 1fr; margin-bottom: 2px; line-height: 1.25; }
            .d-lbl { font-weight: 700; }
            .d-val { font-weight: 600; word-break: break-word; }
            .card-ftr { display: flex; justify-content: space-between; padding: 6px 10px; font-size: 9px; font-weight: 700; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="grid">${cardsHtml}</div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handlePrint = (variant) => {
    if (!targetStudents.length) {
      setToast({ open: true, severity: "warning", text: "Select students from the table below first" });
      return;
    }
    const html = targetStudents.map((s) => buildCardHtml(s, variant)).join("");
    openPrintWindow(html, `ID Cards (${variant})`);
  };

  const handleTestAllBackgrounds = () => {
    const sample = targetStudents[0] || visibleStudents[0];
    if (!sample) {
      setToast({ open: true, severity: "warning", text: "No students available to preview backgrounds" });
      return;
    }
    const html = BACKGROUNDS.map((bg) => buildCardHtml(sample, "themed", bg)).join("");
    openPrintWindow(html, "Test All Backgrounds");
  };

  const allSelected = visibleStudents.length > 0 && selectedIds.length === visibleStudents.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < visibleStudents.length;

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, minHeight: "100%", background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fff7ed 100%)" }}>
      <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: "4px", border: "1px solid #e2e8f0", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)", background: "#ffffff" }}>
        {/* Header */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            mb: 2,
            background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontSize: { xs: "1rem", md: "1.1rem" },
          }}
        >
          GET STUDENT ID CARD
        </Typography>

        {/* Search Filters */}
        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" },
            gap: 1.5,
            mb: 2.25,
          }}
        >
          <TextField size="small" placeholder="Username" value={filters.username} onChange={(e) => setFilters({ ...filters, username: e.target.value })} />
          <FormControl size="small">
            <Select displayEmpty value={filters.classId} onChange={(e) => setFilters({ ...filters, classId: e.target.value })}>
              <MenuItem value="">Class</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.class_text}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small">
            <Select displayEmpty value={filters.section} onChange={(e) => setFilters({ ...filters, section: e.target.value })}>
              <MenuItem value="">Section</MenuItem>
              {sections.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small">
            <Select displayEmpty value={filters.studentType} onChange={(e) => setFilters({ ...filters, studentType: e.target.value })}>
              <MenuItem value="">Student Type</MenuItem>
              {studentTypes.map((st) => <MenuItem key={st} value={st}>{st}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small">
            <Select displayEmpty value={filters.gender} onChange={(e) => setFilters({ ...filters, gender: e.target.value })}>
              <MenuItem value="">Gender</MenuItem>
              {genders.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField size="small" placeholder="Roll No." value={filters.rollNo} onChange={(e) => setFilters({ ...filters, rollNo: e.target.value })} />
          <TextField size="small" placeholder="Admission No." value={filters.admissionNo} onChange={(e) => setFilters({ ...filters, admissionNo: e.target.value })} />
          <TextField size="small" placeholder="ID No." value={filters.idNo} onChange={(e) => setFilters({ ...filters, idNo: e.target.value })} />
          <TextField size="small" placeholder="Search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <Button type="submit" variant="contained" startIcon={<SearchIcon />} disabled={loading} sx={{ fontWeight: 700, textTransform: "none", borderRadius: "3px", background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
            Search
          </Button>
        </Box>

        {/* ID Card Settings Accordion */}
        <Accordion defaultExpanded sx={{ mb: 2.5, borderRadius: "4px !important", border: "1px solid #e2e8f0", boxShadow: "none", overflow: "hidden" }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: "#ffffff" }} />} sx={{ background: "linear-gradient(90deg, #f97316, #ea580c)", color: "#ffffff", minHeight: 44 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              ID Card Settings
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 2.5 }}>
            {/* Background Design */}
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", mb: 1 }}>
              Background Design:
            </Typography>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
              {BACKGROUNDS.map((bg) => {
                const active = selectedBg === bg.id;
                return (
                  <Box
                    key={bg.id}
                    onClick={() => setSelectedBg(bg.id)}
                    sx={{
                      width: 62,
                      height: 82,
                      borderRadius: "3px",
                      border: active ? "2.5px solid #2563eb" : "1px solid #cbd5e1",
                      background: bg.cardBg,
                      cursor: "pointer",
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      boxShadow: active ? "0 0 0 2px rgba(37,99,235,0.2)" : "none",
                    }}
                  >
                    {bg.id === "none" && <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b" }}>No BG</Typography>}
                    {bg.id !== "none" && <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, bgcolor: bg.headerBg }} />}
                    {active && <CheckCircleIcon sx={{ position: "absolute", top: 3, right: 3, fontSize: 16, color: "#2563eb", bgcolor: "#ffffff", borderRadius: "50%" }} />}
                  </Box>
                );
              })}
              <Button component="label" variant="outlined" sx={{ width: 62, height: 82, borderRadius: "3px", flexDirection: "column", textTransform: "none", fontSize: "0.7rem", borderColor: "#cbd5e1", color: "#2563eb" }}>
                <UploadIcon fontSize="small" />
                Upload
                <input type="file" accept="image/*" hidden onChange={handleCustomBgUpload} />
              </Button>
            </Stack>
            <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1.5 }}>
              Select a background design for ID cards. Text and photo will be overlaid on the selected background.
            </Typography>

            <FormControlLabel
              control={<Checkbox size="small" checked={customizeFont} onChange={(e) => setCustomizeFont(e.target.checked)} />}
              label={<Typography variant="body2" fontWeight={700}>Customize Font Color &amp; Size</Typography>}
              sx={{ mb: 1 }}
            />
            {customizeFont && (
              <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography variant="caption" fontWeight={700}>Text Color:</Typography>
                <input type="color" value={fontColor} onChange={(e) => setFontColor(e.target.value)} />
              </Box>
            )}

            {/* Fields to Show */}
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", mt: 1, mb: 0.75 }}>
              Fields to Show:
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 0.5, mb: 2 }}>
              {FIELD_CHECKBOXES.map((f) => (
                <FormControlLabel
                  key={f.key}
                  control={
                    <Checkbox
                      size="small"
                      checked={Boolean(fields[f.key])}
                      onChange={() => toggleField(f.key)}
                      sx={{ color: "#ea580c", "&.Mui-checked": { color: "#ea580c" } }}
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>{f.label}</Typography>}
                />
              ))}
            </Box>

            {/* Size Controls */}
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", mb: 0.75 }}>
              Size Controls:
            </Typography>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {[
                { key: "photoSize", label: "Photo Size" },
                { key: "nameSize", label: "Name Size" },
                { key: "detailSize", label: "Detail Text Size" },
                { key: "idSize", label: "ID No. Size" },
              ].map((sc) => (
                <Box key={sc.key}>
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 0.25 }}>{sc.label}</Typography>
                  <TextField
                    type="number"
                    size="small"
                    value={sizes[sc.key]}
                    onChange={(e) => setSizes({ ...sizes, [sc.key]: Number(e.target.value) || 100 })}
                    InputProps={{ endAdornment: <Typography variant="caption">%</Typography> }}
                    sx={{ width: 105 }}
                  />
                </Box>
              ))}
            </Stack>

            {/* Preview */}
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="body2" fontWeight={700}>Preview:</Typography>
              <Button
                size="small"
                variant="contained"
                startIcon={<VisibilityIcon />}
                onClick={() => setPreviewStudent(visibleStudents[0] || null)}
                sx={{ borderRadius: "3px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}
              >
                Generate Preview
              </Button>
              {previewStudent && (
                <Button size="small" variant="outlined" onClick={() => setPreviewStudent(null)} sx={{ borderRadius: "3px", textTransform: "none" }}>
                  ✕ Clear
                </Button>
              )}
            </Stack>

            {previewStudent && (
              <Box sx={{ mt: 2 }}>
                <Paper
                  elevation={2}
                  sx={{
                    width: 220,
                    borderRadius: "4px",
                    overflow: "hidden",
                    border: "1px solid #cbd5e1",
                    background:
                      selectedBg === "custom" && customBgUrl
                        ? `url('${customBgUrl}') center/cover no-repeat`
                        : (BACKGROUNDS.find((b) => b.id === selectedBg) || BACKGROUNDS[0]).cardBg,
                    color: fontColor,
                  }}
                >
                  <Box sx={{ p: 1, textAlign: "center", bgcolor: (BACKGROUNDS.find((b) => b.id === selectedBg) || BACKGROUNDS[0]).headerBg, color: "#fff" }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, display: "block" }}>{school.name || "SCHOOL"}</Typography>
                    <Typography variant="caption" sx={{ fontSize: "0.62rem" }}>{school.address}</Typography>
                  </Box>
                  <Box sx={{ p: 1.5, textAlign: "center" }}>
                    <Box sx={{ width: 64, height: 74, mx: "auto", mb: 1, border: "1.5px solid #16a34a", borderRadius: "2px", overflow: "hidden", bgcolor: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {previewStudent.photo ? <img src={previewStudent.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Typography variant="caption">PHOTO</Typography>}
                    </Box>
                    <Typography
                      variant="subtitle2"
                      onClick={() => previewStudent.id && navigate(`/school/students/admission/view/${previewStudent.id}`)}
                      sx={{
                        fontWeight: 800,
                        cursor: previewStudent.id ? "pointer" : "default",
                        "&:hover": previewStudent.id ? { textDecoration: "underline", color: "#1d4ed8" } : {},
                      }}
                    >
                      {previewStudent.name}
                    </Typography>
                    <Typography variant="caption" sx={{ display: "block" }}>Class: {previewStudent.className} | Sec: {previewStudent.section} | Roll: {previewStudent.rollNo}</Typography>
                    <Typography variant="caption" sx={{ display: "block" }}>Adm No: {previewStudent.admissionNo}</Typography>
                    <Typography variant="caption" sx={{ display: "block" }}>Father: {previewStudent.fatherName}</Typography>
                    <Typography variant="caption" sx={{ display: "block" }}>Mobile: {previewStudent.contact}</Typography>
                  </Box>
                </Paper>
              </Box>
            )}
          </AccordionDetails>
        </Accordion>

        {/* Quick Category Pills */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          {[
            { key: "all", label: `All Students (${students.length})` },
            { key: "transport", label: "Transport" },
            { key: "self", label: "Self" },
            { key: "rte", label: "RTE" },
            { key: "staff", label: "Staff Kids" },
          ].map((pill) => {
            const active = quickPill === pill.key;
            return (
              <Chip
                key={pill.key}
                label={pill.label}
                clickable
                onClick={() => setQuickPill(pill.key)}
                sx={{
                  fontWeight: 700,
                  bgcolor: active ? "#ea580c" : "#f8fafc",
                  color: active ? "#ffffff" : "#475569",
                  border: `1px solid ${active ? "#ea580c" : "#cbd5e1"}`,
                }}
              />
            );
          })}
        </Stack>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mb: 2 }}>
          {selectedIds.length > 0 && (
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setPrintQueueIds((prev) => Array.from(new Set([...prev, ...selectedIds])))}
              sx={{ textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #84cc16, #65a30d)", color: "#fff", "&:hover": { background: "linear-gradient(135deg, #65a30d, #4d7c0f)" } }}
            >
              Add to Print Queue ({selectedIds.length})
            </Button>
          )}
          <Button size="small" variant="contained" startIcon={<PrintIcon />} onClick={() => handlePrint("themed")} sx={{ textTransform: "none", fontWeight: 700, background: "#ea580c" }}>
            Print ID Card
          </Button>
          <Button size="small" variant="outlined" startIcon={<PrintIcon />} onClick={() => handlePrint("classic")} sx={{ textTransform: "none", fontWeight: 700 }}>
            Print Classic
          </Button>
          <Button size="small" variant="contained" onClick={() => handlePrint("parent")} sx={{ textTransform: "none", fontWeight: 700, background: "#f59e0b" }}>
            Parent&apos;s Card
          </Button>
          <Button size="small" variant="contained" onClick={() => handlePrint("transport")} sx={{ textTransform: "none", fontWeight: 700, background: "#06b6d4" }}>
            Transport Card
          </Button>
          <Button size="small" variant="contained" onClick={handleTestAllBackgrounds} sx={{ textTransform: "none", fontWeight: 700, background: "#7c3aed" }}>
            Test All Backgrounds
          </Button>
          <Typography variant="caption" sx={{ color: selectedIds.length ? "#16a34a" : "#64748b", fontWeight: 700 }}>
            {selectedIds.length ? `${selectedIds.length} selected from table` : "Select students from table below"}
          </Typography>
        </Stack>

        {/* Student Table */}
        <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 960 }}>
            <TableHead>
              <TableRow sx={{ background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)", "& th": { color: "#ffffff", fontWeight: 700, fontSize: "0.8rem", py: 1.35, borderBottom: "none", whiteSpace: "nowrap" } }}>
                <TableCell padding="checkbox">
                  <Checkbox size="small" checked={allSelected} indeterminate={someSelected} onChange={(e) => setSelectedIds(e.target.checked ? visibleStudents.map((s) => s.id) : [])} sx={{ color: "#ffffff" }} />
                </TableCell>
                <TableCell>S.no</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Section</TableCell>
                <TableCell>Roll No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Admission No.</TableCell>
                <TableCell>Id No.</TableCell>
                <TableCell>Mode of Transport</TableCell>
                <TableCell>Category</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                    <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                    <Typography variant="body2" fontWeight={600} color="#94a3b8">
                      {loading ? "Loading students..." : "No Data"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visibleStudents.map((row, idx) => {
                  const checked = selectedIds.includes(row.id);
                  return (
                    <TableRow key={row.id || idx} hover selected={checked} sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                      <TableCell padding="checkbox">
                        <Checkbox size="small" checked={checked} onChange={() => setSelectedIds((prev) => (prev.includes(row.id) ? prev.filter((id) => id !== row.id) : [...prev, row.id]))} />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.username || "-"}</TableCell>
                      <TableCell>{row.className || "-"}</TableCell>
                      <TableCell>{row.section || "-"}</TableCell>
                      <TableCell>{row.rollNo || "-"}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          {row.photo ? <PhotoCameraIcon sx={{ fontSize: 15, color: "#16a34a" }} /> : <NoPhotographyIcon sx={{ fontSize: 15, color: "#ef4444" }} />}
                          <Typography
                            variant="body2"
                            onClick={() => row.id && navigate(`/school/students/admission/view/${row.id}`)}
                            sx={{
                              fontWeight: 700,
                              color: "#ea580c",
                              cursor: row.id ? "pointer" : "default",
                              "&:hover": row.id ? { textDecoration: "underline", color: "#1d4ed8" } : {},
                            }}
                          >
                            {row.name}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{row.admissionNo || "-"}</TableCell>
                      <TableCell>{row.idNo || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: row.transportMode === "School Transport" ? "#0891b2" : "#64748b" }}>
                        {row.transportMode}
                      </TableCell>
                      <TableCell>
                        {row.category ? <Chip label={row.category} size="small" sx={{ fontWeight: 700, bgcolor: "#ede9fe", color: "#6d28d9" }} /> : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function StudentIdCardPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <StudentIdCard {...props} />
    </ThemeProvider>
  );
}
