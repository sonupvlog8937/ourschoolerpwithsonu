import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Popover,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";
import PrintIcon from "@mui/icons-material/Print";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchStudentRegistrations,
  createStudentRegistration,
  updateStudentRegistration,
  updateStudentRegistrationStatus,
  deleteStudentRegistration,
  sendRegistrationMessage,
  clearMessages,
  selectStudentRegistrationState,
} from "../../../state/activityStudentRegistrationSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const toDateInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toISOString().slice(0, 10);
};

const EMPTY_V1 = {
  childName: "",
  gender: "",
  dob: new Date().toISOString().slice(0, 10),
  bloodGroup: "",
  nationality: "",
  aadharNo: "",
  languagesSpoken: "",
  address: "",
  city: "",
  pinCode: "",
  presentSchool: "",
  lastClassAttended: "",
  specialNeeds: "",
  medicalHistory: "",
  aboutChild: "",
  motherName: "",
  motherQualification: "",
  motherOccupation: "",
  motherOrg: "",
  motherOfficeAddress: "",
  motherContact: "",
  motherEmail: "",
  fatherName: "",
  fatherQualification: "",
  fatherOccupation: "",
  fatherOrg: "",
  fatherOfficeAddress: "",
  fatherContact: "",
  fatherEmail: "",
  parentsSeparated: "No",
  custodyOfChild: "",
  childAdopted: "No",
  guardianName: "",
  guardianRelation: "",
  guardianMobile: "",
  guardianEmail: "",
  commPhoneType: "Father",
  commPhone: "",
  commWhatsappType: "Father",
  commWhatsapp: "",
  commEmailType: "Father",
  commEmail: "",
  emergencyContact: "",
  emergencyRelation: "",
  vanFacility: "",
  mealPreference: "",
  schoolShift: "",
};

const EMPTY_V2 = {
  childName: "",
  currentClass: "",
  fatherName: "",
  motherName: "",
  mobile: "",
  caste: "",
  religion: "",
  gender: "",
  nationality: "",
  address: "",
  registrationFee: "",
  session: "",
  feeDate: "",
};

function StudentRegistration() {
  const dispatch = useDispatch();
  const { studentRegistrations = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectStudentRegistrationState);

  const classes = Array.isArray(stats?.classes) ? stats.classes : [];
  const genders = Array.isArray(stats?.genders) ? stats.genders : [];
  const sessions = Array.isArray(stats?.sessions) ? stats.sessions : [];
  const religions = Array.isArray(stats?.religions) ? stats.religions : [];
  const shifts = Array.isArray(stats?.shifts) ? stats.shifts : [];

  const [mode, setMode] = useState("list"); // "list" | "v1" | "v2"
  const [editing, setEditing] = useState(null);
  const [v1, setV1] = useState(EMPTY_V1);
  const [v2, setV2] = useState(EMPTY_V2);
  const [files, setFiles] = useState({
    photo: null,
    birthCertificate: null,
    familyPhoto: null,
    vaccinationCard: null,
    adoptionCertificate: null,
  });

  // List filters
  const [showInactive, setShowInactive] = useState(false);
  const [statusTab, setStatusTab] = useState("New"); // "New" | "Admitted"
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [colName, setColName] = useState("");
  const [colClass, setColClass] = useState("");
  const [colFather, setColFather] = useState("");
  const [colRegNo, setColRegNo] = useState("");
  const [colSearchAnchor, setColSearchAnchor] = useState({ el: null, field: "" });

  // Selection + Message
  const [selectedIds, setSelectedIds] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchStudentRegistrations({
        active: showInactive ? "false" : "true",
        status: statusTab,
        session: sessionFilter,
        from,
        to,
        name: colName,
        className: colClass,
        fatherName: colFather,
        registrationNo: colRegNo,
        limit: 1000,
      })
    );
  }, [dispatch, showInactive, statusTab, sessionFilter, from, to, colName, colClass, colFather, colRegNo]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearMessages());
      load();
    }
  }, [successMsg, dispatch, load]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearMessages());
    }
  }, [error, dispatch]);

  const openV1 = () => {
    setEditing(null);
    setV1(EMPTY_V1);
    setFiles({ photo: null, birthCertificate: null, familyPhoto: null, vaccinationCard: null, adoptionCertificate: null });
    setMode("v1");
  };

  const openV2 = () => {
    setEditing(null);
    setV2({ ...EMPTY_V2, session: sessions[0] || "" });
    setMode("v2");
  };

  const openEdit = (row) => {
    setEditing(row);
    const pi = row.parentsInfo || {};
    const gi = row.guardianInfo || {};
    const ei = row.emergencyInfo || {};
    setV1({
      ...EMPTY_V1,
      childName: row.childName || "",
      gender: row.gender || "",
      dob: toDateInput(row.dob) || new Date().toISOString().slice(0, 10),
      bloodGroup: row.bloodGroup || "",
      nationality: row.nationality || "",
      aadharNo: row.aadharNo || "",
      languagesSpoken: row.languagesSpoken || "",
      address: row.address || "",
      city: row.city || "",
      pinCode: row.pinCode || "",
      presentSchool: row.presentSchool || "",
      lastClassAttended: row.lastClassAttended || "",
      specialNeeds: row.specialNeeds || "",
      medicalHistory: row.medicalHistory || "",
      aboutChild: row.aboutChild || "",
      motherName: row.motherName || "",
      motherQualification: pi.motherQualification || "",
      motherOccupation: pi.motherOccupation || "",
      motherOrg: pi.motherOrg || "",
      motherOfficeAddress: pi.motherOfficeAddress || "",
      motherContact: pi.motherContact || "",
      motherEmail: pi.motherEmail || "",
      fatherName: row.fatherName || "",
      fatherQualification: pi.fatherQualification || "",
      fatherOccupation: pi.fatherOccupation || "",
      fatherOrg: pi.fatherOrg || "",
      fatherOfficeAddress: pi.fatherOfficeAddress || "",
      fatherContact: row.mobile || pi.fatherContact || "",
      fatherEmail: pi.fatherEmail || "",
      parentsSeparated: pi.parentsSeparated || "No",
      custodyOfChild: pi.custodyOfChild || "",
      childAdopted: pi.childAdopted || "No",
      guardianName: gi.guardianName || "",
      guardianRelation: gi.guardianRelation || "",
      guardianMobile: gi.guardianMobile || "",
      guardianEmail: gi.guardianEmail || "",
      commPhoneType: ei.commPhoneType || "Father",
      commPhone: ei.commPhone || row.mobile || "",
      commWhatsappType: ei.commWhatsappType || "Father",
      commWhatsapp: ei.commWhatsapp || "",
      commEmailType: ei.commEmailType || "Father",
      commEmail: ei.commEmail || "",
      emergencyContact: ei.emergencyContact || "",
      emergencyRelation: ei.emergencyRelation || "",
      vanFacility: row.vanFacility || "",
      mealPreference: row.mealPreference || "",
      schoolShift: row.schoolShift || "",
    });
    setMode("v1");
  };

  const handleSubmitV1 = async (e) => {
    e.preventDefault();
    if (!v1.childName.trim()) {
      setToast({ open: true, severity: "warning", text: "Child's Name is required" });
      return;
    }

    const fd = new FormData();
    fd.append("childName", v1.childName.trim());
    if (v1.gender) fd.append("gender", v1.gender);
    if (v1.dob) fd.append("dob", v1.dob);
    fd.append("bloodGroup", v1.bloodGroup);
    fd.append("nationality", v1.nationality || "Indian");
    fd.append("aadharNo", v1.aadharNo);
    fd.append("languagesSpoken", v1.languagesSpoken);
    fd.append("address", v1.address);
    fd.append("city", v1.city);
    fd.append("pinCode", v1.pinCode);
    fd.append("presentSchool", v1.presentSchool);
    fd.append("lastClassAttended", v1.lastClassAttended);
    fd.append("specialNeeds", v1.specialNeeds);
    fd.append("medicalHistory", v1.medicalHistory);
    fd.append("aboutChild", v1.aboutChild);
    fd.append("motherName", v1.motherName.trim());
    fd.append("fatherName", v1.fatherName.trim());
    fd.append("mobile", v1.commPhone.trim() || v1.fatherContact.trim() || v1.motherContact.trim());
    fd.append("vanFacility", v1.vanFacility);
    fd.append("mealPreference", v1.mealPreference);
    fd.append("schoolShift", v1.schoolShift);

    fd.append(
      "parentsInfo",
      JSON.stringify({
        motherQualification: v1.motherQualification,
        motherOccupation: v1.motherOccupation,
        motherOrg: v1.motherOrg,
        motherOfficeAddress: v1.motherOfficeAddress,
        motherContact: v1.motherContact,
        motherEmail: v1.motherEmail,
        fatherQualification: v1.fatherQualification,
        fatherOccupation: v1.fatherOccupation,
        fatherOrg: v1.fatherOrg,
        fatherOfficeAddress: v1.fatherOfficeAddress,
        fatherContact: v1.fatherContact,
        fatherEmail: v1.fatherEmail,
        parentsSeparated: v1.parentsSeparated,
        custodyOfChild: v1.custodyOfChild,
        childAdopted: v1.childAdopted,
      })
    );
    fd.append(
      "guardianInfo",
      JSON.stringify({
        guardianName: v1.guardianName,
        guardianRelation: v1.guardianRelation,
        guardianMobile: v1.guardianMobile,
        guardianEmail: v1.guardianEmail,
      })
    );
    fd.append(
      "emergencyInfo",
      JSON.stringify({
        commPhoneType: v1.commPhoneType,
        commPhone: v1.commPhone,
        commWhatsappType: v1.commWhatsappType,
        commWhatsapp: v1.commWhatsapp,
        commEmailType: v1.commEmailType,
        commEmail: v1.commEmail,
        emergencyContact: v1.emergencyContact,
        emergencyRelation: v1.emergencyRelation,
      })
    );

    if (files.photo) fd.append("photo", files.photo);
    if (files.birthCertificate) fd.append("birthCertificate", files.birthCertificate);
    if (files.familyPhoto) fd.append("familyPhoto", files.familyPhoto);
    if (files.vaccinationCard) fd.append("vaccinationCard", files.vaccinationCard);
    if (files.adoptionCertificate) fd.append("adoptionCertificate", files.adoptionCertificate);

    const res = editing
      ? await dispatch(updateStudentRegistration({ id: editing._id, data: fd }))
      : await dispatch(createStudentRegistration(fd));

    if (!res.error) {
      setMode("list");
      setEditing(null);
    }
  };

  const handleSubmitV2 = async (e) => {
    e.preventDefault();
    if (!v2.childName.trim() || !v2.currentClass || !v2.gender || !v2.nationality.trim() || !v2.session) {
      setToast({
        open: true,
        severity: "warning",
        text: "Please fill Name, Select Class, Gender, Nationality, and Session",
      });
      return;
    }
    const res = await dispatch(
      createStudentRegistration({
        childName: v2.childName.trim(),
        currentClass: v2.currentClass,
        fatherName: v2.fatherName.trim(),
        motherName: v2.motherName.trim(),
        mobile: v2.mobile.trim(),
        caste: v2.caste.trim(),
        religion: v2.religion,
        gender: v2.gender,
        nationality: v2.nationality.trim(),
        address: v2.address.trim(),
        registrationFee: Number(v2.registrationFee) || 0,
        session: v2.session,
        feeDate: v2.feeDate || null,
      })
    );
    if (!res.error) {
      setMode("list");
    }
  };

  const handleSendMessage = async () => {
    if (!selectedIds.length || !messageText.trim()) return;
    setSendingMsg(true);
    try {
      const res = await dispatch(sendRegistrationMessage({ ids: selectedIds, message: messageText.trim() })).unwrap();
      setToast({ open: true, severity: "success", text: res?.message || "Message sent" });
      setMessageText("");
      setSelectedIds([]);
    } catch (err) {
      setToast({ open: true, severity: "error", text: err || "Failed to send message" });
    } finally {
      setSendingMsg(false);
    }
  };

  const handleExportExcel = () => {
    const source = selectedIds.length
      ? studentRegistrations.filter((r) => selectedIds.includes(r._id))
      : studentRegistrations;
    const rows = source.map((r, idx) => ({
      "S.no": idx + 1,
      Name: r.childName || "",
      Class: r.currentClass || "",
      "Father Name": r.fatherName || "",
      "Mother Name": r.motherName || "",
      "Mobile No.": r.mobile || "",
      Gender: r.gender || "",
      Date: fmtDate(r.feeDate || r.createdAt),
      "Registration Fee": r.registrationFee ?? 0,
      "Registration No.": r.registrationNo ?? "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Registrations");
    XLSX.writeFile(wb, "student-registrations.xlsx");
  };

  const handlePrint = () => window.print();

  const allSelected = studentRegistrations.length > 0 && selectedIds.length === studentRegistrations.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < studentRegistrations.length;

  const getColVal = (f) => (f === "name" ? colName : f === "class" ? colClass : f === "father" ? colFather : colRegNo);
  const setColVal = (f, v) => {
    if (f === "name") setColName(v);
    else if (f === "class") setColClass(v);
    else if (f === "father") setColFather(v);
    else setColRegNo(v);
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
      }}
    >
      {mode === "v1" && (
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmitV1}
          sx={{
            p: { xs: 2, md: 3.5 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 3 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {editing ? "EDIT REGISTERED STUDENT" : "REGISTER STUDENT"}
            </Typography>
            <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => setMode("list")} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
              Back to List
            </Button>
          </Box>

          {/* Child Info */}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Child&apos;s Name</Typography>
              <TextField size="small" fullWidth value={v1.childName} onChange={(e) => setV1({ ...v1, childName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Gender</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v1.gender} onChange={(e) => setV1({ ...v1, gender: e.target.value })}>
                  <MenuItem value="" disabled>Gender</MenuItem>
                  {genders.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Date of Birth</Typography>
              <TextField type="date" size="small" fullWidth value={v1.dob} onChange={(e) => setV1({ ...v1, dob: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Blood Group</Typography>
              <TextField size="small" fullWidth value={v1.bloodGroup} onChange={(e) => setV1({ ...v1, bloodGroup: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Nationality</Typography>
              <TextField size="small" fullWidth value={v1.nationality} onChange={(e) => setV1({ ...v1, nationality: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Aadhar Card no. of the Child</Typography>
              <TextField size="small" fullWidth value={v1.aadharNo} onChange={(e) => setV1({ ...v1, aadharNo: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Language/s spoken at home</Typography>
              <TextField size="small" fullWidth value={v1.languagesSpoken} onChange={(e) => setV1({ ...v1, languagesSpoken: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Present Address</Typography>
              <TextField multiline rows={2} fullWidth value={v1.address} onChange={(e) => setV1({ ...v1, address: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>City</Typography>
              <TextField size="small" fullWidth value={v1.city} onChange={(e) => setV1({ ...v1, city: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Pin Code</Typography>
              <TextField size="small" fullWidth value={v1.pinCode} onChange={(e) => setV1({ ...v1, pinCode: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Present School (If any)</Typography>
              <TextField size="small" fullWidth value={v1.presentSchool} onChange={(e) => setV1({ ...v1, presentSchool: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Last class attendend</Typography>
              <TextField size="small" fullWidth value={v1.lastClassAttended} onChange={(e) => setV1({ ...v1, lastClassAttended: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Any special learning needs</Typography>
              <TextField multiline rows={2} fullWidth value={v1.specialNeeds} onChange={(e) => setV1({ ...v1, specialNeeds: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Any medical history TVELC should be aware of?</Typography>
              <TextField multiline rows={2} fullWidth value={v1.medicalHistory} onChange={(e) => setV1({ ...v1, medicalHistory: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Please write a few words to describe your child</Typography>
              <TextField multiline rows={2} fullWidth value={v1.aboutChild} onChange={(e) => setV1({ ...v1, aboutChild: e.target.value })} />
            </Box>
          </Box>

          {/* Mother Information */}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: "underline", color: "#4f46e5", mb: 2 }}>
            Mother Information
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mother&apos;s Name</Typography>
              <TextField size="small" fullWidth value={v1.motherName} onChange={(e) => setV1({ ...v1, motherName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mother&apos;s Qualification</Typography>
              <TextField size="small" fullWidth value={v1.motherQualification} onChange={(e) => setV1({ ...v1, motherQualification: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mother&apos;s Occupation</Typography>
              <TextField size="small" fullWidth value={v1.motherOccupation} onChange={(e) => setV1({ ...v1, motherOccupation: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Name of Organization/Employer</Typography>
              <TextField size="small" fullWidth value={v1.motherOrg} onChange={(e) => setV1({ ...v1, motherOrg: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Address (Business/Office)</Typography>
              <TextField multiline rows={2} fullWidth value={v1.motherOfficeAddress} onChange={(e) => setV1({ ...v1, motherOfficeAddress: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mother&apos;s Contact No</Typography>
              <TextField size="small" fullWidth value={v1.motherContact} onChange={(e) => setV1({ ...v1, motherContact: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mother&apos;s Email Id</Typography>
              <TextField type="email" size="small" fullWidth value={v1.motherEmail} onChange={(e) => setV1({ ...v1, motherEmail: e.target.value })} />
            </Box>
          </Box>

          {/* Father Information */}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: "underline", color: "#4f46e5", mb: 2 }}>
            Father Information
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Father&apos;s Name</Typography>
              <TextField size="small" fullWidth value={v1.fatherName} onChange={(e) => setV1({ ...v1, fatherName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Father&apos;s Qualification</Typography>
              <TextField size="small" fullWidth value={v1.fatherQualification} onChange={(e) => setV1({ ...v1, fatherQualification: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Father&apos;s Occupation</Typography>
              <TextField size="small" fullWidth value={v1.fatherOccupation} onChange={(e) => setV1({ ...v1, fatherOccupation: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Name of Organization/Employer</Typography>
              <TextField size="small" fullWidth value={v1.fatherOrg} onChange={(e) => setV1({ ...v1, fatherOrg: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Address (Business/Office)</Typography>
              <TextField multiline rows={2} fullWidth value={v1.fatherOfficeAddress} onChange={(e) => setV1({ ...v1, fatherOfficeAddress: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Father&apos;s Contact No</Typography>
              <TextField size="small" fullWidth value={v1.fatherContact} onChange={(e) => setV1({ ...v1, fatherContact: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Father&apos;s Email Id</Typography>
              <TextField type="email" size="small" fullWidth value={v1.fatherEmail} onChange={(e) => setV1({ ...v1, fatherEmail: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Are parents seperated /divorced?</Typography>
              <FormControl fullWidth size="small">
                <Select value={v1.parentsSeparated} onChange={(e) => setV1({ ...v1, parentsSeparated: e.target.value })}>
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>If divorced, who has custody of the child?</Typography>
              <TextField size="small" fullWidth value={v1.custodyOfChild} onChange={(e) => setV1({ ...v1, custodyOfChild: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Is the child adopted?</Typography>
              <FormControl fullWidth size="small">
                <Select value={v1.childAdopted} onChange={(e) => setV1({ ...v1, childAdopted: e.target.value })}>
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Guardian Information */}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: "underline", color: "#4f46e5", mb: 2 }}>
            Guardian Information
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Guardian&apos;s Name</Typography>
              <TextField size="small" fullWidth value={v1.guardianName} onChange={(e) => setV1({ ...v1, guardianName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Relationship with child</Typography>
              <TextField size="small" fullWidth value={v1.guardianRelation} onChange={(e) => setV1({ ...v1, guardianRelation: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Mobile Number</Typography>
              <TextField size="small" fullWidth value={v1.guardianMobile} onChange={(e) => setV1({ ...v1, guardianMobile: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Email Id</Typography>
              <TextField type="email" size="small" fullWidth value={v1.guardianEmail} onChange={(e) => setV1({ ...v1, guardianEmail: e.target.value })} />
            </Box>
          </Box>

          {/* Mode of Communication */}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: "underline", color: "#4f46e5", mb: 0.5 }}>
            Mode of Communication
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
            Kindly mark your Primary Contact for each of the following:
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}><span style={{ color: "#ef4444" }}>* </span>Phone Number</Typography>
              <RadioGroup row value={v1.commPhoneType} onChange={(e) => setV1({ ...v1, commPhoneType: e.target.value })}>
                <FormControlLabel value="Father" control={<Radio size="small" />} label="Father" />
                <FormControlLabel value="Mother" control={<Radio size="small" />} label="Mother" />
                <FormControlLabel value="Local Guardian" control={<Radio size="small" />} label="Local Guardian" />
              </RadioGroup>
              <TextField size="small" fullWidth placeholder="Enter Phone Number" value={v1.commPhone} onChange={(e) => setV1({ ...v1, commPhone: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}><span style={{ color: "#ef4444" }}>* </span>Whatsapp Number</Typography>
              <RadioGroup row value={v1.commWhatsappType} onChange={(e) => setV1({ ...v1, commWhatsappType: e.target.value })}>
                <FormControlLabel value="Father" control={<Radio size="small" />} label="Father" />
                <FormControlLabel value="Mother" control={<Radio size="small" />} label="Mother" />
                <FormControlLabel value="Local Guardian" control={<Radio size="small" />} label="Local Guardian" />
              </RadioGroup>
              <TextField size="small" fullWidth placeholder="Enter Whatsapp Number" value={v1.commWhatsapp} onChange={(e) => setV1({ ...v1, commWhatsapp: e.target.value })} />
            </Box>
            <Box sx={{ gridColumn: { md: "1 / -1" }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, alignItems: "end" }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}><span style={{ color: "#ef4444" }}>* </span>Email</Typography>
                <RadioGroup row value={v1.commEmailType} onChange={(e) => setV1({ ...v1, commEmailType: e.target.value })}>
                  <FormControlLabel value="Father" control={<Radio size="small" />} label="Father" />
                  <FormControlLabel value="Mother" control={<Radio size="small" />} label="Mother" />
                  <FormControlLabel value="Local Guardian" control={<Radio size="small" />} label="Local Guardian" />
                </RadioGroup>
              </Box>
              <TextField type="email" size="small" fullWidth placeholder="Enter Email Id" value={v1.commEmail} onChange={(e) => setV1({ ...v1, commEmail: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Emergency Contact No.</Typography>
              <TextField size="small" fullWidth value={v1.emergencyContact} onChange={(e) => setV1({ ...v1, emergencyContact: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Relationship with the child(Emergency Contact)</Typography>
              <TextField size="small" fullWidth value={v1.emergencyRelation} onChange={(e) => setV1({ ...v1, emergencyRelation: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Do you wish to opt for van facility</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v1.vanFacility} onChange={(e) => setV1({ ...v1, vanFacility: e.target.value })}>
                  <MenuItem value="">Select</MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                  <MenuItem value="No">No</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Meal Preference</Typography>
              <TextField size="small" fullWidth value={v1.mealPreference} onChange={(e) => setV1({ ...v1, mealPreference: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>School Shift</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v1.schoolShift} onChange={(e) => setV1({ ...v1, schoolShift: e.target.value })}>
                  <MenuItem value="">Select Shift</MenuItem>
                  {shifts.map((sh) => <MenuItem key={sh} value={sh}>{sh}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Uploads */}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: "underline", color: "#4f46e5", mb: 0.5 }}>
            Uploads
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
            Upload below mentioned documents of the child
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
            {[
              { key: "photo", label: "Upload passport size photo" },
              { key: "birthCertificate", label: "Upload birth certificate" },
              { key: "familyPhoto", label: "Family photograph" },
              { key: "vaccinationCard", label: "Vaccination schedule card" },
              { key: "adoptionCertificate", label: "Adoption certificate/paper(If Required)" },
            ].map((u) => (
              <Box key={u.key}>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>{u.label}</Typography>
                <Button variant="outlined" component="label" fullWidth sx={{ justifyContent: "flex-start", textTransform: "none", borderColor: "#cbd5e1", color: "#334155" }}>
                  {files[u.key]?.name || "Choose File"}
                  <input type="file" hidden onChange={(e) => setFiles({ ...files, [u.key]: e.target.files?.[0] || null })} />
                </Button>
              </Box>
            ))}
          </Box>

          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="contained" disabled={submitLoading} sx={{ px: 4, borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              {submitLoading ? "Submitting..." : "Submit"}
            </Button>
          </Box>
        </Paper>
      )}

      {mode === "v2" && (
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmitV2}
          sx={{
            p: { xs: 2, md: 3.5 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 3 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              REGISTER STUDENT
            </Typography>
            <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => setMode("list")} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
              Back to List
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.25, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Name</Typography>
              <TextField size="small" fullWidth placeholder="Student Name" value={v2.childName} onChange={(e) => setV2({ ...v2, childName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Select Class</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v2.currentClass} onChange={(e) => setV2({ ...v2, currentClass: e.target.value })}>
                  <MenuItem value="" disabled>Class</MenuItem>
                  {classes.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Father Name</Typography>
              <TextField size="small" fullWidth placeholder="Father Name" value={v2.fatherName} onChange={(e) => setV2({ ...v2, fatherName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Mother Name</Typography>
              <TextField size="small" fullWidth placeholder="Mother Name" value={v2.motherName} onChange={(e) => setV2({ ...v2, motherName: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Mobile No.</Typography>
              <TextField size="small" fullWidth placeholder="Mobile No." value={v2.mobile} onChange={(e) => setV2({ ...v2, mobile: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Caste</Typography>
              <TextField size="small" fullWidth placeholder="Caste" value={v2.caste} onChange={(e) => setV2({ ...v2, caste: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Religion</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v2.religion} onChange={(e) => setV2({ ...v2, religion: e.target.value })}>
                  <MenuItem value="">Religion Name</MenuItem>
                  {religions.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Gender</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v2.gender} onChange={(e) => setV2({ ...v2, gender: e.target.value })}>
                  <MenuItem value="" disabled>Gender</MenuItem>
                  {genders.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Nationality</Typography>
              <TextField size="small" fullWidth placeholder="Nationality" value={v2.nationality} onChange={(e) => setV2({ ...v2, nationality: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Current Address</Typography>
              <TextField multiline rows={2} fullWidth value={v2.address} onChange={(e) => setV2({ ...v2, address: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Registration Fee Amount</Typography>
              <TextField type="number" size="small" fullWidth placeholder="Amount" value={v2.registrationFee} onChange={(e) => setV2({ ...v2, registrationFee: e.target.value })} />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}><span style={{ color: "#ef4444" }}>* </span>Session</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={v2.session} onChange={(e) => setV2({ ...v2, session: e.target.value })}>
                  <MenuItem value="" disabled>Session</MenuItem>
                  {sessions.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Date</Typography>
              <TextField type="date" size="small" fullWidth value={v2.feeDate} onChange={(e) => setV2({ ...v2, feeDate: e.target.value })} />
            </Box>
          </Box>

          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="contained" disabled={submitLoading} sx={{ px: 4, borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              {submitLoading ? "Submitting..." : "Submit"}
            </Button>
          </Box>
        </Paper>
      )}

      {mode === "list" && (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          {/* Header */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2.25, pb: 1.5, borderBottom: "2px solid #f1f5f9" }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: { xs: "1rem", md: "1.12rem" },
              }}
            >
              STUDENT REGISTRATION LIST
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                onClick={() => setShowInactive((p) => !p)}
                sx={{
                  borderRadius: "4px",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  background: showInactive ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                }}
              >
                {showInactive ? "ACTIVE" : "INACTIVE"}
              </Button>
              <Button variant="contained" onClick={openV1} sx={{ borderRadius: "4px", textTransform: "uppercase", fontWeight: 700, background: "linear-gradient(135deg, #f97316, #ec4899)" }}>
                REGISTER STUDENT V1
              </Button>
              <Button variant="contained" onClick={openV2} sx={{ borderRadius: "4px", textTransform: "uppercase", fontWeight: 700, background: "linear-gradient(135deg, #ec4899, #db2777)" }}>
                REGISTER STUDENT V2
              </Button>
            </Stack>
          </Box>

          {/* Filter Row */}
          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "auto 1fr 1fr" },
              gap: 1.75,
              alignItems: "center",
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.25, py: 0.5, borderRadius: "4px", border: "1px solid #cbd5e1", bgcolor: "#f8fafc" }}>
              <TextField type="date" size="small" variant="standard" value={from} onChange={(e) => setFrom(e.target.value)} InputProps={{ disableUnderline: true }} sx={{ width: 130 }} />
              <Typography sx={{ color: "#94a3b8", fontWeight: 700 }}>~</Typography>
              <TextField type="date" size="small" variant="standard" value={to} onChange={(e) => setTo(e.target.value)} InputProps={{ disableUnderline: true }} sx={{ width: 130 }} />
            </Box>

            <FormControl fullWidth size="small">
              <Select displayEmpty value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">All Sessions</MenuItem>
                {sessions.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>

            <Button type="submit" variant="contained" startIcon={<SearchIcon />} disabled={loading} sx={{ height: 40, borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              Search
            </Button>
          </Box>

          {/* Message Box */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>Message:</Typography>
            <TextField multiline rows={2} fullWidth placeholder="Write Message" value={messageText} onChange={(e) => setMessageText(e.target.value)} sx={{ mb: 1.25, "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }} />
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button variant="contained" startIcon={<SendIcon />} disabled={!selectedIds.length || !messageText.trim() || sendingMsg} onClick={handleSendMessage} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
                {sendingMsg ? "Sending..." : `Send Message${selectedIds.length ? ` (${selectedIds.length})` : ""}`}
              </Button>
              <Button variant="outlined" startIcon={<PrintIcon />} disabled={!studentRegistrations.length} onClick={handlePrint} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
                Print
              </Button>
              <Button variant="outlined" startIcon={<FileDownloadIcon />} disabled={!studentRegistrations.length} onClick={handleExportExcel} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#10b981", color: "#059669" }}>
                Export to Excel
              </Button>
            </Stack>
          </Box>

          {/* Tabs */}
          <Tabs value={statusTab} onChange={(_, v) => { setStatusTab(v); setSelectedIds([]); }} sx={{ mb: 2, borderBottom: "1px solid #e2e8f0" }}>
            <Tab value="New" label={`New Registrations (${stats?.new ?? 0})`} sx={{ textTransform: "none", fontWeight: 700 }} />
            <Tab value="Admitted" label={`Admitted (${stats?.admitted ?? 0})`} sx={{ textTransform: "none", fontWeight: 700 }} />
          </Tabs>

          {/* Table */}
          <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 1020 }}>
              <TableHead>
                <TableRow sx={{ background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)", "& th": { color: "#ffffff", fontWeight: 700, fontSize: "0.8rem", py: 1.35, borderBottom: "none", whiteSpace: "nowrap" } }}>
                  <TableCell padding="checkbox">
                    <Checkbox size="small" checked={allSelected} indeterminate={someSelected} onChange={(e) => setSelectedIds(e.target.checked ? studentRegistrations.map((r) => r._id) : [])} sx={{ color: "#ffffff" }} />
                  </TableCell>
                  <TableCell>S.no</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Name</span>
                      <IconButton size="small" onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "name" })} sx={{ color: colName ? "#fde047" : "#ffffff", p: 0.25 }}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Class</span>
                      <IconButton size="small" onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "class" })} sx={{ color: colClass ? "#fde047" : "#ffffff", p: 0.25 }}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Father Name</span>
                      <IconButton size="small" onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "father" })} sx={{ color: colFather ? "#fde047" : "#ffffff", p: 0.25 }}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>Mother Name</TableCell>
                  <TableCell>Mobile No.</TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Registration Fee</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Registration No.</span>
                      <IconButton size="small" onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "regNo" })} sx={{ color: colRegNo ? "#fde047" : "#ffffff", p: 0.25 }}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {studentRegistrations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading registrations..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  studentRegistrations.map((row, idx) => {
                    const checked = selectedIds.includes(row._id);
                    const isActive = row.active !== false;
                    return (
                      <TableRow key={row._id || idx} hover selected={checked} sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                        <TableCell padding="checkbox">
                          <Checkbox size="small" checked={checked} onChange={() => setSelectedIds((prev) => (prev.includes(row._id) ? prev.filter((id) => id !== row._id) : [...prev, row._id]))} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{row.childName}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.currentClass || "-"}</TableCell>
                        <TableCell>{row.fatherName || "-"}</TableCell>
                        <TableCell>{row.motherName || "-"}</TableCell>
                        <TableCell>{row.mobile || "-"}</TableCell>
                        <TableCell>{row.gender || "-"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.feeDate || row.createdAt)}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{row.registrationFee ?? 0}</TableCell>
                        <TableCell><Chip label={`#${row.registrationNo ?? idx + 1}`} size="small" sx={{ fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} /></TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            {row.status === "New" && (
                              <Tooltip title="Mark Admitted">
                                <IconButton size="small" onClick={() => dispatch(updateStudentRegistrationStatus({ id: row._id, action: "status", data: { status: "Admitted" } }))} sx={{ color: "#15803d", bgcolor: "#dcfce7" }}>
                                  <CheckCircleOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => openEdit(row)} sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isActive ? "Mark Inactive" : "Mark Active"}>
                              <IconButton size="small" onClick={() => dispatch(updateStudentRegistrationStatus({ id: row._id, action: "status", data: { active: !isActive } }))} sx={{ color: isActive ? "#ea580c" : "#059669" }}>
                                {isActive ? <ToggleOffIcon fontSize="small" /> : <ToggleOnIcon fontSize="small" />}
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => dispatch(deleteStudentRegistration(row._id))} sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}>
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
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
      )}

      {/* Column Search Popover */}
      <Popover open={Boolean(colSearchAnchor.el)} anchorEl={colSearchAnchor.el} onClose={() => setColSearchAnchor({ el: null, field: "" })} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Box sx={{ p: 1.5, width: 240 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder="Search..."
            value={getColVal(colSearchAnchor.field)}
            onChange={(e) => setColVal(colSearchAnchor.field, e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
        </Box>
      </Popover>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function StudentRegistrationPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <StudentRegistration {...props} />
    </ThemeProvider>
  );
}
