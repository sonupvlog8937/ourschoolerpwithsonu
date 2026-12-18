import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Accordion, AccordionDetails, AccordionSummary, Button, Dialog,
  DialogActions, DialogContent, DialogTitle, FormControl, Grid,
  IconButton, InputAdornment, InputLabel, MenuItem, Select, Snackbar,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, ExpandMore, Search } from "@mui/icons-material";
import {
  fetchStudentRegistrations, createStudentRegistration,
  updateStudentRegistration, updateStudentRegistrationStatus,
  deleteStudentRegistration, clearMessages,
  selectStudentRegistrationState,
} from "../../../state/activityStudentRegistrationSlice";
import {
  fetchDropdownOptions, selectDropdownOptions,
} from "../../../state/studentAdmissionSlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  useActivitySnackbar,
} from "./activityUi";

const STATUSES = ["New", "Admitted", "Cancelled"];
const GENDERS = ["Male", "Female", "Other"];

const currentSession = () => {
  const now = new Date();
  const y = now.getFullYear();
  const start = now.getMonth() >= 3 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
};

const EMPTY_FORM = {
  // Child
  childName: "", dob: "", gender: "", nationality: "", address: "",
  bloodGroup: "", aadharNo: "", languagesSpoken: "", pinCode: "",
  lastClassAttended: "", specialNeeds: "", medicalHistory: "", aboutChild: "",
  // Parents
  fatherName: "", motherName: "", mobile: "", presentSchool: "",
  currentClass: "", section: "",
  // Parent details (serialized to JSON)
  fatherQualification: "", fatherOccupation: "", fatherEmployer: "",
  fatherAddress: "", fatherContact: "", fatherEmail: "",
  motherQualification: "", motherOccupation: "", motherEmployer: "",
  motherAddress: "", motherContact: "", motherEmail: "",
  // Guardian + emergency
  guardianName: "", guardianPhone: "", guardianRelation: "", email: "",
  emergencyName: "", emergencyRelation: "", emergencyPhone: "",
  // Preferences / fee
  vanFacility: "", mealPreference: "", schoolShift: "",
  registrationFee: "", paymentMethod: "", feeDate: "",
};

const optLabel = (o) =>
  typeof o === "string" ? o : o?.name || o?.className || o?.label || "";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const MEAL_PREFERENCES = ["Veg", "Non-Veg", "Jain", "Other"];
const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Bank Transfer", "Other"];
const DOC_TYPES = [
  { key: "birthCertificate", label: "Birth Certificate" },
  { key: "familyPhoto", label: "Family Photograph" },
  { key: "adoptionCertificate", label: "Adoption Certificate (if required)" },
];

/** Build FormData payload — nested objects sent as JSON strings, files appended. */
const buildPayload = (form, photoFile, docFiles) => {
  const fd = new FormData();
  const scalarKeys = [
    "childName", "dob", "gender", "nationality", "address",
    "bloodGroup", "aadharNo", "languagesSpoken", "pinCode", "lastClassAttended",
    "specialNeeds", "medicalHistory", "aboutChild",
    "fatherName", "motherName", "mobile", "presentSchool",
    "currentClass", "section", "registrationFee",
    "vanFacility", "mealPreference", "schoolShift", "paymentMethod", "feeDate",
  ];
  scalarKeys.forEach((k) => {
    if (form[k] !== undefined && form[k] !== null) fd.append(k, String(form[k]));
  });
  fd.append("parentsInfo", JSON.stringify({
    father: {
      qualification: form.fatherQualification || "",
      occupation: form.fatherOccupation || "",
      employer: form.fatherEmployer || "",
      address: form.fatherAddress || "",
      contact: form.fatherContact || "",
      email: form.fatherEmail || "",
    },
    mother: {
      qualification: form.motherQualification || "",
      occupation: form.motherOccupation || "",
      employer: form.motherEmployer || "",
      address: form.motherAddress || "",
      contact: form.motherContact || "",
      email: form.motherEmail || "",
    },
  }));
  fd.append("guardianInfo", JSON.stringify({
    name: form.guardianName || "",
    phone: form.guardianPhone || "",
    relation: form.guardianRelation || "",
    email: form.email || "",
  }));
  fd.append("emergencyInfo", JSON.stringify({
    name: form.emergencyName || "",
    relation: form.emergencyRelation || "",
    phone: form.emergencyPhone || "",
  }));
  if (photoFile) fd.append("photo", photoFile);
  DOC_TYPES.forEach(({ key }) => {
    if (docFiles[key]) fd.append(key, docFiles[key]);
  });
  return fd;
};

export default function StudentRegistration() {
  const dispatch = useDispatch();
  const { studentRegistrations, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectStudentRegistrationState);
  const dropdownOptions = useSelector(selectDropdownOptions);

  const session = currentSession();
  const [filters, setFilters] = useState({
    status: "", search: "", session, page: 1, limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [docFiles, setDocFiles] = useState({});

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchStudentRegistrations(filters));
  }, [dispatch, filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { dispatch(fetchDropdownOptions()); }, [dispatch]);

  const setFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" || key === "limit" ? value : 1 }));

  const handleSearch = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilter("search", value), 400);
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setPhotoFile(null);
    setPhotoPreview("");
    setDocFiles({});
    setDialogOpen(true);
  };

  const handleDoc = (key) => (e) => {
    const file = e.target.files?.[0];
    if (file) setDocFiles((prev) => ({ ...prev, [key]: file }));
  };

  const openEdit = (row) => {
    setEditing(row);
    const pi = typeof row.parentsInfo === "string" ? JSON.parse(row.parentsInfo || "{}") : (row.parentsInfo || {});
    const gi = typeof row.guardianInfo === "string" ? JSON.parse(row.guardianInfo || "{}") : (row.guardianInfo || {});
    const ei = typeof row.emergencyInfo === "string" ? JSON.parse(row.emergencyInfo || "{}") : (row.emergencyInfo || {});
    const pf = pi.father || {};
    const pm = pi.mother || {};
    setForm({
      ...EMPTY_FORM,
      childName: row.childName || row.studentName || row.name || "",
      dob: row.dob ? String(row.dob).slice(0, 10) : "",
      gender: row.gender || "",
      nationality: row.nationality || "",
      address: row.address || "",
      bloodGroup: row.bloodGroup || "",
      aadharNo: row.aadharNo || "",
      languagesSpoken: row.languagesSpoken || "",
      pinCode: row.pinCode || "",
      lastClassAttended: row.lastClassAttended || "",
      specialNeeds: row.specialNeeds || "",
      medicalHistory: row.medicalHistory || "",
      aboutChild: row.aboutChild || "",
      fatherName: row.fatherName || "",
      motherName: row.motherName || "",
      mobile: row.mobile || row.phone || "",
      presentSchool: row.presentSchool || "",
      currentClass: row.currentClass || row.className || "",
      section: row.section || "",
      registrationFee: row.registrationFee ?? row.feeAmount ?? "",
      fatherQualification: pf.qualification || "",
      fatherOccupation: pf.occupation || "",
      fatherEmployer: pf.employer || "",
      fatherAddress: pf.address || "",
      fatherContact: pf.contact || "",
      fatherEmail: pf.email || "",
      motherQualification: pm.qualification || "",
      motherOccupation: pm.occupation || "",
      motherEmployer: pm.employer || "",
      motherAddress: pm.address || "",
      motherContact: pm.contact || "",
      motherEmail: pm.email || "",
      guardianName: gi.name || "",
      guardianPhone: gi.phone || "",
      guardianRelation: gi.relation || "",
      email: gi.email || row.email || "",
      emergencyName: ei.name || "",
      emergencyRelation: ei.relation || "",
      emergencyPhone: ei.phone || "",
      vanFacility: row.vanFacility || "",
      mealPreference: row.mealPreference || "",
      schoolShift: row.schoolShift || "",
      paymentMethod: row.paymentMethod || "",
      feeDate: row.feeDate ? String(row.feeDate).slice(0, 10) : "",
    });
    setPhotoFile(null);
    setPhotoPreview(row.photo || row.photoUrl || "");
    setDocFiles({});
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.childName.trim()) return;
    const payload = buildPayload(form, photoFile, docFiles);
    const result = editing
      ? await dispatch(updateStudentRegistration({ id: editing._id, data: payload }))
      : await dispatch(createStudentRegistration(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const setStatus = async (row, status) => {
    await dispatch(updateStudentRegistrationStatus({ id: row._id, action: "status", data: { status } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this registration?")) return;
    await dispatch(deleteStudentRegistration(id));
    load();
  };

  const childName = (row) => row.childName || row.studentName || row.name || "—";

  const statEntries = stats
    ? Object.entries(stats).filter(([, v]) => typeof v === "number")
    : [];

  return (
    <ActivityPage
      title="Student Registration"
      subtitle="Register new students for the current session"
      action={<AddButton label="Register Student" onClick={openAdd} />}
    >
      {statEntries.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          {statEntries.slice(0, 6).map(([key, value]) => (
            <Typography key={key} variant="caption"
              sx={{
                px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 700,
                border: "1px solid", borderColor: "divider", color: "text.secondary",
              }}>
              {String(key).replace(/([A-Z])/g, " $1")}: {value}
            </Typography>
          ))}
        </Stack>
      )}

      <FilterBar>
        <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search name, father, mobile…"
          value={searchInput} onChange={(e) => handleSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Session</InputLabel>
          <Select label="Session" value={filters.session}
            onChange={(e) => setFilter("session", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value={session}>{session}</MenuItem>
            <MenuItem value={`${Number(session.split("-")[0]) - 1}-${String(Number(session.split("-")[0]) % 100).padStart(2, "0")}`}>
              {`${Number(session.split("-")[0]) - 1}-${String(Number(session.split("-")[0]) % 100).padStart(2, "0")}`}
            </MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Reg No</TableCell>
            <TableCell>Child Name</TableCell>
            <TableCell>Father</TableCell>
            <TableCell>Mother</TableCell>
            <TableCell>Mobile</TableCell>
            <TableCell>Gender</TableCell>
            <TableCell>Class</TableCell>
            <TableCell>Fee</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={11}
            loading={loading && studentRegistrations.length === 0}
            empty={!loading && studentRegistrations.length === 0}
          />
          {studentRegistrations.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.regNo || row.registrationNo || "—"}</TableCell>
              <TableCell>{childName(row)}</TableCell>
              <TableCell>{row.fatherName || "—"}</TableCell>
              <TableCell>{row.motherName || "—"}</TableCell>
              <TableCell>{row.mobile || row.phone || "—"}</TableCell>
              <TableCell>{row.gender || "—"}</TableCell>
              <TableCell>{[row.currentClass || row.className, row.section].filter(Boolean).join(" / ") || "—"}</TableCell>
              <TableCell>{row.registrationFee ?? row.feeAmount ?? row.fee ?? "—"}</TableCell>
              <TableCell><StatusChip status={row.status} /></TableCell>
              <TableCell align="right">
                {row.status !== "Admitted" && row.status !== "Cancelled" && (
                  <Tooltip title="Admit">
                    <IconButton size="small" color="success"
                      onClick={() => setStatus(row, "Admitted")}>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>Admit</Typography>
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Edit">
                  <IconButton size="small" color="primary" onClick={() => openEdit(row)}>
                    <Edit fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" color="error" onClick={() => handleDelete(row._id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination.pages > 1 && (
        <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2 }}>
          <Button size="small" disabled={pagination.page <= 1}
            onClick={() => setFilter("page", pagination.page - 1)}>Previous</Button>
          <Typography variant="body2" sx={{ alignSelf: "center" }}>
            Page {pagination.page} of {pagination.pages} ({pagination.total} records)
          </Typography>
          <Button size="small" disabled={pagination.page >= pagination.pages}
            onClick={() => setFilter("page", pagination.page + 1)}>Next</Button>
        </Stack>
      )}

      {/* Registration dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit Registration" : "Register Student"}</DialogTitle>
        <DialogContent dividers>
          {/* Child details */}
          <Typography variant="subtitle2" color="error.main" fontWeight={700} sx={{ mb: 1 }}>
            Child Details
          </Typography>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Child Name" required value={form.childName}
                onChange={(e) => setForm({ ...form, childName: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Date of Birth" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Gender</InputLabel>
                <Select label="Gender" value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {GENDERS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Nationality" value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Address" value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Blood Group</InputLabel>
                <Select label="Blood Group" value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {BLOOD_GROUPS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Aadhar No" value={form.aadharNo}
                onChange={(e) => setForm({ ...form, aadharNo: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Pin Code" value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Languages Spoken" value={form.languagesSpoken}
                onChange={(e) => setForm({ ...form, languagesSpoken: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Last Class Attended" value={form.lastClassAttended}
                onChange={(e) => setForm({ ...form, lastClassAttended: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Any special learning needs" multiline minRows={2}
                value={form.specialNeeds}
                onChange={(e) => setForm({ ...form, specialNeeds: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Any medical history the school should be aware of" multiline minRows={2}
                value={form.medicalHistory}
                onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Describe your child" multiline minRows={2}
                value={form.aboutChild}
                onChange={(e) => setForm({ ...form, aboutChild: e.target.value })} />
            </Grid>
          </Grid>

          {/* Parents */}
          <Typography variant="subtitle2" color="error.main" fontWeight={700} sx={{ mb: 1 }}>
            Parents Details
          </Typography>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Father Name" value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Mother Name" value={form.motherName}
                onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Mobile" value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Present School" value={form.presentSchool}
                onChange={(e) => setForm({ ...form, presentSchool: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Current Class</InputLabel>
                <Select label="Current Class" value={form.currentClass}
                  onChange={(e) => setForm({ ...form, currentClass: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {(dropdownOptions.classes || []).map((c) => (
                    <MenuItem key={optLabel(c)} value={optLabel(c)}>{optLabel(c)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Section</InputLabel>
                <Select label="Section" value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {(dropdownOptions.sections || []).map((s) => (
                    <MenuItem key={optLabel(s)} value={optLabel(s)}>{optLabel(s)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Registration Fee" type="number" value={form.registrationFee}
                onChange={(e) => setForm({ ...form, registrationFee: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Payment Method</InputLabel>
                <Select label="Payment Method" value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {PAYMENT_METHODS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Fee Date" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.feeDate}
                onChange={(e) => setForm({ ...form, feeDate: e.target.value })} />
            </Grid>
          </Grid>

          {/* Photo */}
          <Typography variant="subtitle2" color="error.main" fontWeight={700} sx={{ mb: 1 }}>
            Photo
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
            {photoPreview && (
              <Box
                component="img" src={photoPreview} alt="preview"
                sx={{ width: 72, height: 72, objectFit: "cover", borderRadius: 1, border: "1px solid #ddd" }}
              />
            )}
            <Button variant="outlined" component="label" size="small">
              {photoPreview ? "Change Photo" : "Upload Photo"}
              <input hidden type="file" accept="image/*" onChange={handlePhoto} />
            </Button>
            {photoFile && (
              <Typography variant="caption" color="text.secondary">{photoFile.name}</Typography>
            )}
          </Stack>

          {/* Collapsible extra info */}
          <Accordion disableGutters sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle2" fontWeight={700}>Parents Detailed Info</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={1.5}>
                {[
                  ["fatherQualification", "Father's Qualification"],
                  ["fatherOccupation", "Father's Occupation"],
                  ["fatherEmployer", "Father's Employer"],
                  ["fatherAddress", "Father's Address (Business/Office)"],
                  ["fatherContact", "Father's Contact No"],
                  ["fatherEmail", "Father's Email ID"],
                  ["motherQualification", "Mother's Qualification"],
                  ["motherOccupation", "Mother's Occupation"],
                  ["motherEmployer", "Mother's Employer"],
                  ["motherAddress", "Mother's Address (Business/Office)"],
                  ["motherContact", "Mother's Contact No"],
                  ["motherEmail", "Mother's Email ID"],
                ].map(([key, label]) => (
                  <Grid item xs={12} sm={6} key={key}>
                    <TextField fullWidth size="small" label={label} value={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion disableGutters sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle2" fontWeight={700}>Guardian & Emergency Contact</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Guardian's Name" value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Relationship with child" value={form.guardianRelation}
                    onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Guardian Mobile" value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Guardian Email" type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Emergency Contact Name" value={form.emergencyName}
                    onChange={(e) => setForm({ ...form, emergencyName: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Relationship" value={form.emergencyRelation}
                    onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Emergency Contact No" value={form.emergencyPhone}
                    onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion disableGutters sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle2" fontWeight={700}>Transport & Preferences</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Opt for van facility? (Yes/No)" value={form.vanFacility}
                    onChange={(e) => setForm({ ...form, vanFacility: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Meal Preference</InputLabel>
                    <Select label="Meal Preference" value={form.mealPreference}
                      onChange={(e) => setForm({ ...form, mealPreference: e.target.value })}>
                      <MenuItem value="">—</MenuItem>
                      {MEAL_PREFERENCES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="School Shift" value={form.schoolShift}
                    onChange={(e) => setForm({ ...form, schoolShift: e.target.value })} />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion disableGutters sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle2" fontWeight={700}>Document Uploads</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1.5}>
                {DOC_TYPES.map(({ key, label }) => (
                  <Stack key={key} direction="row" spacing={1.5} alignItems="center">
                    <Button variant="outlined" component="label" size="small">
                      {docFiles[key] ? docFiles[key].name : `Upload ${label}`}
                      <input hidden type="file" accept="image/*,.pdf" onChange={handleDoc(key)} />
                    </Button>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                  </Stack>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.childName.trim()}>
            {editing ? "Update" : "Register"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
