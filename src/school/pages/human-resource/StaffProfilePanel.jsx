import React, { useMemo, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Select,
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
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  DeleteOutline,
  Upload as UploadIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { updateHumanResource } from "../../../state/humanResourceSlice";

const PRIMARY = "#db2777";
const PRIMARY_HOVER = "#be185d";

const GENDER_OPTIONS = ["Male", "Female", "Others"];
const BLOOD_GROUP_OPTIONS = [
  "A Positive(A+)",
  "B Positive(B+)",
  "O Positive(O+)",
  "AB Positive(AB+)",
  "A Negative(A-)",
  "B Negative(B-)",
  "O Negative(O-)",
  "AB Negative(AB-)",
];
const MARITAL_STATUS_OPTIONS = ["Un-married", "Married"];

const FieldLabel = ({ label, required = false }) => (
  <Typography fontSize={12.5} fontWeight={500} color="#374151" mb={0.5}>
    {required && (
      <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
        *
      </Box>
    )}
    {label}
  </Typography>
);

const PAGE_SX = {
  "& .MuiCard-root": { borderRadius: "4px", borderTop: "3px solid #db2777", boxShadow: "0 2px 10px rgba(15,23,42,0.07)" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: "all .18s ease" },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12, backgroundColor: "#fff" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#db2777" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #db277722" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#db2777" },
  "& .MuiTableContainer-root": { borderRadius: "3px" },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiTableHead-root .MuiTableCell-root": { backgroundColor: "#db2777", color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
  "& .MuiTableHead-root svg, & .MuiTableHead-root .MuiCheckbox-root": { color: "#fff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fdf2f8" },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "4px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "& .MuiBreadcrumbs-root, & .MuiBreadcrumbs-root .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: "4px", borderTop: "4px solid #db2777" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#db2777" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 },
};

export default function StaffProfilePanel({
  record,
  mode = "edit", // "edit" | "view"
  onBack,
  onSaved,
}) {
  const dispatch = useDispatch();
  const { addStaffOptions, saving } = useSelector((state) => state.humanResource);
  const readOnly = mode === "view";

  const d = record?.data || {};
  const splitName = useMemo(() => {
    const full = String(d.name || "").trim();
    if (!full) return { first: "", last: "" };
    const parts = full.split(/\s+/);
    if (parts.length === 1) return { first: parts[0], last: "" };
    return { first: parts.slice(0, -1).join(" "), last: parts[parts.length - 1] };
  }, [d.name]);

  const [tab, setTab] = useState(0);
  const [form, setForm] = useState({
    username: d.username || "",
    firstName: d.firstName || splitName.first,
    lastName: d.lastName || splitName.last,
    email: d.email || "",
    contactNumber: d.contactNumber || "",
    whatsappNumber: d.whatsappNumber || "",
    biometricId: d.biometricId || "",
    biometricShift: d.biometricShift || "",
    gender: d.gender || "",
    dateOfBirth: d.dateOfBirth || "",
    bloodGroup: d.bloodGroup || "",
    staffRole: d.staffRole || "",
    department: d.department || "",
    designation: d.designation || "",
    dateOfJoining: d.dateOfJoining || "",
    employeeNo: d.employeeNo || "",
    aadhaarNo: d.aadhaarNo || "",
    qualification: d.qualification || "",
    workExperience: d.workExperience || "",
    permanentAddress: d.permanentAddress || "",
    currentAddress: d.currentAddress || "",
    fatherName: d.fatherName || "",
    motherName: d.motherName || "",
    maritalStatus: d.maritalStatus || "",
    spouseName: d.spouseName || "",
    emergencyContact: d.emergencyContact || "",
    epfNo: d.epfNo || "",
    basicSalary: d.basicSalary ?? "",
    payrollType: d.payrollType || "",
  });

  const [bankForm, setBankForm] = useState({
    bankName: d.bankDetails?.bankName || "",
    accountHolderName: d.bankDetails?.accountHolderName || d.name || "",
    accountNumber: d.bankDetails?.accountNumber || "",
    ifscCode: d.bankDetails?.ifscCode || "",
    branchName: d.bankDetails?.branchName || "",
    panNo: d.bankDetails?.panNo || "",
    upiId: d.bankDetails?.upiId || "",
  });

  const [documents, setDocuments] = useState(Array.isArray(d.documents) ? d.documents : []);
  const [docTitle, setDocTitle] = useState("");
  const docFileRef = useRef(null);

  const [assignedClasses, setAssignedClasses] = useState(
    Array.isArray(d.assignedClasses) ? d.assignedClasses : []
  );
  const [assignClass, setAssignClass] = useState("");
  const [assignSubject, setAssignSubject] = useState("");

  const [attendanceLogs] = useState(
    Array.isArray(d.attendanceHistory) ? d.attendanceHistory : []
  );

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSaveStaffForm = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    const fullName = [form.firstName, form.lastName].filter(Boolean).join(" ").trim() || d.name || "";
    const payload = {
      ...d,
      ...form,
      name: fullName,
      basicSalary: form.basicSalary !== "" ? Number(form.basicSalary) : "",
    };
    const res = await dispatch(
      updateHumanResource({ resource: "manage-staff", id: record._id, data: payload })
    );
    if (!res.error && onSaved) onSaved(res.payload?.record);
  };

  const handleSaveBank = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    const payload = { ...d, bankDetails: bankForm };
    const res = await dispatch(
      updateHumanResource({ resource: "manage-staff", id: record._id, data: payload })
    );
    if (!res.error && onSaved) onSaved(res.payload?.record);
  };

  const handleUploadDoc = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || readOnly) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const nextDocs = [
        ...documents,
        {
          id: `${Date.now()}`,
          title: docTitle.trim() || file.name,
          fileName: file.name,
          dataUrl: String(reader.result || ""),
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
      ];
      setDocuments(nextDocs);
      setDocTitle("");
      const res = await dispatch(
        updateHumanResource({
          resource: "manage-staff",
          id: record._id,
          data: { ...d, documents: nextDocs },
        })
      );
      if (!res.error && onSaved) onSaved(res.payload?.record);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDoc = async (docId) => {
    if (readOnly) return;
    const nextDocs = documents.filter((doc) => doc.id !== docId);
    setDocuments(nextDocs);
    const res = await dispatch(
      updateHumanResource({
        resource: "manage-staff",
        id: record._id,
        data: { ...d, documents: nextDocs },
      })
    );
    if (!res.error && onSaved) onSaved(res.payload?.record);
  };

  const handleAddAssign = async () => {
    if (!assignClass || !assignSubject || readOnly) return;
    const nextList = [
      ...assignedClasses,
      { id: `${Date.now()}`, className: assignClass, subjectName: assignSubject },
    ];
    setAssignedClasses(nextList);
    setAssignClass("");
    setAssignSubject("");
    const res = await dispatch(
      updateHumanResource({
        resource: "manage-staff",
        id: record._id,
        data: { ...d, assignedClasses: nextList },
      })
    );
    if (!res.error && onSaved) onSaved(res.payload?.record);
  };

  const handleRemoveAssign = async (assignId) => {
    if (readOnly) return;
    const nextList = assignedClasses.filter((item) => item.id !== assignId);
    setAssignedClasses(nextList);
    const res = await dispatch(
      updateHumanResource({
        resource: "manage-staff",
        id: record._id,
        data: { ...d, assignedClasses: nextList },
      })
    );
    if (!res.error && onSaved) onSaved(res.payload?.record);
  };

  const renderSelect = (value, onChange, options, placeholder = "") => (
    <FormControl fullWidth size="small" disabled={readOnly}>
      <Select
        displayEmpty
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{ height: 36, fontSize: 13, bgcolor: "#fff" }}
      >
        <MenuItem value="">{placeholder || "Select"}</MenuItem>
        {(options || []).map((opt) => (
          <MenuItem key={opt} value={opt}>
            {opt}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Box sx={PAGE_SX}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        mb={2}
        spacing={1}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          TabIndicatorProps={{ sx: { bgcolor: PRIMARY } }}
          sx={{
            borderBottom: "1px solid #e5e7eb",
            "& .MuiTab-root": {
              fontSize: 12.5,
              fontWeight: 500,
              color: "#4b5563",
              minHeight: 40,
            },
            "& .Mui-selected": {
              color: `${PRIMARY} !important`,
              fontWeight: 600,
            },
          }}
        >
          <Tab label="STAFF FORM" />
          <Tab label="BANK FORM" />
          <Tab label="UPLOAD DOCUMENT" />
          <Tab label="ASSIGN CLASS AND SUBJECT" />
          <Tab label="ATTENDANCE REPORT" />
        </Tabs>

        <Button
          variant="outlined"
          size="small"
          startIcon={<ArrowBack />}
          onClick={onBack}
          sx={{ textTransform: "none", borderColor: "#d1d5db", color: "#374151" }}
        >
          Back
        </Button>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "260px 1fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Left Profile Summary Card */}
        <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
          <CardContent sx={{ p: 2, background: "linear-gradient(180deg, #fce7f3 0, #ede9fe 90px, #fff 90px)" }}>
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <Avatar
                src={d.photo || undefined}
                sx={{ width: 96, height: 96, fontSize: 32, bgcolor: "#e5e7eb", color: "#4b5563" }}
              >
                {(d.name || "S").charAt(0)}
              </Avatar>
            </Box>
            <Stack spacing={0.6} fontSize={12.5}>
              <Typography fontSize={12.5}>
                <strong>Name:</strong> {d.name || "-"}
              </Typography>
              <Typography fontSize={12.5}>
                <strong>Email:</strong> {d.email || "-"}
              </Typography>
              <Typography fontSize={12.5}>
                <strong>Contact:</strong> {d.contactNumber || "0"}
              </Typography>
              <Typography fontSize={12.5}>
                <strong>Department:</strong> {d.department || "None"}
              </Typography>
              <Typography fontSize={12.5}>
                <strong>Designation:</strong> {d.designation || "-"}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* Right Tab Content Card */}
        <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            {tab === 0 && (
              <Box component="form" onSubmit={handleSaveStaffForm}>
                <Typography sx={{ color: PRIMARY, fontWeight: 600, fontSize: 13.5, mb: 2.5 }}>
                  {readOnly ? "VIEW STAFF DATA" : "EDIT STAFF DATA"}
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Box>
                    <FieldLabel label="Username" required />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.username}
                      onChange={(e) => setField("username", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="First Name" required />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.firstName}
                      onChange={(e) => setField("firstName", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Last Name" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.lastName}
                      onChange={(e) => setField("lastName", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Email" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Contact Number" required />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.contactNumber}
                      onChange={(e) => setField("contactNumber", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Whatsapp Number" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.whatsappNumber}
                      onChange={(e) => setField("whatsappNumber", e.target.value)}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1.5fr" },
                    gap: 2,
                    mt: 2,
                  }}
                >
                  <Box>
                    <FieldLabel label="Biometric Id" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.biometricId}
                      onChange={(e) => setField("biometricId", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Biometric Shift" />
                    {renderSelect(
                      form.biometricShift,
                      (v) => setField("biometricShift", v),
                      addStaffOptions?.biometricShifts,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Gender" required />
                    {renderSelect(
                      form.gender,
                      (v) => setField("gender", v),
                      GENDER_OPTIONS,
                      ""
                    )}
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                    mt: 2,
                  }}
                >
                  <Box>
                    <FieldLabel label="Date Of Birth" />
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      disabled={readOnly}
                      value={form.dateOfBirth}
                      onChange={(e) => setField("dateOfBirth", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Blood Group" />
                    {renderSelect(
                      form.bloodGroup,
                      (v) => setField("bloodGroup", v),
                      BLOOD_GROUP_OPTIONS,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Staff Role" required />
                    {renderSelect(
                      form.staffRole,
                      (v) => setField("staffRole", v),
                      addStaffOptions?.staffRoles,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Department" />
                    {renderSelect(
                      form.department,
                      (v) => setField("department", v),
                      addStaffOptions?.departments,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Designation" required />
                    {renderSelect(
                      form.designation,
                      (v) => setField("designation", v),
                      addStaffOptions?.designations,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Date Of Joining" />
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      disabled={readOnly}
                      value={form.dateOfJoining}
                      onChange={(e) => setField("dateOfJoining", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Employee No." />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.employeeNo}
                      onChange={(e) => setField("employeeNo", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Aadhaar No." />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.aadhaarNo}
                      onChange={(e) => setField("aadhaarNo", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Qualification" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.qualification}
                      onChange={(e) => setField("qualification", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Work Experience" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.workExperience}
                      onChange={(e) => setField("workExperience", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Permanent Address" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.permanentAddress}
                      onChange={(e) => setField("permanentAddress", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Current Address" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.currentAddress}
                      onChange={(e) => setField("currentAddress", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Father Name" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.fatherName}
                      onChange={(e) => setField("fatherName", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Mother Name" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.motherName}
                      onChange={(e) => setField("motherName", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Marital Status" />
                    {renderSelect(
                      form.maritalStatus,
                      (v) => setField("maritalStatus", v),
                      MARITAL_STATUS_OPTIONS,
                      ""
                    )}
                  </Box>
                  <Box>
                    <FieldLabel label="Spouse Name" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.spouseName}
                      onChange={(e) => setField("spouseName", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Emergency Contact" />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.emergencyContact}
                      onChange={(e) => setField("emergencyContact", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="EPF No." />
                    <TextField
                      fullWidth
                      size="small"
                      disabled={readOnly}
                      value={form.epfNo}
                      onChange={(e) => setField("epfNo", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Basic Salary" />
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      disabled={readOnly}
                      value={form.basicSalary}
                      onChange={(e) => setField("basicSalary", e.target.value)}
                    />
                  </Box>
                  <Box>
                    <FieldLabel label="Pay Roll Type" />
                    {renderSelect(
                      form.payrollType,
                      (v) => setField("payrollType", v),
                      addStaffOptions?.payrollTypes,
                      ""
                    )}
                  </Box>
                </Box>

                {!readOnly && (
                  <>
                    <Divider sx={{ my: 2.5 }} />
                    <Stack direction="row" justifyContent="flex-end">
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={saving}
                        sx={{
                          bgcolor: PRIMARY,
                          "&:hover": { bgcolor: PRIMARY_HOVER },
                          textTransform: "none",
                          fontWeight: 600,
                          px: 3,
                        }}
                      >
                        {saving ? "Saving..." : "Update Staff"}
                      </Button>
                    </Stack>
                  </>
                )}
              </Box>
            )}

            {tab === 1 && (
              <Box component="form" onSubmit={handleSaveBank}>
                <Typography sx={{ color: "#059669", fontWeight: 600, fontSize: 13.5, mb: 2.5 }}>
                  BANK DETAILS
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  {[
                    ["bankName", "Bank Name"],
                    ["accountHolderName", "Account Holder Name"],
                    ["accountNumber", "Account Number"],
                    ["ifscCode", "IFSC Code"],
                    ["branchName", "Branch Name"],
                    ["panNo", "PAN No."],
                    ["upiId", "UPI ID"],
                  ].map(([key, label]) => (
                    <Box key={key}>
                      <FieldLabel label={label} />
                      <TextField
                        fullWidth
                        size="small"
                        disabled={readOnly}
                        value={bankForm[key]}
                        onChange={(e) => setBankForm((p) => ({ ...p, [key]: e.target.value }))}
                      />
                    </Box>
                  ))}
                </Box>
                {!readOnly && (
                  <Stack direction="row" justifyContent="flex-end" mt={3}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving}
                      sx={{
                        bgcolor: PRIMARY,
                        "&:hover": { bgcolor: PRIMARY_HOVER },
                        textTransform: "none",
                      }}
                    >
                      {saving ? "Saving..." : "Save Bank Details"}
                    </Button>
                  </Stack>
                )}
              </Box>
            )}

            {tab === 2 && (
              <Box>
                <Typography sx={{ color: "#2563eb", fontWeight: 600, fontSize: 13.5, mb: 2 }}>
                  UPLOAD DOCUMENT
                </Typography>
                <input
                  ref={docFileRef}
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleUploadDoc}
                />
                {!readOnly && (
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={2.5}>
                    <TextField
                      size="small"
                      placeholder="Document Title (e.g., Aadhaar, Degree)"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      sx={{ flex: 1 }}
                    />
                    <Button
                      variant="contained"
                      startIcon={<UploadIcon />}
                      onClick={() => docFileRef.current?.click()}
                      sx={{
                        bgcolor: PRIMARY,
                        "&:hover": { bgcolor: PRIMARY_HOVER },
                        textTransform: "none",
                      }}
                    >
                      Upload Document
                    </Button>
                  </Stack>
                )}

                <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#fafafa" }}>
                        <TableCell sx={{ fontWeight: 600 }}>S.No.</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>File Name</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Uploaded Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {documents.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#9ca3af" }}>
                            No documents uploaded
                          </TableCell>
                        </TableRow>
                      ) : (
                        documents.map((doc, i) => (
                          <TableRow key={doc.id || i}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell>{doc.title}</TableCell>
                            <TableCell>{doc.fileName}</TableCell>
                            <TableCell>{doc.uploadedAt || "-"}</TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1}>
                                {doc.dataUrl && (
                                  <Button
                                    size="small"
                                    href={doc.dataUrl}
                                    download={doc.fileName || "document"}
                                    sx={{ textTransform: "none", fontSize: 12 }}
                                  >
                                    Download
                                  </Button>
                                )}
                                {!readOnly && (
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleRemoveDoc(doc.id)}
                                  >
                                    <DeleteOutline fontSize="small" />
                                  </IconButton>
                                )}
                              </Stack>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {tab === 3 && (
              <Box>
                <Typography sx={{ color: "#7c3aed", fontWeight: 600, fontSize: 13.5, mb: 2 }}>
                  ASSIGN CLASS AND SUBJECT
                </Typography>
                {!readOnly && (
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={2.5}>
                    <FormControl size="small" sx={{ flex: 1 }}>
                      <Select
                        displayEmpty
                        value={assignClass}
                        onChange={(e) => setAssignClass(e.target.value)}
                      >
                        <MenuItem value="">Select Class</MenuItem>
                        {(addStaffOptions?.classes || []).map((cls) => (
                          <MenuItem key={cls} value={cls}>
                            {cls}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ flex: 1 }}>
                      <Select
                        displayEmpty
                        value={assignSubject}
                        onChange={(e) => setAssignSubject(e.target.value)}
                      >
                        <MenuItem value="">Select Subject</MenuItem>
                        {(addStaffOptions?.subjects || []).map((sub) => (
                          <MenuItem key={sub} value={sub}>
                            {sub}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      variant="contained"
                      onClick={handleAddAssign}
                      disabled={!assignClass || !assignSubject}
                      sx={{
                        bgcolor: PRIMARY,
                        "&:hover": { bgcolor: PRIMARY_HOVER },
                        textTransform: "none",
                      }}
                    >
                      Assign
                    </Button>
                  </Stack>
                )}

                <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#fafafa" }}>
                        <TableCell sx={{ fontWeight: 600 }}>S.No.</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Class</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Subject</TableCell>
                        {!readOnly && <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {assignedClasses.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={readOnly ? 3 : 4}
                            align="center"
                            sx={{ py: 4, color: "#9ca3af" }}
                          >
                            No classes assigned
                          </TableCell>
                        </TableRow>
                      ) : (
                        assignedClasses.map((item, i) => (
                          <TableRow key={item.id || i}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell>{item.className}</TableCell>
                            <TableCell>{item.subjectName}</TableCell>
                            {!readOnly && (
                              <TableCell>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveAssign(item.id)}
                                >
                                  <DeleteOutline fontSize="small" />
                                </IconButton>
                              </TableCell>
                            )}
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {tab === 4 && (
              <Box>
                <Typography sx={{ color: "#ea580c", fontWeight: 600, fontSize: 13.5, mb: 2 }}>
                  ATTENDANCE REPORT
                </Typography>
                <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#fafafa" }}>
                        <TableCell sx={{ fontWeight: 600 }}>S.No.</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>In Time</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Out Time</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {attendanceLogs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#9ca3af" }}>
                            No attendance records found
                          </TableCell>
                        </TableRow>
                      ) : (
                        attendanceLogs.map((log, i) => (
                          <TableRow key={i}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell>{log.date || "-"}</TableCell>
                            <TableCell>{log.status || "-"}</TableCell>
                            <TableCell>{log.inTime || "-"}</TableCell>
                            <TableCell>{log.outTime || "-"}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}