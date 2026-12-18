import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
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
  Link as MuiLink,
  MenuItem,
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
  ChevronRight,
  Close,
  Description,
  ExpandMore,
  InboxOutlined,
  Print as PrintIcon,
  UnfoldMore,
  Upload as UploadIcon,
  Visibility,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  clearHumanResourceNotice,
  fetchAddStaffOptions,
  fetchHumanResource,
  updateStaffPassword,
  updateStaffPhoto,
  updateStaffStatus,
} from "../../../state/humanResourceSlice";
import StaffProfilePanel from "./StaffProfilePanel";

const PRIMARY = "#2563eb";
const PRIMARY_HOVER = "#1d4ed8";

const ID_BG_PRESETS = [
  { id: "navy-gold", bg: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #f59e0b 100%)", accent: "#f59e0b" },
  { id: "orange-wave", bg: "linear-gradient(180deg, #fff7ed 0%, #fed7aa 70%, #f97316 100%)", accent: "#ea580c" },
  { id: "green-wave", bg: "linear-gradient(180deg, #f0fdf4 0%, #bbf7d0 70%, #16a34a 100%)", accent: "#16a34a" },
  { id: "yellow-arc", bg: "linear-gradient(135deg, #fefce8 0%, #fef08a 65%, #eab308 100%)", accent: "#ca8a04" },
  { id: "red-silver", bg: "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 65%, #dc2626 100%)", accent: "#dc2626" },
  { id: "blue-clean", bg: "linear-gradient(180deg, #eff6ff 0%, #bfdbfe 70%, #2563eb 100%)", accent: "#2563eb" },
  { id: "saffron-curve", bg: "linear-gradient(135deg, #ffffff 0%, #ffedd5 55%, #f05a28 100%)", accent: "#f05a28" },
];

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

const PAGE_SX = {
  "& .MuiCard-root": { borderRadius: "4px", borderTop: "3px solid #2563eb", boxShadow: "0 2px 10px rgba(15,23,42,0.07)" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: "all .18s ease" },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12, backgroundColor: "#fff" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#2563eb" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #2563eb22" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2563eb" },
  "& .MuiTableContainer-root": { borderRadius: "3px" },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiTableHead-root .MuiTableCell-root": { backgroundColor: "#2563eb", color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
  "& .MuiTableHead-root svg, & .MuiTableHead-root .MuiCheckbox-root": { color: "#fff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#eff6ff" },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "4px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "& .MuiBreadcrumbs-root, & .MuiBreadcrumbs-root .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: "4px", borderTop: "4px solid #2563eb" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#2563eb" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 },
};

export default function ManageStaff() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { records, loading, saving, error, success, addStaffOptions } = useSelector(
    (state) => state.humanResource
  );
  const authUser = useSelector((state) => state.auth?.user);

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
  const [fontColor, setFontColor] = useState("#111827");
  const [idFields, setIdFields] = useState({
    idNo: true,
    name: true,
    designation: true,
    fatherName: true,
    motherName: false,
    contact: true,
    address: false,
    dob: false,
    gender: false,
    bloodGroup: false,
    schoolLogo: true,
    affiliation: true,
  });
  const [idSizes, setIdSizes] = useState({
    photo: 100,
    name: 100,
    detail: 100,
    idNo: 100,
  });
  const [idPreviewOpen, setIdPreviewOpen] = useState(false);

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
  }, [dispatch]);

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

    const schoolName = authUser?.school_name || authUser?.name || "SCHOOL";
    const schoolAddress = authUser?.address || "";
    const schoolEmail = authUser?.email || "";
    const schoolPhone = authUser?.phone || authUser?.mobile || "";

    const rowsHtml = selectedRows
      .map((row, idx) => {
        const d = row.data || {};
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${d.username || "-"}</td>
            <td>${d.name || "-"}</td>
            <td>${d.gender || "-"}</td>
            <td>${d.staffRole || "-"}</td>
            <td>${d.contactNumber || "-"}</td>
            <td>${d.whatsappNumber || ""}</td>
            <td>${d.department || ""}</td>
            <td>${d.designation || ""}</td>
            <td>${d.employeeNo || ""}</td>
            <td>${d.aadhaarNo || ""}</td>
            <td>${d.biometricId || ""}</td>
            <td>${d.biometricShift || ""}</td>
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
    const win = window.open("", "_blank", "width=1000,height=750");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print ID cards.");
      return;
    }
    const schoolName = authUser?.school_name || authUser?.name || "SCHOOL";
    const schoolAddress = authUser?.address || "";
    const presetObj = ID_BG_PRESETS.find((p) => p.id === idPreset) || ID_BG_PRESETS[0];
    const bgStyle =
      idPreset === "custom" && customIdBg
        ? `background-image: url('${customIdBg}'); background-size: cover; background-position: center;`
        : `background: ${presetObj.bg};`;

    const cardsHtml = selectedRows
      .map((row) => {
        const d = row.data || {};
        return `
          <div class="card" style="${bgStyle}; color: ${customizeFont ? fontColor : "#111827"};">
            <div class="card-head">
              <div class="school">${schoolName}</div>
              ${schoolAddress ? `<div class="addr">${schoolAddress}</div>` : ""}
            </div>
            <div class="photo-wrap">
              ${
                d.photo
                  ? `<img src="${d.photo}" style="width:${72 * (idSizes.photo / 100)}px;height:${72 * (idSizes.photo / 100)}px;object-fit:cover;border-radius:50%;border:2px solid #fff;" />`
                  : `<div style="width:72px;height:72px;border-radius:50%;background:#e2e8f0;margin:0 auto;display:flex;align-items:center;justify-content:center;font-weight:700;">${(d.name || "S").charAt(0)}</div>`
              }
            </div>
            ${idFields.name ? `<div class="name" style="font-size:${14 * (idSizes.name / 100)}px;">${d.name || "-"}</div>` : ""}
            ${idFields.designation ? `<div class="desig">${d.designation || d.staffRole || "-"}</div>` : ""}
            <div class="details" style="font-size:${11 * (idSizes.detail / 100)}px;">
              ${idFields.idNo ? `<div style="font-size:${11 * (idSizes.idNo / 100)}px;"><strong>ID No:</strong> ${d.username || "-"}</div>` : ""}
              ${idFields.fatherName && d.fatherName ? `<div><strong>F/H Name:</strong> ${d.fatherName}</div>` : ""}
              ${idFields.motherName && d.motherName ? `<div><strong>Mother:</strong> ${d.motherName}</div>` : ""}
              ${idFields.contact && d.contactNumber ? `<div><strong>Contact:</strong> ${d.contactNumber}</div>` : ""}
              ${idFields.dob && d.dateOfBirth ? `<div><strong>DOB:</strong> ${d.dateOfBirth}</div>` : ""}
              ${idFields.gender && d.gender ? `<div><strong>Gender:</strong> ${d.gender}</div>` : ""}
              ${idFields.bloodGroup && d.bloodGroup ? `<div><strong>Blood:</strong> ${d.bloodGroup}</div>` : ""}
              ${idFields.address && d.currentAddress ? `<div><strong>Address:</strong> ${d.currentAddress}</div>` : ""}
            </div>
          </div>
        `;
      })
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Staff ID Cards</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { font-family: Arial, sans-serif; margin: 0; padding: 10px; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
            .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; min-height: 290px; box-sizing: border-box; text-align: center; background-color: #fff; page-break-inside: avoid; }
            .card-head { background: rgba(255,255,255,0.88); padding: 6px; border-radius: 6px; margin-bottom: 10px; }
            .school { font-weight: 700; font-size: 12px; }
            .addr { font-size: 9.5px; color: #475569; }
            .photo-wrap { margin: 8px 0; }
            .name { font-weight: 700; margin-top: 4px; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; }
            .desig { font-size: 11px; font-weight: 600; color: #f05a28; margin: 4px 0 8px; background: rgba(255,255,255,0.85); display: inline-block; padding: 1px 8px; border-radius: 4px; }
            .details { text-align: left; background: rgba(255,255,255,0.9); padding: 8px; border-radius: 6px; line-height: 1.5; }
            @media print { * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body><div class="grid">${cardsHtml}</div></body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handlePrintExperienceCertificate = (row) => {
    const d = row.data || {};
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print certificate.");
      return;
    }
    const schoolName = authUser?.school_name || authUser?.name || "SCHOOL";
    const schoolAddress = authUser?.address || "";
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Experience Certificate - ${d.name || ""}</title>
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
              This is to certify that <strong>${d.name || "-"}</strong>
              ${d.fatherName ? ` (S/o / D/o / W/o <strong>${d.fatherName}</strong>)` : ""},
              Employee Username <strong>${d.username || "-"}</strong>,
              has worked with <strong>${schoolName}</strong> as
              <strong>${d.designation || d.staffRole || "Staff"}</strong>
              ${d.department ? ` in the <strong>${d.department}</strong> department` : ""}
              ${d.dateOfJoining ? ` since <strong>${d.dateOfJoining}</strong>` : ""}.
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
            <ArrowUpward sx={{ fontSize: 13, color: PRIMARY }} />
          ) : (
            <ArrowDownward sx={{ fontSize: 13, color: PRIMARY }} />
          )
        ) : (
          <UnfoldMore sx={{ fontSize: 13, color: "#bfbfbf" }} />
        )}
      </Stack>
    );
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#eff6ff", minHeight: "100%", ...PAGE_SX }}>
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

      <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">
          Home
        </MuiLink>
        <Typography color="inherit" fontSize={13}>
          Human Resource
        </Typography>
        <Typography color="text.primary" fontSize={13}>
          Manage Staff
        </Typography>
      </Breadcrumbs>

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
      <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            mb={2}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography sx={{ color: PRIMARY, fontWeight: 600, fontSize: 13.5 }}>
                Staff database
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Description sx={{ fontSize: 13.5 }} />}
                disabled={displayedRows.length === 0}
                onClick={() =>
                  exportCsv(displayedRows, EXCEL_COLUMNS.map((c) => c.key))
                }
                sx={{
                  textTransform: "none",
                  fontSize: 12,
                  color: "#16a34a",
                  borderColor: "#86efac",
                  height: 28,
                }}
              >
                Export
              </Button>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="contained"
                onClick={handleToggleViewStatus}
                sx={{
                  bgcolor: PRIMARY,
                  "&:hover": { bgcolor: PRIMARY_HOVER },
                  textTransform: "uppercase",
                  fontWeight: 600,
                  fontSize: 12,
                  boxShadow: "none",
                }}
              >
                {viewStatus === "Active" ? "Show inactive" : "Show active"}
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/school/hr/add-staff")}
                sx={{
                  bgcolor: PRIMARY,
                  "&:hover": { bgcolor: PRIMARY_HOVER },
                  textTransform: "uppercase",
                  fontWeight: 600,
                  fontSize: 12,
                  boxShadow: "none",
                }}
              >
                Add staff
              </Button>
            </Stack>
          </Stack>

          {/* Filter Row */}
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 1.5,
              mb: 1.5,
            }}
          >
            <FormControl size="small">
              <Select
                displayEmpty
                value={filters.role}
                onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
                sx={{ height: 36, fontSize: 13, color: filters.role ? "inherit" : "#9ca3af" }}
              >
                <MenuItem value="">Role</MenuItem>
                {(addStaffOptions?.staffRoles || []).map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              placeholder="Username"
              value={filters.username}
              onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
            />

            <TextField
              size="small"
              placeholder="Search Name/Number/Desig"
              value={filters.search}
              onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: PRIMARY,
                "&:hover": { bgcolor: PRIMARY_HOVER },
                height: 36,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 13,
                boxShadow: "none",
              }}
            >
              Search
            </Button>
          </Box>

          {/* Collapsible ID Card Settings */}
          <Box sx={{ mb: 2, borderRadius: 0.5, overflow: "hidden", border: "1px solid #ececec" }}>
            <Box
              onClick={() => setIdSettingsOpen((o) => !o)}
              sx={{
                background: "linear-gradient(90deg, #7c3aed, #db2777)",
                color: "#fff",
                px: 2,
                py: 1.1,
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              {idSettingsOpen ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
              <BadgeIcon fontSize="small" />
              <span>ID Card Settings</span>
            </Box>

            <Collapse in={idSettingsOpen}>
              <Box sx={{ p: 2, bgcolor: "#fff" }}>
                <Typography fontSize={12.5} fontWeight={600} mb={1}>
                  Background Design:
                </Typography>
                <Stack direction="row" spacing={1.25} flexWrap="wrap" mb={2}>
                  {ID_BG_PRESETS.map((preset) => (
                    <Box
                      key={preset.id}
                      onClick={() => setIdPreset(preset.id)}
                      sx={{
                        width: 52,
                        height: 70,
                        borderRadius: 0.5,
                        background: preset.bg,
                        cursor: "pointer",
                        border:
                          idPreset === preset.id
                            ? `2.5px solid #2563eb`
                            : "1px solid #d1d5db",
                      }}
                    />
                  ))}
                  <Box
                    onClick={() => bgUploadRef.current?.click()}
                    sx={{
                      width: 52,
                      height: 70,
                      borderRadius: 0.5,
                      border: "1px dashed #9ca3af",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      bgcolor: "#f8fafc",
                      fontSize: 11,
                      color: "#4b5563",
                    }}
                  >
                    <UploadIcon fontSize="small" />
                    <span>Upload</span>
                  </Box>
                </Stack>

                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={customizeFont}
                      onChange={(e) => setCustomizeFont(e.target.checked)}
                    />
                  }
                  label={<Typography fontSize={12.5}>Customize Font Color & Size</Typography>}
                />

                {customizeFont && (
                  <Stack direction="row" spacing={2} alignItems="center" my={1}>
                    <Typography fontSize={12}>Font Color:</Typography>
                    <input
                      type="color"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                    />
                  </Stack>
                )}

                <Typography fontSize={12.5} fontWeight={600} mt={1.5} mb={0.5}>
                  Fields to Show:
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                    gap: 0.5,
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
                        />
                      }
                      label={<Typography fontSize={12}>{label}</Typography>}
                    />
                  ))}
                </Box>

                <Typography fontSize={12.5} fontWeight={600} mb={0.75}>
                  Size Controls:
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap" mb={2}>
                  {[
                    ["photo", "Photo Size (%)"],
                    ["name", "Name Size (%)"],
                    ["detail", "Detail Text Size (%)"],
                    ["idNo", "ID No. Size (%)"],
                  ].map(([key, label]) => (
                    <Box key={key} sx={{ width: 120 }}>
                      <Typography fontSize={11.5} color="text.secondary" mb={0.25}>
                        {label}
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={idSizes[key]}
                        onChange={(e) =>
                          setIdSizes((p) => ({ ...p, [key]: Number(e.target.value) || 100 }))
                        }
                      />
                    </Box>
                  ))}
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Visibility fontSize="small" />}
                    onClick={() => setIdPreviewOpen(true)}
                    disabled={selectedRows.length === 0}
                    sx={{
                      bgcolor: PRIMARY,
                      "&:hover": { bgcolor: PRIMARY_HOVER },
                      textTransform: "none",
                    }}
                  >
                    Generate Preview
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<PrintIcon fontSize="small" />}
                    onClick={handlePrintIdCards}
                    disabled={selectedRows.length === 0}
                    sx={{
                      bgcolor: PRIMARY,
                      "&:hover": { bgcolor: PRIMARY_HOVER },
                      textTransform: "none",
                    }}
                  >
                    Print ID Card
                  </Button>
                  <Typography fontSize={12.5} color="#16a34a" fontWeight={500}>
                    Selected {selectedRows.length} staff
                  </Typography>
                </Stack>
              </Box>
            </Collapse>
          </Box>

          {/* Bulk Action Buttons */}
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" mb={2}>
            <Button
              variant="contained"
              disabled={selectedRows.length === 0}
              onClick={handlePrintStaffList}
              sx={{
                bgcolor: selectedRows.length > 0 ? "#2563eb" : "#e5e7eb",
                color: selectedRows.length > 0 ? "#fff" : "#9ca3af",
                "&:hover": { bgcolor: "#2563eb" },
                textTransform: "none",
                fontSize: 12.5,
                boxShadow: "none",
              }}
            >
              Print
            </Button>
            <Button
              variant="contained"
              disabled={selectedRows.length === 0}
              onClick={() =>
                exportCsv(selectedRows, EXCEL_COLUMNS.map((c) => c.key))
              }
              sx={{
                bgcolor: selectedRows.length > 0 ? "#059669" : "#e5e7eb",
                color: selectedRows.length > 0 ? "#fff" : "#9ca3af",
                "&:hover": { bgcolor: "#059669" },
                textTransform: "none",
                fontSize: 12.5,
                boxShadow: "none",
              }}
            >
              Export to Excel
            </Button>
            <Button
              variant="contained"
              disabled={selectedRows.length === 0}
              onClick={() => setCustomExcelDialog(true)}
              sx={{
                bgcolor: selectedRows.length > 0 ? "#7c3aed" : "#e5e7eb",
                color: selectedRows.length > 0 ? "#fff" : "#9ca3af",
                "&:hover": { bgcolor: "#7c3aed" },
                textTransform: "none",
                fontSize: 12.5,
                boxShadow: "none",
              }}
            >
              Custom Select for Excel
            </Button>
            {selectedRows.length > 0 && (
              <Typography fontSize={12.5} color="text.secondary">
                Selected {selectedRows.length} items
              </Typography>
            )}
          </Stack>

          {/* Staff Table */}
          <TableContainer sx={{ maxHeight: "65vh", border: "1px solid #ececec", borderRadius: 0.5 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      disabled={displayedRows.length === 0}
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(e) => handleToggleAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>S.no</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Photo</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Username</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Name", "name")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Gender</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Staff Role</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Contact</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Whats App</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Designation", "designation")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Emp No.", "employeeNo")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Aadhaar No.</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Biometric Id", "biometricId")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Biometric Shift</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={17} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY }} />
                    </TableCell>
                  </TableRow>
                ) : !hasSearched || displayedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={17} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                      <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                      <Typography fontSize={12}>Nothing to show. Choose filters and press Search.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayedRows.map((row, idx) => {
                    const d = row.data || {};
                    const checked = selectedIds.includes(row._id);
                    const isActive = (row.status || "Active") === "Active";
                    return (
                      <TableRow
                        key={row._id}
                        hover
                        selected={checked}
                        sx={{ "& td": { fontSize: 12, py: 0.9, whiteSpace: "nowrap" } }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={checked}
                            onChange={() => handleToggleRow(row._id)}
                          />
                        </TableCell>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <Stack alignItems="center" spacing={0.25}>
                            <Avatar
                              src={d.photo || undefined}
                              sx={{ width: 32, height: 32, fontSize: 13 }}
                            >
                              {(d.name || "S").charAt(0)}
                            </Avatar>
                            <Typography
                              onClick={() => handlePhotoClick(row._id)}
                              sx={{
                                color: PRIMARY,
                                fontSize: 11,
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {d.photo ? "Change" : "Upload"}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{d.username || "-"}</TableCell>
                        <TableCell>{d.name || "-"}</TableCell>
                        <TableCell>{d.gender || "-"}</TableCell>
                        <TableCell>{d.staffRole || "-"}</TableCell>
                        <TableCell>{d.contactNumber || "-"}</TableCell>
                        <TableCell>{d.whatsappNumber || "-"}</TableCell>
                        <TableCell>{d.department || "-"}</TableCell>
                        <TableCell>{d.designation || "-"}</TableCell>
                        <TableCell>{d.employeeNo || ""}</TableCell>
                        <TableCell>{d.aadhaarNo || ""}</TableCell>
                        <TableCell>{d.biometricId || ""}</TableCell>
                        <TableCell>{d.biometricShift || ""}</TableCell>
                        <TableCell>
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
                              "& .MuiSwitch-switchBase.Mui-checked": { color: PRIMARY },
                              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                bgcolor: PRIMARY,
                              },
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75}>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() =>
                                setProfileView({ open: true, mode: "edit", record: row })
                              }
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#2563eb",
                                borderColor: "#bfdbfe",
                                bgcolor: "#eff6ff",
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() =>
                                setPasswordDialog({ open: true, record: row, password: "" })
                              }
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#7c3aed",
                                borderColor: "#ddd6fe",
                                bgcolor: "#f5f3ff",
                              }}
                            >
                              Manage Password
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() =>
                                setProfileView({ open: true, mode: "view", record: row })
                              }
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#0891b2",
                                borderColor: "#a5f3fc",
                                bgcolor: "#ecfeff",
                              }}
                            >
                              View
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handlePrintExperienceCertificate(row)}
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#b45309",
                                borderColor: "#fde68a",
                                bgcolor: "#fffbeb",
                              }}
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
        </CardContent>
      </Card>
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
            sx={{ bgcolor: PRIMARY, "&:hover": { bgcolor: PRIMARY_HOVER } }}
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
          <Stack>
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
                  />
                }
                label={<Typography fontSize={13}>{col.label}</Typography>}
              />
            ))}
          </Stack>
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
            sx={{ bgcolor: PRIMARY, "&:hover": { bgcolor: PRIMARY_HOVER } }}
          >
            Export
          </Button>
        </DialogActions>
      </Dialog>

      {/* ID Card Preview Dialog */}
      <Dialog
        sx={DIALOG_SX}
        open={idPreviewOpen}
        onClose={() => setIdPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontWeight={600}>ID Card Preview ({selectedRows.length} Staff)</Typography>
          <IconButton size="small" onClick={() => setIdPreviewOpen(false)}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, justifyContent: "center" }}>
            {selectedRows.map((row) => {
              const d = row.data || {};
              const presetObj =
                ID_BG_PRESETS.find((p) => p.id === idPreset) || ID_BG_PRESETS[0];
              return (
                <Box
                  key={row._id}
                  sx={{
                    width: 220,
                    p: 1.5,
                    borderRadius: 0.5,
                    border: "1px solid #cbd5e1",
                    textAlign: "center",
                    background:
                      idPreset === "custom" && customIdBg
                        ? `url(${customIdBg}) center/cover`
                        : presetObj.bg,
                    color: customizeFont ? fontColor : "#111827",
                  }}
                >
                  <Box sx={{ bgcolor: "rgba(255,255,255,0.9)", p: 0.75, borderRadius: 0.5, mb: 1 }}>
                    <Typography fontSize={12} fontWeight={700}>
                      {authUser?.school_name || authUser?.name || "SCHOOL"}
                    </Typography>
                  </Box>
                  <Avatar
                    src={d.photo || undefined}
                    sx={{
                      width: 64 * (idSizes.photo / 100),
                      height: 64 * (idSizes.photo / 100),
                      mx: "auto",
                      mb: 1,
                    }}
                  >
                    {(d.name || "S").charAt(0)}
                  </Avatar>
                  {idFields.name && (
                    <Typography
                      fontWeight={700}
                      fontSize={13 * (idSizes.name / 100)}
                      sx={{ bgcolor: "rgba(255,255,255,0.85)", borderRadius: 0.5, px: 1 }}
                    >
                      {d.name}
                    </Typography>
                  )}
                  {idFields.designation && (
                    <Typography fontSize={11} color={PRIMARY} fontWeight={600} my={0.5}>
                      {d.designation || d.staffRole}
                    </Typography>
                  )}
                  <Box
                    sx={{
                      textAlign: "left",
                      bgcolor: "rgba(255,255,255,0.9)",
                      p: 1,
                      borderRadius: 0.5,
                      fontSize: 11 * (idSizes.detail / 100),
                    }}
                  >
                    {idFields.idNo && <div>ID: {d.username}</div>}
                    {idFields.fatherName && d.fatherName && <div>F/H: {d.fatherName}</div>}
                    {idFields.contact && d.contactNumber && <div>Ph: {d.contactNumber}</div>}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIdPreviewOpen(false)}>Close</Button>
          <Button
            variant="contained"
            onClick={handlePrintIdCards}
            sx={{ bgcolor: PRIMARY, "&:hover": { bgcolor: PRIMARY_HOVER } }}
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
          onClose={() => {
            setLocalError("");
            dispatch(clearHumanResourceNotice());
          }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}