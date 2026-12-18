import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Fade,
  FormControl,
  Link as MuiLink,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  CalendarMonthOutlined,
  CheckCircleOutline,
  EventAvailableOutlined,
  HomeOutlined,
  NotesOutlined,
  RestartAltOutlined,
  SendOutlined,
  WorkOutlineOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearLeaveNotice,
  createLeave,
  fetchDefinePolicyOptions,
} from "../../../state/leaveSlice";

/* ---------- Theme (small fonts, small radius, multi colour) ---------- */
const C = {
  orange: "#f05a28", orangeDark: "#d94b1c", orangeSoft: "#fff1ec",
  indigo: "#4f46e5", indigoSoft: "#eef2ff",
  teal: "#0d9488", tealSoft: "#f0fdfa",
  pink: "#db2777", pinkSoft: "#fdf2f8",
  amber: "#d97706", amberSoft: "#fffbeb",
  green: "#16a34a", greenSoft: "#f0fdf4",
  red: "#dc2626", redSoft: "#fef2f2",
  sky: "#0284c7", skySoft: "#f0f9ff",
  ink: "#1f2937", muted: "#6b7280", line: "#e5e7eb", bg: "#f4f6fb",
};
const R = "4px";
const MAX_REASON = 300;

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: R, bgcolor: "#fff", transition: "box-shadow .2s" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line, transition: "border-color .2s" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.orange, borderWidth: 1 },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${C.orangeSoft}` },
};
const menuProps = { PaperProps: { sx: { borderRadius: R, mt: 0.5, "& .MuiMenuItem-root": { fontSize: 12 } } } };
const primaryBtn = {
  bgcolor: C.orange, color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 12,
  borderRadius: R, boxShadow: "none", px: 2.5, py: 0.8, transition: "all .2s",
  "&:hover": { bgcolor: C.orangeDark, boxShadow: "0 4px 10px rgba(240,90,40,.3)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { bgcolor: "#fbd5c8", color: "#fff" },
};
const ghostBtn = {
  textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: R, color: C.muted,
  borderColor: C.line, px: 1.75, py: 0.8, transition: "all .2s",
  "&:hover": { borderColor: C.indigo, color: C.indigo, bgcolor: C.indigoSoft },
};

const Label = ({ children, required, icon, color = C.muted }) => (
  <Stack direction="row" alignItems="center" spacing={0.6} mb={0.6}>
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: C.ink }}>
      {children}
      {required && <Box component="span" sx={{ color: C.pink, ml: 0.4 }}>*</Box>}
    </Typography>
  </Stack>
);

const emptyForm = () => ({
  leaveTypeId: "",
  leaveTypeName: "",
  fromDate: "",
  toDate: "",
  reason: "",
});

const countDays = (from, to) => {
  if (!from || !to) return 0;
  const diff = (new Date(to) - new Date(from)) / 86400000;
  return diff >= 0 ? Math.round(diff) + 1 : 0;
};

export default function ApplyStaffLeave() {
  const dispatch = useDispatch();
  const { policyOptions, saving, error, success } = useSelector((state) => state.leave);
  const authUser = useSelector((state) => state.auth?.user);

  const [form, setForm] = useState(emptyForm);
  const [localError, setLocalError] = useState("");

  const leaveTypesList = useMemo(() => policyOptions?.leaveTypes || [], [policyOptions]);
  const days = countDays(form.fromDate, form.toDate);

  useEffect(() => {
    dispatch(fetchDefinePolicyOptions());
  }, [dispatch]);

  const handleLeaveTypeSelect = (id) => {
    const matched = leaveTypesList.find((t) => String(t._id) === String(id));
    setForm((p) => ({
      ...p,
      leaveTypeId: id,
      leaveTypeName: matched ? `${matched.name}${matched.shortCode ? ` (${matched.shortCode})` : ""}` : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leaveTypeName) {
      setLocalError("Please select a Leave Type.");
      return;
    }
    if (!form.fromDate) {
      setLocalError("Please select From Date.");
      return;
    }
    if (!form.toDate) {
      setLocalError("Please select To Date.");
      return;
    }
    if (new Date(form.toDate) < new Date(form.fromDate)) {
      setLocalError("To Date cannot be before From Date.");
      return;
    }
    if (!form.reason.trim()) {
      setLocalError("Please enter a Reason.");
      return;
    }

    const res = await dispatch(
      createLeave({
        resource: "apply-staff",
        data: {
          ...form,
          reason: form.reason.trim(),
          applicantName: authUser?.name || authUser?.username || authUser?.email || "",
          applicantUsername: authUser?.username || "",
          applicantRole: authUser?.role || "",
        },
      })
    );

    if (!res.error) {
      setForm(emptyForm());
    }
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearLeaveNotice());
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: C.bg, minHeight: "100%" }}>
      <Breadcrumbs sx={{ mb: 1.75, "& .MuiBreadcrumbs-li, & a": { fontSize: 12 } }}>
        <MuiLink
          component={RouterLink}
          underline="hover"
          to="/school"
          sx={{ display: "flex", alignItems: "center", gap: 0.5, color: C.muted }}
        >
          <HomeOutlined sx={{ fontSize: 15 }} /> Home
        </MuiLink>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.orange }}>Apply Staff Leave</Typography>
      </Breadcrumbs>

      <Fade in timeout={400}>
        <Card
          sx={{
            borderRadius: R,
            border: `1px solid ${C.line}`,
            borderTop: `3px solid ${C.pink}`,
            boxShadow: "0 1px 3px rgba(17,24,39,.06)",
            maxWidth: 640,
            mx: "auto",
          }}
        >
          <CardContent sx={{ p: { xs: 2, md: 3 }, "&:last-child": { pb: { xs: 2, md: 3 } } }}>
            <Stack direction="row" spacing={1.25} alignItems="center" mb={2.25}>
              <Box sx={{ width: 30, height: 30, borderRadius: R, bgcolor: C.pinkSoft, color: C.pink, display: "grid", placeItems: "center" }}>
                <EventAvailableOutlined sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>
                  Apply leave
                </Typography>
                <Typography sx={{ fontSize: 11, color: C.muted }}>
                  Fill in the details and submit for approval
                </Typography>
              </Box>
            </Stack>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <Box>
                  <Label required icon={<WorkOutlineOutlined sx={{ fontSize: 14 }} />} color={C.indigo}>
                    Leave Type
                  </Label>
                  <FormControl fullWidth size="small" sx={fieldSx}>
                    <Select
                      displayEmpty
                      value={form.leaveTypeId}
                      onChange={(e) => handleLeaveTypeSelect(e.target.value)}
                      MenuProps={menuProps}
                      sx={{ color: form.leaveTypeId ? "inherit" : "#9ca3af" }}
                    >
                      <MenuItem value="">Select Leave Type</MenuItem>
                      {leaveTypesList.map((lt) => (
                        <MenuItem key={lt._id} value={lt._id}>
                          {lt.name}
                          {lt.shortCode ? ` (${lt.shortCode})` : ""}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.75 }}>
                  <Box>
                    <Label required icon={<CalendarMonthOutlined sx={{ fontSize: 14 }} />} color={C.teal}>
                      From Date
                    </Label>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.fromDate}
                      onChange={(e) => setForm((p) => ({ ...p, fromDate: e.target.value }))}
                      sx={fieldSx}
                    />
                  </Box>

                  <Box>
                    <Label required icon={<CalendarMonthOutlined sx={{ fontSize: 14 }} />} color={C.amber}>
                      To Date
                    </Label>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      inputProps={{ min: form.fromDate || undefined }}
                      value={form.toDate}
                      onChange={(e) => setForm((p) => ({ ...p, toDate: e.target.value }))}
                      sx={fieldSx}
                    />
                  </Box>
                </Box>

                {(days > 0 || form.leaveTypeName) && (
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {form.leaveTypeName && (
                      <Chip
                        size="small"
                        label={form.leaveTypeName}
                        sx={{ height: 22, fontSize: 11, fontWeight: 600, borderRadius: R, color: C.indigo, bgcolor: C.indigoSoft, border: `1px solid ${C.indigo}33` }}
                      />
                    )}
                    {days > 0 && (
                      <Chip
                        size="small"
                        label={`${days} ${days === 1 ? "day" : "days"}`}
                        sx={{ height: 22, fontSize: 11, fontWeight: 600, borderRadius: R, color: C.green, bgcolor: C.greenSoft, border: `1px solid ${C.green}33` }}
                      />
                    )}
                  </Stack>
                )}

                {form.fromDate && form.toDate && days === 0 && (
                  <Typography sx={{ fontSize: 11, color: C.red }}>
                    To Date cannot be before From Date.
                  </Typography>
                )}

                <Box>
                  <Label required icon={<NotesOutlined sx={{ fontSize: 14 }} />} color={C.pink}>
                    Reason
                  </Label>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    size="small"
                    placeholder="Briefly explain why you need this leave"
                    value={form.reason}
                    inputProps={{ maxLength: MAX_REASON }}
                    onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                    sx={fieldSx}
                  />
                  <Typography sx={{ fontSize: 10.5, color: C.muted, textAlign: "right", mt: 0.4 }}>
                    {form.reason.length}/{MAX_REASON}
                  </Typography>
                </Box>

                <Stack direction="row" justifyContent="flex-end" spacing={1} pt={0.5}>
                  <Button
                    variant="outlined"
                    onClick={() => setForm(emptyForm())}
                    startIcon={<RestartAltOutlined sx={{ fontSize: 15 }} />}
                    sx={ghostBtn}
                  >
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    startIcon={<SendOutlined sx={{ fontSize: 15 }} />}
                    sx={primaryBtn}
                  >
                    {saving ? "Submitting..." : "Submit"}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Fade>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={4000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error || localError ? "error" : "success"}
          iconMapping={{ success: <CheckCircleOutline fontSize="inherit" /> }}
          onClose={closeNotice}
          sx={{ fontSize: 12, borderRadius: R, alignItems: "center" }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}