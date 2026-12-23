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
const theme = (id, label, a, b, c, tint1, tint2) => ({
  id,
  label,
  accent: a,
  headerBg: `linear-gradient(125deg, ${a} 0%, ${b} 55%, ${c} 100%)`,
  cardBg: `radial-gradient(circle at 100% 0%, ${tint2} 0%, transparent 38%), radial-gradient(circle at 0% 100%, ${tint1} 0%, transparent 42%), linear-gradient(145deg, #ffffff 8%, ${tint1} 55%, #ffffff 100%)`,
  textColor: "#0f172a",
});

const BACKGROUNDS = [
  theme("none", "No BG", "#1e3a8a", "#2563eb", "#38bdf8", "#ffffff", "#ffffff"),
  theme("navy-gold", "Navy Gold", "#0f172a", "#1e3a8a", "#ca8a04", "#eff6ff", "#fef9c3"),
  theme("sunset-orange", "Sunset", "#c2410c", "#f97316", "#db2777", "#fff7ed", "#fce7f3"),
  theme("emerald-wave", "Emerald", "#065f46", "#059669", "#06b6d4", "#ecfdf5", "#cffafe"),
  theme("sunny-yellow", "Sunny", "#a16207", "#d97706", "#ea580c", "#fefce8", "#ffedd5"),
  theme("crimson-slate", "Crimson", "#7f1d1d", "#dc2626", "#f97316", "#fef2f2", "#ffedd5"),
  theme("sky-blue", "Sky Blue", "#075985", "#0284c7", "#6366f1", "#e0f2fe", "#e0e7ff"),
  theme("amber-curve", "Amber", "#92400e", "#d97706", "#facc15", "#fffbeb", "#fef3c7"),
  theme("royal-purple", "Royal", "#4c1d95", "#7c3aed", "#db2777", "#f5f3ff", "#fce7f3"),
  theme("rainbow", "Rainbow", "#4f46e5", "#db2777", "#f59e0b", "#eef2ff", "#fff7ed"),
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

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

  const buildCardHtml = (stu, variant = "themed", bgOverride = null) => {
    const bg = bgOverride || BACKGROUNDS.find((b) => b.id === selectedBg) || BACKGROUNDS[0];
    const isClassic = variant === "classic";
    const isParent = variant === "parent";
    const isTransport = variant === "transport";
    const scale = (base, pct) => Math.round((base * pct) / 100);

    const useCustom = !bgOverride && selectedBg === "custom" && customBgUrl;
    const cardBg = isClassic ? "#ffffff" : useCustom ? `url('${customBgUrl}') center/cover no-repeat` : bg.cardBg;
    const band = isClassic ? "" : `background:${bg.headerBg};color:#fff;`;
    const accent = isClassic ? "#334155" : bg.accent;

    const rows = [
      fields.studentInfo && ["Class / Sec / Roll", `${stu.className || "-"} / ${stu.section || "-"} / ${stu.rollNo || "-"}`],
      fields.admissionNo && ["Admission No", stu.admissionNo],
      (fields.fatherName || isParent) && ["Father", stu.fatherName],
      (fields.motherName || isParent) && ["Mother", stu.motherName],
      fields.dob && ["D.O.B.", fmtDate(stu.dob)],
      fields.gender && ["Gender", stu.gender],
      fields.bloodGroup && ["Blood Group", stu.bloodGroup],
      fields.houseName && ["House", stu.houseName],
      fields.contactNo && ["Contact", stu.contact],
      fields.address && ["Address", stu.address],
      isTransport && ["Transport", stu.transportMode || "Self"],
      fields.rteLabel && stu.category && ["Category", stu.category],
    ].filter(Boolean);

    const badge = isParent ? "PARENT CARD" : isTransport ? "TRANSPORT PASS" : "STUDENT ID CARD";

    return `
      <div class="card" style="background:${cardBg};color:${esc(fontColor)};border-color:${accent};">
        <div class="hdr" style="${band}">
          <div class="brand">
            ${fields.logo && school.logo ? `<img src="${esc(school.logo)}" class="logo" alt="" />` : ""}
            <div>
              <div class="s-name">${esc(school.name || "SCHOOL")}</div>
              <div class="s-addr">${esc(school.address)}</div>
              ${school.phone ? `<div class="s-addr">Ph: ${esc(school.phone)}</div>` : ""}
            </div>
          </div>
        </div>
        <div class="badge" style="color:${accent};border-color:${accent};">${badge}</div>
        <div class="photo" style="width:${scale(72, sizes.photoSize)}px;height:${scale(84, sizes.photoSize)}px;border-color:${accent};">
          ${stu.photo ? `<img src="${esc(stu.photo)}" alt="" />` : "<span>PHOTO</span>"}
        </div>
        ${fields.name ? `<div class="name" style="font-size:${scale(15, sizes.nameSize)}px;color:${accent};">${esc(stu.name)}</div>` : ""}
        ${fields.idNo ? `<div class="idno" style="font-size:${scale(11, sizes.idSize)}px;${band}">ID No: ${esc(stu.idNo || stu.admissionNo || "-")}</div>` : ""}
        <div class="details" style="font-size:${scale(11, sizes.detailSize)}px;">
          ${rows.map(([l, v]) => `<div class="row"><b style="color:${accent};">${l}</b><span>${esc(v || "-")}</span></div>`).join("")}
        </div>
        <div class="ftr" style="${band}">
          <span>Session: ${esc(school.session)}</span>
          <span class="sign">
            ${school.principalSignature ? `<img src="${esc(school.principalSignature)}" class="principal-signature" alt="Principal signature" />` : ""}
            <span class="sign-label">Principal</span>
          </span>
        </div>
      </div>`;
  };

  const openPrintWindow = (cardsHtml, title = "Student ID Cards") => {
    const win = window.open("", "_blank", "width=1050,height=850");
    if (!win) {
      setToast({ open: true, severity: "error", text: "Allow pop-ups to print ID cards." });
      return;
    }
    win.document.write(`<!doctype html>
      <html><head><meta charset="utf-8" /><title>${title}</title>
      <style>
        *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        @page{size:A4 portrait;margin:10mm}
        body{margin:0;padding:12px;font-family:"Trebuchet MS","Segoe UI",Arial,sans-serif;background:#f1f5f9;color:#0f172a}
        .grid{display:grid;grid-template-columns:repeat(3,60mm);gap:4mm;justify-content:center}
        .card{display:flex;flex-direction:column;align-items:center;width:60mm;min-height:89mm;border:1.5px solid;border-radius:8px;overflow:hidden;break-inside:avoid;box-shadow:0 2px 8px rgba(15,23,42,.12)}
        .hdr{width:100%;padding:7px 6px 6px;border-bottom:3px solid #facc15}
        .brand{display:flex;align-items:center;justify-content:center;gap:7px;text-align:center}
        .logo{width:31px;height:31px;flex:none;object-fit:contain;background:#fff;border:1px solid rgba(255,255,255,.7);border-radius:7px;padding:1px}
        .s-name{font-size:12px;font-weight:800;line-height:1.2;letter-spacing:.15px}
        .s-addr{font-size:8px;line-height:1.3;letter-spacing:.05px}
        .badge{margin:6px 0;padding:2px 9px;border:1px solid;border-radius:99px;background:linear-gradient(135deg,#ffffff,#f8fafc);font-size:8.5px;font-weight:800;letter-spacing:.35px}
        .photo{display:flex;flex:none;align-items:center;justify-content:center;border:2px solid;border-radius:7px;overflow:hidden;background:#fff;box-shadow:0 2px 6px rgba(15,23,42,.12)}
        .photo img{width:100%;height:100%;object-fit:cover}
        .photo span{font-size:9px;color:#64748b;font-weight:700;letter-spacing:.5px}
        .name{margin-top:5px;padding:0 6px;font-weight:800;text-align:center;text-transform:uppercase;letter-spacing:.45px;line-height:1.2}
        .idno{margin-top:4px;padding:2px 11px;border-radius:99px;font-weight:800;letter-spacing:.15px}
        .details{flex:1;width:100%;padding:6px 9px}
        .row{display:grid;grid-template-columns:40% 1fr;gap:4px;padding:2px 0;border-bottom:1px dashed rgba(100,116,139,.35);line-height:1.3}
        .row b{font-weight:800;letter-spacing:.05px}
        .row span{font-weight:600;color:#1e293b;overflow-wrap:anywhere}
        .ftr{display:flex;justify-content:space-between;align-items:flex-end;width:100%;padding:6px 9px;font-size:9px;font-weight:700;letter-spacing:.1px;border-top:1px solid rgba(255,255,255,.35)}
        .sign{display:flex;flex-direction:column;align-items:center;min-width:52px}
        .principal-signature{display:block;width:52px;height:24px;object-fit:contain;margin-bottom:1px}
        .sign-label{min-width:50px;padding-top:2px;border-top:1px solid currentColor;text-align:center}
        @media print{body{padding:0;background:#fff}}
      </style></head>
      <body><div class="grid">${cardsHtml}</div>
      <script>window.addEventListener("load",function(){window.focus();window.print();});</script>
      </body></html>`);
    win.document.close();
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
  const activeTheme = BACKGROUNDS.find((background) => background.id === selectedBg) || BACKGROUNDS[0];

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
                    width: 250,
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: `1.5px solid ${activeTheme.accent}`,
                    background:
                      selectedBg === "custom" && customBgUrl
                        ? `url('${customBgUrl}') center/cover no-repeat`
                        : activeTheme.cardBg,
                    color: fontColor,
                    boxShadow: "0 12px 28px rgba(15,23,42,.14)",
                    fontFamily: '"Trebuchet MS", "Segoe UI", Arial, sans-serif',
                  }}
                >
                  <Box sx={{ p: 1.25, textAlign: "center", background: activeTheme.headerBg, color: "#fff", borderBottom: "3px solid #facc15" }}>
                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                      {fields.logo && school.logo && (
                        <Box component="img" src={school.logo} alt="" sx={{ width: 32, height: 32, objectFit: "contain", bgcolor: "#fff", borderRadius: "7px", p: 0.25 }} />
                      )}
                      <Box>
                        <Typography sx={{ fontWeight: 800, display: "block", fontSize: "0.84rem", letterSpacing: ".15px", lineHeight: 1.2 }}>{school.name || "SCHOOL"}</Typography>
                        <Typography sx={{ fontSize: "0.65rem", lineHeight: 1.3 }}>{school.address}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                  <Box sx={{ px: 1.5, pt: 1.25, textAlign: "center" }}>
                    <Chip
                      size="small"
                      label="STUDENT ID CARD"
                      sx={{ mb: 1, height: 21, bgcolor: "#ffffffd9", color: activeTheme.accent, border: `1px solid ${activeTheme.accent}`, fontWeight: 800, fontSize: "0.62rem", letterSpacing: ".35px" }}
                    />
                    <Box sx={{ width: 72, height: 84, mx: "auto", mb: 1, border: `2px solid ${activeTheme.accent}`, borderRadius: "8px", overflow: "hidden", bgcolor: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 3px 8px rgba(15,23,42,.12)" }}>
                      {previewStudent.photo ? <img src={previewStudent.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Typography variant="caption">PHOTO</Typography>}
                    </Box>
                    <Typography
                      variant="h6"
                      onClick={() => previewStudent.id && navigate(`/school/students/admission/view/${previewStudent.id}`)}
                      sx={{
                        fontWeight: 900,
                        fontSize: "0.95rem",
                        letterSpacing: ".4px",
                        textTransform: "uppercase",
                        color: activeTheme.accent,
                        cursor: previewStudent.id ? "pointer" : "default",
                        "&:hover": previewStudent.id ? { textDecoration: "underline", color: "#1d4ed8" } : {},
                      }}
                    >
                      {previewStudent.name}
                    </Typography>
                  </Box>
                  <Stack spacing={0} sx={{ px: 1.5, py: 1, fontSize: "0.7rem" }}>
                    {[
                      fields.studentInfo && ["Class / Sec / Roll", `${previewStudent.className || "-"} / ${previewStudent.section || "-"} / ${previewStudent.rollNo || "-"}`],
                      fields.admissionNo && ["Admission No", previewStudent.admissionNo],
                      fields.fatherName && ["Father", previewStudent.fatherName],
                      fields.motherName && ["Mother", previewStudent.motherName],
                      fields.dob && ["D.O.B.", fmtDate(previewStudent.dob)],
                      fields.gender && ["Gender", previewStudent.gender],
                      fields.bloodGroup && ["Blood Group", previewStudent.bloodGroup],
                      fields.houseName && ["House", previewStudent.houseName],
                      fields.contactNo && ["Contact", previewStudent.contact],
                      fields.address && ["Address", previewStudent.address],
                    ].filter(Boolean).map(([label, value]) => (
                      <Stack key={label} direction="row" spacing={1} justifyContent="space-between" sx={{ py: 0.35, borderBottom: "1px dashed rgba(100,116,139,.35)", lineHeight: 1.25 }}>
                        <Typography sx={{ minWidth: "38%", color: activeTheme.accent, fontSize: "inherit", fontWeight: 800 }}>{label}</Typography>
                        <Typography sx={{ color: "#1e293b", fontSize: "inherit", fontWeight: 600, textAlign: "right", overflowWrap: "anywhere" }}>{value || "-"}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ px: 1.5, py: 0.8, minHeight: 42, background: activeTheme.headerBg, color: "#fff", fontSize: "0.68rem", fontWeight: 700 }}>
                    <Typography sx={{ fontSize: "inherit", fontWeight: 700 }}>Session: {school.session || "-"}</Typography>
                    <Stack alignItems="center" sx={{ minWidth: 55 }}>
                      {school.principalSignature && <Box component="img" src={school.principalSignature} alt="Principal signature" sx={{ width: 52, height: 23, objectFit: "contain" }} />}
                      <Typography sx={{ pt: 0.25, minWidth: 52, borderTop: "1px solid currentColor", textAlign: "center", fontSize: "0.6rem", fontWeight: 700 }}>Principal</Typography>
                    </Stack>
                  </Stack>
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
