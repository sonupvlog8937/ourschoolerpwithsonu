import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearHumanResourceNotice,
  createHumanResource,
  fetchAddStaffOptions,
} from "../../../state/humanResourceSlice";
import { fetchAllMasterSettings } from "../../../state/masterConfigurationSlice";

const PRIMARY = "#7c3aed";
const PRIMARY_HOVER = "#6d28d9";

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

const initialForm = (username = "") => ({
  username,
  password: "",
  name: "",
  whatsappNumber: "",
  contactNumber: "",
  email: "",
  biometricId: "",
  biometricShift: "",
  gender: "",
  dateOfBirth: "",
  bloodGroup: "",
  staffRole: "",
  department: "",
  designation: "",
  dateOfJoining: "",
  employeeNo: "",
  aadhaarNo: "",
  qualification: "",
  workExperience: "",
  permanentAddress: "",
  currentAddress: "",
  fatherName: "",
  motherName: "",
  maritalStatus: "",
  spouseName: "",
  emergencyContact: "",
  epfNo: "",
  basicSalary: "",
  payrollType: "",
});

const FieldLabel = ({ label, required = false }) => (
  <Typography fontSize={12.5} fontWeight={500} color="#374151" mb={0.6}>
    {required && (
      <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
        *
      </Box>
    )}
    {label}
  </Typography>
);

const PAGE_SX = {
  "& .MuiCard-root": { borderRadius: "4px", borderTop: "3px solid #7c3aed", boxShadow: "0 2px 10px rgba(15,23,42,0.07)" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: "all .18s ease" },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12, backgroundColor: "#fff" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#7c3aed" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #7c3aed22" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#7c3aed" },
  "& .MuiTableContainer-root": { borderRadius: "3px" },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiTableHead-root .MuiTableCell-root": { backgroundColor: "#7c3aed", color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
  "& .MuiTableHead-root svg, & .MuiTableHead-root .MuiCheckbox-root": { color: "#fff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "4px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "& .MuiBreadcrumbs-root, & .MuiBreadcrumbs-root .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: "4px", borderTop: "4px solid #7c3aed" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#7c3aed" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 },
};

export default function AddStaff() {
  const dispatch = useDispatch();
  const { addStaffOptions, saving, error, success } = useSelector(
    (state) => state.humanResource
  );
  const allMasterSettings = useSelector(
    (state) => state.masterConfiguration.allSettings
  );

  const [form, setForm] = useState(() => initialForm(""));
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchAddStaffOptions());
    dispatch(fetchAllMasterSettings());

    const refreshShiftOptions = () => {
      dispatch(fetchAddStaffOptions());
      dispatch(fetchAllMasterSettings());
    };
    window.addEventListener("focus", refreshShiftOptions);
    return () => window.removeEventListener("focus", refreshShiftOptions);
  }, [dispatch]);

  const serverShiftOptions = Array.from(new Set([
    ...(allMasterSettings?.dynamicOptions?.shifts || []),
    ...(allMasterSettings?.modules?.["school-shifts"] || []).map(
      (shift) => shift.data?.shiftName || shift.name || shift.data?.name
    ),
  ].filter(Boolean)));

  const biometricShiftOptions = Array.from(new Set([
    ...(serverShiftOptions || []),
    ...(addStaffOptions?.biometricShifts || []),
  ].filter(Boolean)));

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) {
      setLocalError("Username is required.");
      return;
    }
    if (!form.password.trim()) {
      setLocalError("Password is required.");
      return;
    }
    if (form.password.trim().length < 4) {
      setLocalError("Password must be at least 4 characters.");
      return;
    }
    if (!form.name.trim()) {
      setLocalError("Name is required.");
      return;
    }
    if (!form.contactNumber.trim()) {
      setLocalError("Contact Number is required.");
      return;
    }
    if (!form.gender) {
      setLocalError("Gender is required.");
      return;
    }
    if (!form.staffRole) {
      setLocalError("Staff Role is required.");
      return;
    }
    if (!form.designation) {
      setLocalError("Designation is required.");
      return;
    }
    if (form.aadhaarNo.trim() && !/^\d{12}$/.test(form.aadhaarNo.trim())) {
      setLocalError("Aadhaar No. must be 12 digits.");
      return;
    }

    const res = await dispatch(
      createHumanResource({
        resource: "add-staff",
        data: {
          ...form,
          username: form.username.trim(),
          name: form.name.trim(),
          contactNumber: form.contactNumber.trim(),
          aadhaarNo: form.aadhaarNo.trim(),
          basicSalary: form.basicSalary ? Number(form.basicSalary) : "",
        },
      })
    );

    if (!res.error) {
      await dispatch(fetchAddStaffOptions());
      setForm(initialForm(""));
    }
  };

  const renderSelect = (value, onChange, options, placeholder = "") => (
    <FormControl fullWidth size="small">
      <Select
        displayEmpty
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          height: 36,
          fontSize: 13,
          color: value ? "inherit" : "#9ca3af",
          bgcolor: "#fff",
        }}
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
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f5f3ff", minHeight: "100%", ...PAGE_SX }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">
          Home
        </MuiLink>
        <Typography color="inherit" fontSize={13}>
          Human Resource
        </Typography>
        <Typography color="text.primary" fontSize={13}>
          Add Staff
        </Typography>
      </Breadcrumbs>

      <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", maxWidth: 1120, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 2, md: 3.5 } }}>
          <Typography sx={{ color: PRIMARY, fontWeight: 600, fontSize: 13.5, mb: 2.5 }}>
            Add staff
          </Typography>

          <Box component="form" onSubmit={handleSubmit} autoComplete="off">
            <Stack spacing={2.2}>
              <Box sx={{ px: 1.25, py: 0.6, fontSize: 12, fontWeight: 700, color: "#7c3aed", bgcolor: "#7c3aed14", borderLeft: "3px solid #7c3aed" }}>
                Basic and contact
              </Box>

              {/* Row 1: Username | Password */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Username" required />
                  <TextField
                    fullWidth
                    size="small"
                    name="staff_username_new"
                    autoComplete="off"
                    inputProps={{ autoComplete: "new-password" }}
                    placeholder="Enter username"
                    value={form.username}
                    onChange={(e) => setField("username", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                  {addStaffOptions?.lastUsername ? (
                    <Typography fontSize={12} color="#6b7280" mt={0.75}>
                      Last Username {addStaffOptions.lastUsername}
                    </Typography>
                  ) : null}
                </Box>
                <Box>
                  <FieldLabel label="Password" required />
                  <TextField
                    fullWidth
                    size="small"
                    name="staff_password_new"
                    autoComplete="new-password"
                    inputProps={{ autoComplete: "new-password" }}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter login password (min 4 chars)"
                    value={form.password}
                    onChange={(e) => setField("password", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                            aria-label="toggle staff password visibility"
                          >
                            {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              </Box>

              {/* Row 2: Name */}
              <Box>
                <FieldLabel label="Name" required />
                <TextField
                  fullWidth
                  size="small"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                />
              </Box>

              {/* Row 3: Whatsapp Number | Contact Number */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Whatsapp Number" />
                  <TextField
                    fullWidth
                    size="small"
                    value={form.whatsappNumber}
                    onChange={(e) => setField("whatsappNumber", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Contact Number" required />
                  <TextField
                    fullWidth
                    size="small"
                    value={form.contactNumber}
                    onChange={(e) => setField("contactNumber", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 4: Email | Biometric Id | Biometric Shift */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" },
                  gap: 2.5,
                }}
              >
                <Box>
                  <FieldLabel label="Email" />
                  <TextField
                    fullWidth
                    size="small"
                    type="email"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Biometric Id" />
                  <TextField
                    fullWidth
                    size="small"
                    value={form.biometricId}
                    onChange={(e) => setField("biometricId", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Biometric Shift" />
                  {renderSelect(
                    form.biometricShift,
                    (v) => setField("biometricShift", v),
                    biometricShiftOptions,
                    "Biometric Shift"
                  )}
                </Box>
              </Box>

              <Box sx={{ px: 1.25, py: 0.6, fontSize: 12, fontWeight: 700, color: "#0891b2", bgcolor: "#0891b214", borderLeft: "3px solid #0891b2" }}>
                Personal and role
              </Box>

              {/* Row 5: Gender | Date Of Birth */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Gender" required />
                  {renderSelect(
                    form.gender,
                    (v) => setField("gender", v),
                    GENDER_OPTIONS,
                    ""
                  )}
                </Box>
                <Box>
                  <FieldLabel label="Date Of Birth" />
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setField("dateOfBirth", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 6: Blood Group | Staff Role */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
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
              </Box>

              <Box sx={{ px: 1.25, py: 0.6, fontSize: 12, fontWeight: 700, color: "#2563eb", bgcolor: "#2563eb14", borderLeft: "3px solid #2563eb" }}>
                Job details
              </Box>

              {/* Row 7: Department | Designation */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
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
              </Box>

              {/* Row 8: Date Of Joining | Employee No. */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Date Of Joining" />
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={form.dateOfJoining}
                    onChange={(e) => setField("dateOfJoining", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Employee No." />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="School's internal employee code (optional)"
                    value={form.employeeNo}
                    onChange={(e) => setField("employeeNo", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              <Box sx={{ px: 1.25, py: 0.6, fontSize: 12, fontWeight: 700, color: "#db2777", bgcolor: "#db277714", borderLeft: "3px solid #db2777" }}>
                Education, address and family
              </Box>

              {/* Row 9: Aadhaar No. | Qualification */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Aadhaar No." />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="12-digit Aadhaar number (optional)"
                    value={form.aadhaarNo}
                    onChange={(e) => setField("aadhaarNo", e.target.value)}
                    inputProps={{ maxLength: 12 }}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Qualification" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Qualification"
                    value={form.qualification}
                    onChange={(e) => setField("qualification", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 10: Work Experience | Permanent Address */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Work Experience" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Work Experience"
                    value={form.workExperience}
                    onChange={(e) => setField("workExperience", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Permanent Address" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Permanent Address"
                    value={form.permanentAddress}
                    onChange={(e) => setField("permanentAddress", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 11: Current Address | Father Name */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Current Address" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Current Address"
                    value={form.currentAddress}
                    onChange={(e) => setField("currentAddress", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Father Name" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Father Name"
                    value={form.fatherName}
                    onChange={(e) => setField("fatherName", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 12: Mother Name | Marital Status */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Mother Name" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Mother Name"
                    value={form.motherName}
                    onChange={(e) => setField("motherName", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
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
              </Box>

              {/* Row 13: Spouse Name | Emergency Contact */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Spouse Name" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Spouse Name"
                    value={form.spouseName}
                    onChange={(e) => setField("spouseName", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Emergency Contact" />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Emergency Contact"
                    value={form.emergencyContact}
                    onChange={(e) => setField("emergencyContact", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              <Box sx={{ px: 1.25, py: 0.6, fontSize: 12, fontWeight: 700, color: "#059669", bgcolor: "#05966914", borderLeft: "3px solid #059669" }}>
                Salary
              </Box>

              {/* Row 14: EPF No. | Basic Salary */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="EPF No." />
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="EPF No."
                    value={form.epfNo}
                    onChange={(e) => setField("epfNo", e.target.value)}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
                <Box>
                  <FieldLabel label="Basic Salary" />
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Basic Salary"
                    value={form.basicSalary}
                    onChange={(e) => setField("basicSalary", e.target.value)}
                    inputProps={{ min: 0 }}
                    sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
                  />
                </Box>
              </Box>

              {/* Row 15: Pay Roll Type */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <FieldLabel label="Pay Roll Type" />
                  {renderSelect(
                    form.payrollType,
                    (v) => setField("payrollType", v),
                    addStaffOptions?.payrollTypes,
                    ""
                  )}
                </Box>
                <Box />
              </Box>

              <Divider sx={{ my: 1 }} />

              <Stack direction="row" justifyContent="flex-end" sx={{ position: "sticky", bottom: 0, bgcolor: "#fff", py: 1, zIndex: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    bgcolor: PRIMARY,
                    "&:hover": { bgcolor: PRIMARY_HOVER },
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 13,
                    px: 3,
                    boxShadow: "none",
                  }}
                >
                  {saving ? "Saving..." : "Save staff"}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>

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