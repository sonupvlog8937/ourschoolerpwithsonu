import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment,
  LinearProgress, MenuItem, Snackbar, TextField, Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useDispatch, useSelector } from "react-redux";
import {
  clearHumanResourceNotice,
  createHumanResource,
  fetchAddStaffOptions,
} from "../../../state/humanResourceSlice";
import { fetchAllMasterSettings } from "../../../state/masterConfigurationSlice";

const GENDERS = ["Male", "Female", "Others"];
const BLOOD_GROUPS = [
  "A Positive(A+)", "B Positive(B+)", "O Positive(O+)", "AB Positive(AB+)",
  "A Negative(A-)", "B Negative(B-)", "O Negative(O-)", "AB Negative(AB-)",
];
const MARITAL = ["Un-married", "Married"];
const REQUIRED = ["username", "password", "name", "contactNumber", "gender", "staffRole", "designation"];

const KEYS = [
  "username", "password", "name", "whatsappNumber", "contactNumber", "email",
  "biometricId", "biometricShift", "gender", "dateOfBirth", "bloodGroup",
  "staffRole", "department", "designation", "dateOfJoining", "employeeNo",
  "aadhaarNo", "qualification", "workExperience", "permanentAddress",
  "currentAddress", "fatherName", "motherName", "maritalStatus", "spouseName",
  "emergencyContact", "epfNo", "basicSalary", "payrollType",
];
const emptyForm = () => Object.fromEntries(KEYS.map((k) => [k, ""]));

const getErrors = (f) => {
  const e = {};
  if (!f.username.trim()) e.username = "Username is required.";
  if (!f.password.trim()) e.password = "Password is required.";
  else if (f.password.trim().length < 4) e.password = "Password must be at least 4 characters.";
  if (!f.name.trim()) e.name = "Name is required.";
  if (!f.contactNumber.trim()) e.contactNumber = "Contact Number is required.";
  if (!f.gender) e.gender = "Gender is required.";
  if (!f.staffRole) e.staffRole = "Staff Role is required.";
  if (!f.designation) e.designation = "Designation is required.";
  if (f.aadhaarNo.trim() && !/^\d{12}$/.test(f.aadhaarNo.trim()))
    e.aadhaarNo = "Aadhaar No. must be 12 digits.";
  return e;
};

export default function AddStaff() {
  const dispatch = useDispatch();
  const { addStaffOptions, saving, error, success } = useSelector((s) => s.humanResource);
  const master = useSelector((s) => s.masterConfiguration.allSettings);

  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [sameAddress, setSameAddress] = useState(false);
  const [tried, setTried] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    const load = () => {
      dispatch(fetchAddStaffOptions());
      dispatch(fetchAllMasterSettings());
    };
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [dispatch]);

  const shifts = Array.from(new Set([
    ...(master?.dynamicOptions?.shifts || []),
    ...(master?.modules?.["school-shifts"] || []).map(
      (s) => s.data?.shiftName || s.name || s.data?.name
    ),
    ...(addStaffOptions?.biometricShifts || []),
  ].filter(Boolean)));

  const errors = getErrors(form);
  const filled = REQUIRED.filter((k) => !errors[k]).length;

  const setField = (key, value) =>
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "permanentAddress" && sameAddress) next.currentAddress = value;
      if (key === "maritalStatus" && value !== "Married") next.spouseName = "";
      return next;
    });

  const toggleSameAddress = (checked) => {
    setSameAddress(checked);
    if (checked) setForm((p) => ({ ...p, currentAddress: p.permanentAddress }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTried(true);
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      setLocalError(errors[firstKey]);
      const el = document.getElementById(`field-${firstKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector("input, [role='combobox'], [role='button']")?.focus({ preventScroll: true });
      return;
    }
    const res = await dispatch(createHumanResource({
      resource: "add-staff",
      data: {
        ...form,
        username: form.username.trim(),
        name: form.name.trim(),
        contactNumber: form.contactNumber.trim(),
        aadhaarNo: form.aadhaarNo.trim(),
        basicSalary: form.basicSalary ? Number(form.basicSalary) : "",
      },
    }));
    if (!res.error) {
      await dispatch(fetchAddStaffOptions());
      setForm(emptyForm());
      setSameAddress(false);
      setTried(false);
    }
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearHumanResourceNotice());
  };

  // field: [key, label, extra]
  const sections = [
    { id: "login", title: "Login and contact", color: "#7c3aed", fields: [
      ["username", "Username", { placeholder: "Enter username", autoComplete: "new-password",
        hint: addStaffOptions?.lastUsername && `Last username: ${addStaffOptions.lastUsername}` }],
      ["password", "Password", { type: showPassword ? "text" : "password",
        placeholder: "Min 4 characters", autoComplete: "new-password" }],
      ["name", "Name", { placeholder: "Full name" }],
      ["contactNumber", "Contact number", { type: "tel" }],
      ["whatsappNumber", "WhatsApp number", { type: "tel" }],
      ["email", "Email", { type: "email" }],
      ["biometricId", "Biometric ID"],
      ["biometricShift", "Biometric shift", { options: shifts }],
    ]},
    { id: "personal", title: "Personal and role", color: "#0891b2", fields: [
      ["gender", "Gender", { options: GENDERS }],
      ["dateOfBirth", "Date of birth", { type: "date" }],
      ["bloodGroup", "Blood group", { options: BLOOD_GROUPS }],
      ["staffRole", "Staff role", { options: addStaffOptions?.staffRoles }],
    ]},
    { id: "job", title: "Job details", color: "#2563eb", fields: [
      ["department", "Department", { options: addStaffOptions?.departments }],
      ["designation", "Designation", { options: addStaffOptions?.designations }],
      ["dateOfJoining", "Date of joining", { type: "date" }],
      ["employeeNo", "Employee no.", { placeholder: "Internal code (optional)" }],
      ["qualification", "Qualification"],
      ["workExperience", "Work experience"],
    ]},
    { id: "family", title: "Address and family", color: "#db2777", fields: [
      ["aadhaarNo", "Aadhaar no.", { placeholder: "12 digits (optional)", digits: 12 }],
      ["fatherName", "Father's name"],
      ["motherName", "Mother's name"],
      ["maritalStatus", "Marital status", { options: MARITAL }],
      ...(form.maritalStatus === "Married" ? [["spouseName", "Spouse name"]] : []),
      ["emergencyContact", "Emergency contact", { type: "tel" }],
      ["permanentAddress", "Permanent address", { wide: true }],
      ["currentAddress", "Current address", { wide: true, disabled: sameAddress }],
    ]},
    { id: "salary", title: "Salary", color: "#059669", fields: [
      ["basicSalary", "Basic salary", { type: "number", prefix: "₹" }],
      ["payrollType", "Payroll type", { options: addStaffOptions?.payrollTypes }],
      ["epfNo", "EPF no."],
    ]},
  ];

  const renderField = (color, [key, label, x = {}]) => {
    const message = tried ? errors[key] : "";
    let adornment = {};
    if (x.prefix) adornment = { startAdornment: <InputAdornment position="start">{x.prefix}</InputAdornment> };
    if (key === "password") adornment = { endAdornment: (
      <InputAdornment position="end">
        <IconButton size="small" edge="end" aria-label="toggle staff password visibility"
          onClick={() => setShowPassword((v) => !v)}>
          {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
        </IconButton>
      </InputAdornment>
    ) };

    return (
      <Box key={key} id={`field-${key}`} sx={{ gridColumn: x.wide ? "1 / -1" : "auto", minWidth: 0 }}>
        <Typography component="label" htmlFor={`input-${key}`}
          sx={{ display: "block", fontSize: 11.5, fontWeight: 600, color: "#374151", mb: 0.5 }}>
          {label}
          {REQUIRED.includes(key) && <Box component="span" sx={{ color: "#e11d48", ml: 0.4 }}>*</Box>}
        </Typography>
        <TextField
          id={`input-${key}`}
          fullWidth
          size="small"
          select={"options" in x}
          type={x.type || "text"}
          value={form[key]}
          disabled={x.disabled}
          placeholder={x.placeholder}
          autoComplete={x.autoComplete || "off"}
          error={Boolean(message)}
          helperText={message || x.hint || ""}
          onChange={(e) => setField(key, x.digits
            ? e.target.value.replace(/\D/g, "").slice(0, x.digits)
            : e.target.value)}
          SelectProps={{ displayEmpty: true }}
          InputProps={adornment}
          inputProps={{
            autoComplete: x.autoComplete || "off",
            ...(x.type === "number" && { min: 0 }),
            ...(x.digits && { inputMode: "numeric" }),
          }}
          sx={{
            "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12.5, bgcolor: x.disabled ? "#f3f4f6" : "#fff", minHeight: 34 },
            "& .MuiOutlinedInput-input": { py: "7px" },
            "& .MuiOutlinedInput-root:hover:not(.Mui-error) fieldset": { borderColor: color },
            "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${color}26` },
            "& .MuiOutlinedInput-root.Mui-focused:not(.Mui-error) fieldset": { borderColor: color },
            "& .MuiFormHelperText-root": { mx: 0, fontSize: 11 },
          }}
        >
          {"options" in x
            ? [<MenuItem key="" value="" sx={{ fontSize: 12.5, color: "#9ca3af" }}>Select</MenuItem>,
               ...(x.options || []).map((o) => (
                 <MenuItem key={o} value={o} sx={{ fontSize: 12.5 }}>{o}</MenuItem>
               ))]
            : null}
        </TextField>
      </Box>
    );
  };

  return (
    <Box sx={{ p: { xs: 1.25, md: 2 }, minHeight: "100%", bgcolor: "#f6f5fb",
      "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } } }}>
      <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit}
        sx={{ maxWidth: 1120, mx: "auto" }}>

        <Box sx={{ p: 2, mb: 1.5, borderRadius: "4px", color: "#fff",
          background: "linear-gradient(100deg, #6d28d9, #2563eb 60%, #0891b2)" }}>
          <Typography component="h1" sx={{ fontSize: 16, fontWeight: 700 }}>Add staff</Typography>
          <Typography sx={{ fontSize: 11.5, mb: 1 }}>
            {filled} of {REQUIRED.length} required fields filled
          </Typography>
          <LinearProgress variant="determinate" value={(filled / REQUIRED.length) * 100}
            sx={{ height: 4, bgcolor: "rgba(255,255,255,0.25)", "& .MuiLinearProgress-bar": { bgcolor: "#fde047" } }} />
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 1.5 }}>
          {sections.map((s) => (
            <Button key={s.id} size="small"
              onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })}
              sx={{ borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600,
                color: s.color, bgcolor: `${s.color}14`, "&:hover": { bgcolor: `${s.color}2b` } }}>
              {s.title}
            </Button>
          ))}
        </Box>

        {sections.map((s) => (
          <Box key={s.id} id={s.id} sx={{ mb: 1.5, bgcolor: "#fff", borderRadius: "4px",
            border: "1px solid #e5e7eb", borderTop: `3px solid ${s.color}`, scrollMarginTop: 12 }}>
            <Typography component="h2" sx={{ px: 2, py: 0.9, fontSize: 12.5, fontWeight: 700,
              color: s.color, bgcolor: `${s.color}0f` }}>
              {s.title}
            </Typography>
            <Box sx={{ p: 2, display: "grid", gap: 1.75, alignItems: "start",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1fr" } }}>
              {s.fields.map((f) => renderField(s.color, f))}
              {s.id === "family" && (
                <FormControlLabel sx={{ gridColumn: "1 / -1", mt: -1 }}
                  control={<Checkbox size="small" checked={sameAddress}
                    onChange={(e) => toggleSameAddress(e.target.checked)}
                    sx={{ color: s.color, "&.Mui-checked": { color: s.color } }} />}
                  label={<Typography sx={{ fontSize: 11.5 }}>Current address is same as permanent</Typography>} />
              )}
            </Box>
          </Box>
        ))}

        <Box sx={{ position: "sticky", bottom: 0, zIndex: 2, display: "flex", justifyContent: "space-between",
          alignItems: "center", gap: 1, px: 2, py: 1, bgcolor: "#fff", border: "1px solid #e5e7eb",
          borderRadius: "4px", boxShadow: "0 -3px 10px rgba(15,23,42,0.08)" }}>
          <Typography sx={{ fontSize: 11.5, color: "#6b7280" }}>* Required fields</Typography>
          <Button type="submit" variant="contained" disabled={saving}
            sx={{ px: 3, borderRadius: "3px", textTransform: "none", fontSize: 12.5, fontWeight: 600,
              background: saving ? undefined : "linear-gradient(100deg, #7c3aed, #db2777)",
              "&:hover": { filter: "brightness(1.08)" } }}>
            {saving ? "Saving..." : "Save staff"}
          </Button>
        </Box>
      </Box>

      <Snackbar open={Boolean(error || localError || success)} autoHideDuration={4000}
        onClose={closeNotice} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
        <Alert severity={error || localError ? "error" : "success"} onClose={closeNotice}>
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}