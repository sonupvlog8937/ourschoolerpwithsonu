import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowDownward,
  ArrowUpward,
  Badge as BadgeIcon,
  CheckCircle as CheckCircleIcon,
  ChevronRight,
  Close,
  Description,
  ExpandMore,
  FilterAltOff,
  InboxOutlined,
  PictureAsPdf as PdfIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  UnfoldMore,
  Upload as UploadIcon,
  Visibility,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearHumanResourceNotice,
  fetchAddStaffOptions,
  fetchHumanResource,
  updateStaffPassword,
  updateStaffPhoto,
  updateStaffStatus,
} from "../../../state/humanResourceSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import StaffProfilePanel from "./StaffProfilePanel";
import {
  DEFAULT_FONT_CONFIG,
  DEFAULT_ID_FIELDS,
  DEFAULT_ID_SIZES,
  STAFF_ID_TEMPLATES,
  StaffIdCard,
  TemplateThumbnail,
  downloadStaffIdCardsPdf,
  printStaffIdCards,
} from "./staffIdCardUtils";

/* ---------- design tokens ---------- */
const R = "3px"; // one small corner radius for the whole page
const EASE = "all .18s ease";
const PRIMARY = "#2563eb";
const PRIMARY_HOVER = "#1d4ed8";
const ID_ORANGE = "#f05a28";
const ID_ORANGE_HOVER = "#d9481a";
const C = {
  indigo: "#4f46e5",
  violet: "#7c3aed",
  teal: "#0d9488",
  amber: "#d97706",
  pink: "#db2777",
  green: "#059669",
  ink: "#1e293b",
  mute: "#64748b",
  line: "#e2e8f0",
};

const EXCEL_COLUMNS = [
  { key: "username", label: "Username" },
  { key: "name", label: "Name" },
  { key: "gender", label: "Gender" },
  { key: "staffRole", label: "Staff Role" },
  { key: "contactNumber", label: "Contact" },
  { key: "whatsappNumber", label: "WhatsApp" },
  { key: "email", label: "Email" },
  { key: "department", label: "Department" },
  { key: "designation", label: "Designation" },
  { key: "employeeNo", label: "Emp No." },
  { key: "aadhaarNo", label: "Aadhaar No." },
  { key: "biometricId", label: "Biometric Id" },
  { key: "biometricShift", label: "Biometric Shift" },
  { key: "dateOfJoining", label: "Date Of Joining" },
  { key: "fatherName", label: "Father Name" },
  { key: "basicSalary", label: "Basic Salary" },
];

// values go into printed HTML, so they must be escaped
const escHtml = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const PAGE_SX = {
  "& .MuiButton-root": { borderRadius: R, textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: EASE },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: R, fontSize: 12, backgroundColor: "#fff", transition: EASE },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #6366f122" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1", borderWidth: 1 },
  "& .MuiTableContainer-root": { borderRadius: R },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "3px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: R, borderTop: "4px solid #6366f1" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#4f46e5" },
  "& .MuiButton-root": { borderRadius: R, textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: R, fontSize: 12 },
};

const headCellSx = {
  background: "linear-gradient(90deg,#2563eb,#4f46e5 50%,#7c3aed)",
  color: "#fff",
  fontWeight: 600,
  fontSize: 11.5,
  whiteSpace: "nowrap",
  borderBottom: "none",
  py: 0.9,
};

// small coloured tag
const tagSx = (color, bg) => ({
  display: "inline-block",
  px: 0.9,
  py: 0.15,
  borderRadius: "2px",
  fontSize: 10.5,
  fontWeight: 700,
  color,
  bgcolor: bg,
  border: `1px solid ${color}33`,
  whiteSpace: "nowrap",
});

const AVATAR_COLORS = ["#6366f1", "#ec4899", "#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6"];
const avatarColor = (s = "") => AVATAR_COLORS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

// Tiny label above a filter control
function FilterField({ label, color = C.indigo, children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color, mb: 0.4 }}>{label}</Typography>
      {children}
    </Box>
  );
}

export default function ManageStaff() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { records, loading, saving, error, success, addStaffOptions } = useSelector(
    (state) => state.humanResource
  );
  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

  const [viewStatus, setViewStatus] = useState("Active");
  const [hasSearched, setHasSearched] = useState(false);
  const [filters, setFilters] = useState({ role: "", username: "", search: "" });
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [localError, setLocalError] = useState("");

  // ID Card Settings state
  const [idSettingsOpen, setIdSettingsOpen] = useState(false);
  const [idPreset, setIdPreset] = useState("navy-gold");
  const [customIdBg, setCustomIdBg] = useState("");
  const [customizeFont, setCustomizeFont] = useState(false);
  const [fontConfig, setFontConfig] = useState(DEFAULT_FONT_CONFIG);
  const [idFields, setIdFields] = useState(DEFAULT_ID_FIELDS);
  const [idSizes, setIdSizes] = useState(DEFAULT_ID_SIZES);
  const [showInlinePreview, setShowInlinePreview] = useState(true);
  const [idPreviewOpen, setIdPreviewOpen] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  // Modals / Profile View
  const [profileView, setProfileView] = useState({ open: false, mode: "edit", record: null });
  const [passwordDialog, setPasswordDialog] = useState({ open: false, record: null, password: "" });
  const [customExcelDialog, setCustomExcelDialog] = useState(false);
  const [customExcelCols, setCustomExcelCols] = useState(
    EXCEL_COLUMNS.slice(0, 13).map((c) => c.key)
  );

  const photoInputRef = useRef(null);
  const photoTargetIdRef = useRef("");
  const bgUploadRef = useRef(null);

  useEffect(() => {
    dispatch(fetchAddStaffOptions());
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

  const schoolInfo = useMemo(() => {
    const s = schoolData || authUser || {};
    return {
      name: s.school_name || s.name || "SCHOOL",
      address: String(s.address || "").trim(),
      phone: s.phone || s.officeNo || s.helpNo || "",
      email: s.email || "",
      logo: s.school_image || authUser?.image_url || "",
      affiliationNo: s.affiliationNo || "",
      registrationNo: s.registrationNo || "",
      principalSignature: s.principalSignature || "",
    };
  }, [schoolData, authUser]);

  const loadStaff = (targetStatus = viewStatus) => {
    dispatch(
      fetchHumanResource({
        resource: "manage-staff",
        status: targetStatus,
        role: filters.role || undefined,
        username: filters.username || undefined,
        search: filters.search || undefined,
      })
    );
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    setSelectedIds([]);
    loadStaff(viewStatus);
  };

  const handleClearFilters = () => {
    setFilters({ role: "", username: "", search: "" });
  };

  const handleToggleViewStatus = () => {
    const next = viewStatus === "Active" ? "Inactive" : "Active";
    setViewStatus(next);
    setSelectedIds([]);
    if (hasSearched) {
      loadStaff(next);
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const displayedRows = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(records || [])];
    if (!sortConfig.key) return list;

    list.sort((a, b) => {
      const da = a.data || {};
      const db = b.data || {};
      const sa = String(da[sortConfig.key] ?? "").toLowerCase();
      const sb = String(db[sortConfig.key] ?? "").toLowerCase();
      if (sa < sb) return sortConfig.direction === "asc" ? -1 : 1;
      if (sa > sb) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [hasSearched, records, sortConfig]);

  const allSelected =
    displayedRows.length > 0 && selectedIds.length === displayedRows.length;
  const someSelected =
    selectedIds.length > 0 && selectedIds.length < displayedRows.length;

  const selectedRows = useMemo(
    () => displayedRows.filter((r) => selectedIds.includes(r._id)),
    [displayedRows, selectedIds]
  );

  const filtersActive = Boolean(filters.role || filters.username || filters.search);

  const handleToggleAll = (checked) => {
    setSelectedIds(checked ? displayedRows.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePhotoClick = (id) => {
    photoTargetIdRef.current = id;
    photoInputRef.current?.click();
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !photoTargetIdRef.current) return;
    const reader = new FileReader();
    reader.onload = () => {
      dispatch(updateStaffPhoto({ id: photoTargetIdRef.current, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleBgFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomIdBg(String(reader.result || ""));
      setIdPreset("custom");
    };
    reader.readAsDataURL(file);
  };

  const exportCsv = (rowsToExport, colKeys) => {
    if (!rowsToExport.length) return;
    const cols = EXCEL_COLUMNS.filter((c) => colKeys.includes(c.key));
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = ["S.No.", ...cols.map((c) => c.label)];
    const csvRows = [
      headers.map(escapeCell).join(","),
      ...rowsToExport.map((row, idx) => {
        const d = row.data || {};
        return [idx + 1, ...cols.map((c) => d[c.key] || "")].map(escapeCell).join(",");
      }),
    ];
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `staff-database-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintStaffList = () => {
    if (selectedRows.length === 0) return;
    const win = window.open("", "_blank", "width=1150,height=750");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print.");
      return;
    }

    const schoolName = escHtml(authUser?.school_name || authUser?.name || "SCHOOL");
    const schoolAddress = escHtml(authUser?.address || "");
    const schoolEmail = escHtml(authUser?.email || "");
    const schoolPhone = escHtml(authUser?.phone || authUser?.mobile || "");

    const rowsHtml = selectedRows
      .map((row, idx) => {
        const d = row.data || {};
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${escHtml(d.username || "-")}</td>
            <td>${escHtml(d.name || "-")}</td>
            <td>${escHtml(d.gender || "-")}</td>
            <td>${escHtml(d.staffRole || "-")}</td>
            <td>${escHtml(d.contactNumber || "-")}</td>
            <td>${escHtml(d.whatsappNumber || "")}</td>
            <td>${escHtml(d.department || "")}</td>
            <td>${escHtml(d.designation || "")}</td>
            <td>${escHtml(d.employeeNo || "")}</td>
            <td>${escHtml(d.aadhaarNo || "")}</td>
            <td>${escHtml(d.biometricId || "")}</td>
            <td>${escHtml(d.biometricShift || "")}</td>
          </tr>
        `;
      })
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Staff List</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 12px; }
            .school-header { text-align: center; margin-bottom: 10px; }
            .school-header h2 { margin: 0; font-size: 18px; }
            .school-header p { margin: 3px 0; font-size: 11.5px; color: #374151; }
            .title { text-align: center; font-size: 14px; font-weight: 700; margin: 10px 0 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border: 1px solid #d1d5db; padding: 6px 7px; }
            th { background: #2c3e50; color: #fff; font-weight: 700; text-align: left; }
            tr:nth-child(even) td { background: #f8fafc; }
            @media print { th { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="school-header">
            <h2>${schoolName}</h2>
            ${schoolAddress ? `<p>${schoolAddress}</p>` : ""}
            ${schoolEmail ? `<p>Email: ${schoolEmail}</p>` : ""}
            ${schoolPhone ? `<p>Ph: ${schoolPhone}</p>` : ""}
          </div>
          <div class="title">Staff List</div>
          <table>
            <thead>
              <tr>
                <th style="text-align:center;">S.No.</th>
                <th>Username</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Staff Role</th>
                <th>Contact</th>
                <th>WhatsApp</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Emp No.</th>
                <th>Aadhaar No.</th>
                <th>Biometric Id</th>
                <th>Biometric Shift</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handlePrintIdCards = () => {
    if (selectedRows.length === 0) {
      setLocalError("Select at least one staff member to print ID Card.");
      return;
    }
    const ok = printStaffIdCards({
      staffList: selectedRows,
      schoolInfo,
      presetId: idPreset,
      customBg: customIdBg,
      customizeFont,
      fontConfig,
      idFields,
      idSizes,
    });
    if (!ok) {
      setLocalError("Popup blocked! Please allow popups to print ID cards.");
    }
  };

  const handleDownloadIdCardsPdf = async () => {
    if (selectedRows.length === 0) {
      setLocalError("Select at least one staff member to download ID Card PDF.");
      return;
    }
    setPdfGenerating(true);
    try {
      await downloadStaffIdCardsPdf({
        staffList: selectedRows,
        schoolInfo,
        presetId: idPreset,
        customBg: customIdBg,
        customizeFont,
        fontConfig,
        idFields,
        idSizes,
      });
    } catch {
      setLocalError("Unable to generate ID Card PDF. Please try again.");
    } finally {
      setPdfGenerating(false);
    }
  };

  const handlePrintExperienceCertificate = (row) => {
    const d = row.data || {};
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print certificate.");
      return;
    }
    const schoolName = escHtml(authUser?.school_name || authUser?.name || "SCHOOL");
    const schoolAddress = escHtml(authUser?.address || "");
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Experience Certificate - ${escHtml(d.name || "")}</title>
          <style>
            @page { size: A4 portrait; margin: 18mm; }
            body { font-family: Georgia, serif; color: #111827; padding: 30px; border: 4px double #f05a28; min-height: 92vh; box-sizing: border-box; }
            .head { text-align: center; border-bottom: 2px solid #f05a28; padding-bottom: 14px; margin-bottom: 28px; }
            .head h1 { margin: 0; font-size: 22px; color: #f05a28; }
            .head p { margin: 5px 0 0; font-size: 13px; color: #4b5563; }
            .cert-title { text-align: center; font-size: 20px; font-weight: bold; text-decoration: underline; margin-bottom: 30px; letter-spacing: 1px; }
            .content { font-size: 15px; line-height: 1.9; text-align: justify; margin-bottom: 50px; }
            .footer { display: flex; justify-content: space-between; margin-top: 80px; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="head">
            <h1>${schoolName}</h1>
            ${schoolAddress ? `<p>${schoolAddress}</p>` : ""}
          </div>
          <div class="cert-title">EXPERIENCE CERTIFICATE</div>
          <div class="content">
            <p>To Whom It May Concern,</p>
            <p>
              This is to certify that <strong>${escHtml(d.name || "-")}</strong>
              ${d.fatherName ? ` (S/o / D/o / W/o <strong>${escHtml(d.fatherName)}</strong>)` : ""},
              Employee Username <strong>${escHtml(d.username || "-")}</strong>,
              has worked with <strong>${schoolName}</strong> as
              <strong>${escHtml(d.designation || d.staffRole || "Staff")}</strong>
              ${d.department ? ` in the <strong>${escHtml(d.department)}</strong> department` : ""}
              ${d.dateOfJoining ? ` since <strong>${escHtml(d.dateOfJoining)}</strong>` : ""}.
            </p>
            <p>
              During their tenure with us, we found them sincere, hardworking, and dedicated to their responsibilities.
              We wish them every success in their future endeavors.
            </p>
          </div>
          <div class="footer">
            <div>Date: ${new Date().toLocaleDateString("en-GB")}</div>
            <div>Principal / Authorized Signatory</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const renderSortHeader = (label, key) => {
    const active = sortConfig.key === key;
    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.3}
        onClick={() => handleSort(key)}
        sx={{ cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
      >
        <span>{label}</span>
        {active ? (
          sortConfig.direction === "asc" ? (
            <ArrowUpward sx={{ fontSize: 13, color: "#fde68a" }} />
          ) : (
            <ArrowDownward sx={{ fontSize: 13, color: "#fde68a" }} />
          )
        ) : (
          <UnfoldMore sx={{ fontSize: 13, color: "rgba(255,255,255,.6)" }} />
        )}
      </Stack>
    );
  };

  const bulkBtnSx = (color, hover) => ({
    bgcolor: color,
    color: "#fff",
    boxShadow: "none",
    "&:hover": { bgcolor: hover || color },
    "&.Mui-disabled": { bgcolor: "#e5e7eb", color: "#9ca3af" },
  });

  const actionBtn = (color, bg, border) => ({
    minWidth: 0,
    px: 1,
    py: 0.2,
    fontSize: 11,
    color,
    borderColor: border,
    bgcolor: bg,
    "&:hover": { bgcolor: color, color: "#fff", borderColor: color },
  });

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2.25 },
        minHeight: "100%",
        background: "linear-gradient(160deg,#eef2ff 0%,#f8fafc 45%,#fff7ed 100%)",
        ...PAGE_SX,
      }}
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handlePhotoFileChange}
      />
      <input
        ref={bgUploadRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleBgFileChange}
      />

      {profileView.open && profileView.record ? (
        <StaffProfilePanel
          record={profileView.record}
          mode={profileView.mode}
          onBack={() => setProfileView({ open: false, mode: "edit", record: null })}
          onSaved={(updated) =>
            updated && setProfileView((p) => ({ ...p, record: updated }))
          }
        />
      ) : (
        <>
          {/* ---------- Banner ---------- */}
          <Box
            sx={{
              mb: 1.5,
              px: 2,
              py: 1.5,
              borderRadius: R,
              color: "#fff",
              background: "linear-gradient(120deg,#2563eb 0%,#4f46e5 40%,#7c3aed 70%,#ec4899 100%)",
              boxShadow: "0 8px 20px rgba(79,70,229,.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>Staff database</Typography>
              <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
                Search, select and manage your staff, ID cards and certificates
              </Typography>
              <Stack direction="row" spacing={0.75} sx={{ mt: 0.9 }} flexWrap="wrap" useFlexGap>
                <Box component="span" sx={{ px: 0.9, py: 0.15, borderRadius: "2px", bgcolor: "rgba(255,255,255,.2)", fontSize: 10.5, fontWeight: 700 }}>
                  Viewing: {viewStatus}
                </Box>
                {hasSearched && (
                  <Box component="span" sx={{ px: 0.9, py: 0.15, borderRadius: "2px", bgcolor: "rgba(255,255,255,.2)", fontSize: 10.5, fontWeight: 700 }}>
                    {displayedRows.length} staff found
                  </Box>
                )}
                {selectedRows.length > 0 && (
                  <Box component="span" sx={{ px: 0.9, py: 0.15, borderRadius: "2px", bgcolor: "#fde68a", color: "#92400e", fontSize: 10.5, fontWeight: 800 }}>
                    {selectedRows.length} selected
                  </Box>
                )}
              </Stack>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="contained"
                startIcon={<Description sx={{ fontSize: 14 }} />}
                disabled={displayedRows.length === 0}
                onClick={() => exportCsv(displayedRows, EXCEL_COLUMNS.map((c) => c.key))}
                sx={{ bgcolor: "#16a34a", boxShadow: "none", "&:hover": { bgcolor: "#15803d" }, "&.Mui-disabled": { bgcolor: "rgba(255,255,255,.25)", color: "rgba(255,255,255,.7)" } }}
              >
                Export all
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleToggleViewStatus}
                sx={{ bgcolor: "rgba(255,255,255,.2)", border: "1px solid rgba(255,255,255,.4)", boxShadow: "none", "&:hover": { bgcolor: "rgba(255,255,255,.32)" } }}
              >
                {viewStatus === "Active" ? "Show inactive" : "Show active"}
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={() => navigate("/school/hr/add-staff")}
                sx={{ bgcolor: "#fff", color: "#4f46e5", boxShadow: "none", "&:hover": { bgcolor: "#eef2ff" } }}
              >
                + Add staff
              </Button>
            </Stack>
          </Box>

          {/* ---------- Filters ---------- */}
          <Paper
            elevation={0}
            sx={{ mb: 1.5, p: 1.5, borderRadius: R, border: `1px solid ${C.line}`, borderTop: "3px solid #6366f1", boxShadow: "0 2px 10px rgba(15,23,42,.05)" }}
          >
            <Box
              component="form"
              onSubmit={handleSearch}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr 1.6fr auto auto" },
                gap: 1.25,
                alignItems: "end",
              }}
            >
              <FilterField label="Role" color={C.teal}>
                <FormControl size="small" fullWidth>
                  <Select
                    displayEmpty
                    value={filters.role}
                    onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
                    MenuProps={{ PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } }}
                    sx={{ height: 34, fontSize: 12, color: filters.role ? "inherit" : "#9ca3af" }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12 }}>All roles</MenuItem>
                    {(addStaffOptions?.staffRoles || []).map((role) => (
                      <MenuItem key={role} value={role} sx={{ fontSize: 12 }}>
                        {role}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </FilterField>

              <FilterField label="Username" color={C.amber}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Username"
                  value={filters.username}
                  onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))}
                  sx={{ "& .MuiInputBase-root": { height: 34, fontSize: 12 } }}
                />
              </FilterField>

              <FilterField label="Search" color={C.pink}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Name / number / designation"
                  value={filters.search}
                  onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                  sx={{ "& .MuiInputBase-root": { height: 34, fontSize: 12 } }}
                />
              </FilterField>

              <Button
                type="submit"
                variant="contained"
                startIcon={loading ? <CircularProgress size={13} color="inherit" /> : <SearchIcon sx={{ fontSize: 16 }} />}
                disabled={loading}
                sx={{
                  height: 34,
                  px: 2.5,
                  boxShadow: "none",
                  background: "linear-gradient(90deg,#f97316,#f59e0b)",
                }}
              >
                {loading ? "Searching..." : "Search"}
              </Button>

              <Button
                type="button"
                onClick={handleClearFilters}
                disabled={!filtersActive}
                startIcon={<FilterAltOff sx={{ fontSize: 15 }} />}
                sx={{ height: 34, color: "#4f46e5", border: "1px solid #c7d2fe", bgcolor: "#fff", "&.Mui-disabled": { color: "#cbd5e1", borderColor: "#e2e8f0" } }}
              >
                Clear
              </Button>
            </Box>
          </Paper>

          {/* ---------- Collapsible ID Card Settings ---------- */}
          <Box sx={{ mb: 1.5, borderRadius: R, overflow: "hidden", border: "1px solid #fed7aa", bgcolor: "#fff", boxShadow: "0 2px 10px rgba(15,23,42,.05)" }}>
            <Box
              onClick={() => setIdSettingsOpen((o) => !o)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIdSettingsOpen((o) => !o);
                }
              }}
              sx={{
                background: "linear-gradient(90deg, #f05a28, #f97316 60%, #f59e0b)",
                color: "#fff",
                px: 2,
                py: 1,
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 12.5,
                outline: "none",
                transition: EASE,
                "&:hover, &:focus-visible": { filter: "brightness(1.05)" },
              }}
            >
              {idSettingsOpen ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
              <BadgeIcon fontSize="small" />
              <span>ID Card Settings</span>
              <Box component="span" sx={{ ml: "auto", fontSize: 10.5, fontWeight: 600, opacity: 0.9 }}>
                {idSettingsOpen ? "Click to hide" : "Design, fields, size, print & PDF"}
              </Box>
            </Box>

            <Collapse in={idSettingsOpen}>
              <Box sx={{ p: 2, bgcolor: "#fff" }}>
                {/* Background Design */}
                <Typography fontSize={11.5} fontWeight={700} color="#334155" mb={1}>
                  Background Design:
                </Typography>
                <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap mb={1.75}>
                  {STAFF_ID_TEMPLATES.map((tpl) => {
                    const active = idPreset === tpl.id;
                    return (
                      <Box
                        key={tpl.id}
                        title={tpl.label}
                        onClick={() => setIdPreset(tpl.id)}
                        sx={{
                          position: "relative",
                          width: 56,
                          height: 84,
                          borderRadius: R,
                          overflow: "hidden",
                          cursor: "pointer",
                          border: active ? "2px solid #6366f1" : "1px solid #cbd5e1",
                          boxShadow: active ? "0 0 0 2px rgba(99,102,241,0.22)" : "none",
                          transition: "all 0.15s ease",
                          "&:hover": { transform: "translateY(-1px)", borderColor: "#6366f1" },
                        }}
                      >
                        <TemplateThumbnail templateId={tpl.id} />
                        {active && (
                          <CheckCircleIcon
                            sx={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              fontSize: 16,
                              color: "#6366f1",
                              bgcolor: "#fff",
                              borderRadius: "50%",
                            }}
                          />
                        )}
                      </Box>
                    );
                  })}
                  <Box
                    onClick={() => bgUploadRef.current?.click()}
                    sx={{
                      position: "relative",
                      width: 56,
                      height: 84,
                      borderRadius: R,
                      border: idPreset === "custom" ? "2px solid #6366f1" : "1.5px dashed #cbd5e1",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      bgcolor: "#f8fafc",
                      fontSize: 10.5,
                      color: "#64748b",
                      overflow: "hidden",
                      transition: EASE,
                      "&:hover": { borderColor: "#6366f1", color: "#6366f1" },
                    }}
                  >
                    {idPreset === "custom" && customIdBg ? (
                      <>
                        <Box
                          component="img"
                          src={customIdBg}
                          alt="Custom BG"
                          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <CheckCircleIcon
                          sx={{
                            position: "absolute",
                            top: 2,
                            right: 2,
                            fontSize: 16,
                            color: "#6366f1",
                            bgcolor: "#fff",
                            borderRadius: "50%",
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <UploadIcon sx={{ fontSize: 18, color: "#6366f1", mb: 0.25 }} />
                        <span>Upload</span>
                      </>
                    )}
                  </Box>
                </Stack>

                {/* Customize Font Color & Size */}
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={customizeFont}
                      onChange={(e) => setCustomizeFont(e.target.checked)}
                      sx={{ "&.Mui-checked": { color: ID_ORANGE } }}
                    />
                  }
                  label={<Typography fontSize={12} color="#334155">Customize Font Color &amp; Size</Typography>}
                />

                <Collapse in={customizeFont}>
                  <Box
                    sx={{
                      mt: 1,
                      mb: 1.5,
                      p: 1.5,
                      bgcolor: "#faf5ff",
                      border: "1px solid #e9d5ff",
                      borderRadius: R,
                      display: "grid",
                      gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
                      gap: 1.25,
                    }}
                  >
                    {[
                      ["schoolNameColor", "schoolNameSize", "School Name", "#b91c1c"],
                      ["addressColor", "addressSize", "Address & Phone", "#1e293b"],
                      ["affiliationColor", "affiliationSize", "Affiliation / Reg. No.", "#b45309"],
                    ].map(([colorKey, sizeKey, label, fallback]) => (
                      <Stack key={colorKey} direction="row" spacing={1} alignItems="center">
                        <input
                          type="color"
                          value={fontConfig[colorKey] || fallback}
                          onChange={(e) =>
                            setFontConfig((p) => ({ ...p, [colorKey]: e.target.value }))
                          }
                          style={{ width: 26, height: 26, border: "1px solid #cbd5e1", borderRadius: 3, cursor: "pointer" }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography fontSize={11} color="#475569" mb={0.25}>{label}</Typography>
                          <TextField
                            size="small"
                            type="number"
                            value={fontConfig[sizeKey]}
                            onChange={(e) =>
                              setFontConfig((p) => ({ ...p, [sizeKey]: Number(e.target.value) || 8 }))
                            }
                            InputProps={{
                              endAdornment: <InputAdornment position="end">px</InputAdornment>,
                            }}
                            sx={{ width: 92 }}
                          />
                        </Box>
                      </Stack>
                    ))}
                    {[
                      ["staffNameColor", "Staff Name Color", "#7c2d12"],
                      ["detailColor", "Detail Text Color", "#111827"],
                      ["idNoColor", "ID No. Color", "#1e293b"],
                    ].map(([colorKey, label, fallback]) => (
                      <Stack key={colorKey} direction="row" spacing={1} alignItems="center">
                        <input
                          type="color"
                          value={fontConfig[colorKey] || fallback}
                          onChange={(e) =>
                            setFontConfig((p) => ({ ...p, [colorKey]: e.target.value }))
                          }
                          style={{ width: 26, height: 26, border: "1px solid #cbd5e1", borderRadius: 3, cursor: "pointer" }}
                        />
                        <Typography fontSize={11.5} color="#475569">{label}</Typography>
                      </Stack>
                    ))}
                  </Box>
                </Collapse>

                {/* Fields to Show */}
                <Typography fontSize={11.5} fontWeight={700} color="#334155" mt={1.25} mb={0.5}>
                  Fields to Show:
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                    gap: 0.25,
                    mb: 1.5,
                  }}
                >
                  {[
                    ["idNo", "ID No."],
                    ["name", "Staff's Name"],
                    ["designation", "Designation"],
                    ["fatherName", "F/H Name"],
                    ["motherName", "Mother's Name"],
                    ["contact", "Contact No"],
                    ["address", "Address"],
                    ["dob", "Date of Birth"],
                    ["gender", "Gender"],
                    ["bloodGroup", "Blood Group"],
                    ["schoolLogo", "School Logo"],
                    ["affiliation", "Affiliation No. & Reg. No."],
                  ].map(([key, label]) => (
                    <FormControlLabel
                      key={key}
                      control={
                        <Checkbox
                          size="small"
                          checked={Boolean(idFields[key])}
                          onChange={(e) =>
                            setIdFields((p) => ({ ...p, [key]: e.target.checked }))
                          }
                          sx={{ "&.Mui-checked": { color: ID_ORANGE }, py: 0.4 }}
                        />
                      }
                      label={<Typography fontSize={12} color="#334155">{label}</Typography>}
                    />
                  ))}
                </Box>

                {/* Size Controls */}
                <Typography fontSize={11.5} fontWeight={700} color="#334155" mb={0.75}>
                  Size Controls:
                </Typography>
                <Stack direction="row" spacing={1.75} flexWrap="wrap" useFlexGap mb={0.75}>
                  {[
                    ["photo", "Photo Size"],
                    ["name", "Name Size"],
                    ["detail", "Detail Text Size"],
                    ["idNo", "ID No. Size"],
                  ].map(([key, label]) => (
                    <Box key={key} sx={{ width: 112 }}>
                      <Typography fontSize={11} color="#64748b" mb={0.3}>
                        {label}
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={idSizes[key]}
                        onChange={(e) =>
                          setIdSizes((p) => ({ ...p, [key]: Number(e.target.value) || 100 }))
                        }
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <Typography fontSize={11.5} color="#64748b">%</Typography>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>
                  ))}
                </Stack>
                <Typography fontSize={10.5} color="#94a3b8" mb={1.75}>
                  School Name, Address &amp; Affiliation sizes can be changed in &quot;Customize Font Color &amp; Size&quot; above
                </Typography>

                {/* Preview & Export Controls */}
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap mb={showInlinePreview ? 1.75 : 0}>
                  <Typography fontSize={12} fontWeight={700} color="#334155">
                    Preview:
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Visibility fontSize="small" />}
                    onClick={() => setShowInlinePreview(true)}
                    sx={{ bgcolor: ID_ORANGE, boxShadow: "none", "&:hover": { bgcolor: ID_ORANGE_HOVER } }}
                  >
                    Generate Preview
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Close fontSize="small" />}
                    onClick={() => setShowInlinePreview(false)}
                    sx={{ borderColor: "#cbd5e1", color: "#475569", "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" } }}
                  >
                    Clear
                  </Button>
                  {selectedRows.length > 0 && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Visibility fontSize="small" />}
                      onClick={() => setIdPreviewOpen(true)}
                      sx={{ color: "#0891b2", borderColor: "#a5f3fc", bgcolor: "#ecfeff" }}
                    >
                      Preview All ({selectedRows.length})
                    </Button>
                  )}
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<PrintIcon fontSize="small" />}
                    onClick={handlePrintIdCards}
                    disabled={selectedRows.length === 0}
                    sx={bulkBtnSx(PRIMARY, PRIMARY_HOVER)}
                  >
                    Print ID Card
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={
                      pdfGenerating ? (
                        <CircularProgress size={13} color="inherit" />
                      ) : (
                        <PdfIcon fontSize="small" />
                      )
                    }
                    onClick={handleDownloadIdCardsPdf}
                    disabled={selectedRows.length === 0 || pdfGenerating}
                    sx={bulkBtnSx("#dc2626", "#b91c1c")}
                  >
                    {pdfGenerating ? "Generating PDF..." : "Download PDF"}
                  </Button>
                  <Box component="span" sx={tagSx("#047857", "#d1fae5")}>
                    Selected {selectedRows.length} staff
                  </Box>
                </Stack>

                {/* Inline Live ID Card Preview */}
                {showInlinePreview && (
                  <Box sx={{ mt: 1 }}>
                    <StaffIdCard
                      staff={
                        selectedRows[0]?.data ||
                        displayedRows[0]?.data || {
                          name: "SAMPLE STAFF",
                          username: "EMP001",
                          designation: "TEACHER",
                          contactNumber: "9876543210",
                          fatherName: "FATHER NAME",
                          gender: "Male",
                          bloodGroup: "O+",
                        }
                      }
                      schoolInfo={schoolInfo}
                      presetId={idPreset}
                      customBg={customIdBg}
                      customizeFont={customizeFont}
                      fontConfig={fontConfig}
                      idFields={idFields}
                      idSizes={idSizes}
                    />
                  </Box>
                )}
              </Box>
            </Collapse>
          </Box>

          {/* ---------- Table card ---------- */}
          <Paper
            elevation={0}
            sx={{ borderRadius: R, border: `1px solid ${C.line}`, borderTop: "3px solid #7c3aed", boxShadow: "0 2px 10px rgba(15,23,42,.06)", overflow: "hidden", bgcolor: "#fff" }}
          >
            {/* Bulk action bar */}
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{
                px: 1.5,
                py: 1,
                bgcolor: selectedRows.length > 0 ? "#f5f3ff" : "#f8fafc",
                borderBottom: `1px solid ${selectedRows.length > 0 ? "#ddd6fe" : C.line}`,
                transition: EASE,
              }}
            >
              <Button
                size="small"
                variant="contained"
                startIcon={<PrintIcon sx={{ fontSize: 15 }} />}
                disabled={selectedRows.length === 0}
                onClick={handlePrintStaffList}
                sx={bulkBtnSx("#2563eb", "#1d4ed8")}
              >
                Print list
              </Button>
              <Button
                size="small"
                variant="contained"
                startIcon={<Description sx={{ fontSize: 15 }} />}
                disabled={selectedRows.length === 0}
                onClick={() => exportCsv(selectedRows, EXCEL_COLUMNS.map((c) => c.key))}
                sx={bulkBtnSx("#059669", "#047857")}
              >
                Export to Excel
              </Button>
              <Button
                size="small"
                variant="contained"
                disabled={selectedRows.length === 0}
                onClick={() => setCustomExcelDialog(true)}
                sx={bulkBtnSx("#7c3aed", "#6d28d9")}
              >
                Custom select for Excel
              </Button>
              {selectedRows.length > 0 ? (
                <>
                  <Box component="span" sx={tagSx("#6d28d9", "#ede9fe")}>
                    {selectedRows.length} selected
                  </Box>
                  <Button
                    size="small"
                    onClick={() => setSelectedIds([])}
                    sx={{ color: "#64748b", "&:hover": { bgcolor: "#f1f5f9" } }}
                  >
                    Clear selection
                  </Button>
                </>
              ) : (
                <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                  Tick staff in the table to print, export or make ID cards
                </Typography>
              )}
            </Stack>

            {loading && hasSearched && (
              <LinearProgress
                sx={{ height: 2, bgcolor: "#ede9fe", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#2563eb,#7c3aed,#ec4899)" } }}
              />
            )}

            {/* Staff Table */}
            <TableContainer sx={{ maxHeight: "65vh" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={headCellSx}>
                      <Checkbox
                        size="small"
                        disabled={displayedRows.length === 0}
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={(e) => handleToggleAll(e.target.checked)}
                        sx={{ color: "#e0e7ff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" }, "&.Mui-disabled": { color: "rgba(255,255,255,.4)" }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                      />
                    </TableCell>
                    <TableCell sx={headCellSx}>S.no</TableCell>
                    <TableCell sx={headCellSx}>Photo</TableCell>
                    <TableCell sx={headCellSx}>Username</TableCell>
                    <TableCell sx={headCellSx}>{renderSortHeader("Name", "name")}</TableCell>
                    <TableCell sx={headCellSx}>Gender</TableCell>
                    <TableCell sx={headCellSx}>Staff Role</TableCell>
                    <TableCell sx={headCellSx}>Contact</TableCell>
                    <TableCell sx={headCellSx}>Whats App</TableCell>
                    <TableCell sx={headCellSx}>Department</TableCell>
                    <TableCell sx={headCellSx}>{renderSortHeader("Designation", "designation")}</TableCell>
                    <TableCell sx={headCellSx}>{renderSortHeader("Emp No.", "employeeNo")}</TableCell>
                    <TableCell sx={headCellSx}>Aadhaar No.</TableCell>
                    <TableCell sx={headCellSx}>{renderSortHeader("Biometric Id", "biometricId")}</TableCell>
                    <TableCell sx={headCellSx}>Biometric Shift</TableCell>
                    <TableCell sx={headCellSx}>Status</TableCell>
                    <TableCell sx={headCellSx}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading && !displayedRows.length ? (
                    <TableRow>
                      <TableCell colSpan={17} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={26} sx={{ color: "#7c3aed" }} />
                      </TableCell>
                    </TableRow>
                  ) : !hasSearched || displayedRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={17} align="center" sx={{ py: 6, color: "#9e9e9e", border: "none" }}>
                        <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                        <Typography fontSize={12}>
                          {!hasSearched
                            ? "Nothing to show yet. Choose filters (or leave them empty) and press Search."
                            : "No staff found for these filters."}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedRows.map((row, idx) => {
                      const d = row.data || {};
                      const checked = selectedIds.includes(row._id);
                      const isActive = (row.status || "Active") === "Active";
                      const ac = avatarColor(d.name);
                      return (
                        <TableRow
                          key={row._id}
                          hover
                          selected={checked}
                          sx={{
                            transition: EASE,
                            "& td": { fontSize: 11.5, py: 0.8, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                            "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                            "&:hover": { bgcolor: "#eef2ff !important" },
                            "&.Mui-selected": { bgcolor: "#ede9fe !important", boxShadow: `inset 3px 0 0 ${ac}` },
                          }}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              size="small"
                              checked={checked}
                              onChange={() => handleToggleRow(row._id)}
                              sx={{ color: "#94a3b8", "&.Mui-checked": { color: ac }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                            />
                          </TableCell>
                          <TableCell sx={{ color: C.mute }}>{idx + 1}</TableCell>
                          <TableCell>
                            <Stack alignItems="center" spacing={0.25}>
                              <Avatar
                                src={d.photo || undefined}
                                variant="rounded"
                                sx={{ width: 30, height: 30, fontSize: 12.5, borderRadius: R, bgcolor: ac, color: "#fff", fontWeight: 700 }}
                              >
                                {(d.name || "S").charAt(0).toUpperCase()}
                              </Avatar>
                              <Typography
                                role="button"
                                tabIndex={0}
                                onClick={() => handlePhotoClick(row._id)}
                                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handlePhotoClick(row._id)}
                                sx={{
                                  color: PRIMARY,
                                  fontSize: 10.5,
                                  cursor: "pointer",
                                  outline: "none",
                                  "&:hover, &:focus-visible": { textDecoration: "underline" },
                                }}
                              >
                                {d.photo ? "Change" : "Upload"}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ color: "#4f46e5", fontWeight: 500 }}>{d.username || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: C.ink }}>{d.name || "-"}</TableCell>
                          <TableCell>{d.gender || "-"}</TableCell>
                          <TableCell>
                            {d.staffRole ? <Box component="span" sx={tagSx("#7c3aed", "#f5f3ff")}>{d.staffRole}</Box> : "-"}
                          </TableCell>
                          <TableCell>{d.contactNumber || "-"}</TableCell>
                          <TableCell>{d.whatsappNumber || "-"}</TableCell>
                          <TableCell>{d.department || "-"}</TableCell>
                          <TableCell>
                            {d.designation ? <Box component="span" sx={tagSx("#0d9488", "#f0fdfa")}>{d.designation}</Box> : "-"}
                          </TableCell>
                          <TableCell>{d.employeeNo || ""}</TableCell>
                          <TableCell>{d.aadhaarNo || ""}</TableCell>
                          <TableCell>{d.biometricId || ""}</TableCell>
                          <TableCell>{d.biometricShift || ""}</TableCell>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={0.25}>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() =>
                                  dispatch(
                                    updateStaffStatus({
                                      id: row._id,
                                      status: isActive ? "Inactive" : "Active",
                                    })
                                  )
                                }
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#059669" },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#059669" },
                                  "& .MuiSwitch-thumb": { borderRadius: "2px" },
                                  "& .MuiSwitch-track": { borderRadius: "3px" },
                                }}
                              />
                              <Box component="span" sx={tagSx(isActive ? "#047857" : "#be123c", isActive ? "#d1fae5" : "#ffe4e6")}>
                                {isActive ? "Active" : "Inactive"}
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.6}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setProfileView({ open: true, mode: "edit", record: row })}
                                sx={actionBtn("#2563eb", "#eff6ff", "#bfdbfe")}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setPasswordDialog({ open: true, record: row, password: "" })}
                                sx={actionBtn("#7c3aed", "#f5f3ff", "#ddd6fe")}
                              >
                                Manage Password
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setProfileView({ open: true, mode: "view", record: row })}
                                sx={actionBtn("#0891b2", "#ecfeff", "#a5f3fc")}
                              >
                                View
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handlePrintExperienceCertificate(row)}
                                sx={actionBtn("#b45309", "#fffbeb", "#fde68a")}
                              >
                                Experience Certificate
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      )}

      {/* Manage Password Dialog */}
      <Dialog
        sx={DIALOG_SX}
        open={passwordDialog.open}
        onClose={() => setPasswordDialog({ open: false, record: null, password: "" })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          Manage Password ({passwordDialog.record?.data?.username || ""})
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            size="small"
            type="password"
            label="New Password"
            value={passwordDialog.password}
            onChange={(e) => setPasswordDialog((p) => ({ ...p, password: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialog({ open: false, record: null, password: "" })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={async () => {
              const res = await dispatch(
                updateStaffPassword({
                  id: passwordDialog.record._id,
                  password: passwordDialog.password,
                })
              );
              if (!res.error) {
                setPasswordDialog({ open: false, record: null, password: "" });
              }
            }}
            sx={{ bgcolor: "#7c3aed", boxShadow: "none", "&:hover": { bgcolor: "#6d28d9" } }}
          >
            Update Password
          </Button>
        </DialogActions>
      </Dialog>

      {/* Custom Excel Columns Dialog */}
      <Dialog
        sx={DIALOG_SX}
        open={customExcelDialog}
        onClose={() => setCustomExcelDialog(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Select Columns for Excel</DialogTitle>
        <DialogContent dividers>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            <Button size="small" onClick={() => setCustomExcelCols(EXCEL_COLUMNS.map((c) => c.key))} sx={{ color: "#4f46e5" }}>
              Select all
            </Button>
            <Button size="small" onClick={() => setCustomExcelCols([])} sx={{ color: "#64748b" }}>
              Clear
            </Button>
          </Stack>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 1 }}>
            {EXCEL_COLUMNS.map((col) => (
              <FormControlLabel
                key={col.key}
                control={
                  <Checkbox
                    size="small"
                    checked={customExcelCols.includes(col.key)}
                    onChange={(e) =>
                      setCustomExcelCols((prev) =>
                        e.target.checked
                          ? [...prev, col.key]
                          : prev.filter((k) => k !== col.key)
                      )
                    }
                    sx={{ "&.Mui-checked": { color: "#7c3aed" } }}
                  />
                }
                label={<Typography fontSize={12}>{col.label}</Typography>}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomExcelDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={customExcelCols.length === 0}
            onClick={() => {
              exportCsv(selectedRows, customExcelCols);
              setCustomExcelDialog(false);
            }}
            sx={{ bgcolor: "#7c3aed", boxShadow: "none", "&:hover": { bgcolor: "#6d28d9" } }}
          >
            Export ({customExcelCols.length})
          </Button>
        </DialogActions>
      </Dialog>

      {/* ID Card Preview Dialog */}
      <Dialog
        sx={DIALOG_SX}
        open={idPreviewOpen}
        onClose={() => setIdPreviewOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontWeight={600} fontSize={14}>ID Card Preview ({selectedRows.length} Staff)</Typography>
          <IconButton size="small" onClick={() => setIdPreviewOpen(false)}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: "#f8fafc" }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, justifyContent: "center", py: 1 }}>
            {selectedRows.map((row) => (
              <StaffIdCard
                key={row._id}
                staff={row.data || {}}
                schoolInfo={schoolInfo}
                presetId={idPreset}
                customBg={customIdBg}
                customizeFont={customizeFont}
                fontConfig={fontConfig}
                idFields={idFields}
                idSizes={idSizes}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIdPreviewOpen(false)}>Close</Button>
          <Button
            variant="contained"
            startIcon={
              pdfGenerating ? <CircularProgress size={13} color="inherit" /> : <PdfIcon fontSize="small" />
            }
            onClick={handleDownloadIdCardsPdf}
            disabled={pdfGenerating}
            sx={{ bgcolor: "#dc2626", boxShadow: "none", "&:hover": { bgcolor: "#b91c1c" } }}
          >
            {pdfGenerating ? "Generating PDF..." : "Download PDF"}
          </Button>
          <Button
            variant="contained"
            startIcon={<PrintIcon fontSize="small" />}
            onClick={handlePrintIdCards}
            sx={{ bgcolor: PRIMARY, boxShadow: "none", "&:hover": { bgcolor: PRIMARY_HOVER } }}
          >
            Print ID Card
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={4000}
        onClose={() => {
          setLocalError("");
          dispatch(clearHumanResourceNotice());
        }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error || localError ? "error" : "success"}
          variant="filled"
          onClose={() => {
            setLocalError("");
            dispatch(clearHumanResourceNotice());
          }}
          sx={{ borderRadius: R, fontSize: 12 }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}