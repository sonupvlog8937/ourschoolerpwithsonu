import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Grid,
  IconButton,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { BadgeOutlined, CheckCircleOutline, FilterAltOff, Search, Send, VpnKey } from "@mui/icons-material";
import {
  clearSmsStaffUsernameNotice,
  fetchSmsStaffUsernameOptions,
  searchSmsStaffUsernames,
  sendSmsStaffUsernames,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, EmptyState, PageHeader, StatusPill } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  role: "#14b8a6",
  username: "#6366f1",
  search: "#f4511e",
  department: "#8b5cf6",
  designation: "#f59e0b",
  whatsapp: "#10b981",
  gender: "#ec4899",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
  blue: "#0ea5e9",
};
const MAX_SMS_BATCH = 100;
const EMPTY_FILTERS = { role: "", username: "", q: "" };

const headSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
  "& .MuiCheckbox-root": { color: "rgba(255,255,255,.85)" },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCheckbox-root.MuiCheckbox-indeterminate": { color: "#fff" },
  "& .MuiCheckbox-root.Mui-disabled": { color: "rgba(255,255,255,.45)" },
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const menuProps = { PaperProps: { sx: { borderRadius: R } } };

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function SmsStaffUsername() {
  useDocumentTitle("SMS Staff Username");
  const dispatch = useDispatch();
  const {
    smsStaffUsernameOptions,
    smsStaffUsernameOptionsLoading,
    smsStaffUsernameRecords,
    smsStaffUsernameLoading,
    smsStaffUsernameSending,
    smsStaffUsernameError,
    smsStaffUsernameSuccess,
  } = useSelector((state) => state.communication);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchApplied, setSearchApplied] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [localMessage, setLocalMessage] = useState("");

  useEffect(() => {
    dispatch(clearSmsStaffUsernameNotice());
    dispatch(fetchSmsStaffUsernameOptions());
  }, [dispatch]);

  const roles = smsStaffUsernameOptions.roles || [];
  const staff = useMemo(
    () => (searchApplied ? smsStaffUsernameRecords : []),
    [searchApplied, smsStaffUsernameRecords]
  );
  const sendableIds = staff.filter((person) => person.canSend).map((person) => person._id);
  const allVisibleSelected = sendableIds.length > 0 && sendableIds.every((id) => selectedIds.includes(id));
  const hasFilters = Object.values(filters).some((value) => String(value || "").trim());

  const updateFilter = (field) => (event) => {
    setFilters((current) => ({ ...current, [field]: event.target.value }));
    setSearchApplied(false);
    setSelectedIds([]);
    setLocalMessage("");
  };

  const handleSearch = () => {
    const query = Object.fromEntries(
      Object.entries(filters)
        .filter(([, value]) => String(value || "").trim())
        .map(([key, value]) => [key, String(value).trim()])
    );
    setSearchApplied(true);
    setSelectedIds([]);
    setLocalMessage("");
    dispatch(searchSmsStaffUsernames(query));
  };

  const handleReset = () => {
    setFilters({ ...EMPTY_FILTERS });
    setSelectedIds([]);
    setSearchApplied(false);
    setLocalMessage("");
  };

  const toggleStaff = (id) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((selectedId) => selectedId !== id);
      if (current.length >= MAX_SMS_BATCH) {
        setLocalMessage(`Select up to ${MAX_SMS_BATCH} staff members per SMS batch.`);
        return current;
      }
      return [...current, id];
    });
  };

  const toggleAll = (checked) => {
    if (!checked) {
      setSelectedIds([]);
      return;
    }
    if (sendableIds.length > MAX_SMS_BATCH) {
      setSelectedIds(sendableIds.slice(0, MAX_SMS_BATCH));
      setLocalMessage(`Selected the first ${MAX_SMS_BATCH} staff members. Send in separate batches for the rest.`);
      return;
    }
    setSelectedIds(sendableIds);
    setLocalMessage("");
  };

  const sendUsernames = async (ids = selectedIds) => {
    try {
      await dispatch(sendSmsStaffUsernames(ids)).unwrap();
      setSelectedIds([]);
    } catch {
      // The server message is displayed in the notification.
    }
  };

  const notice = localMessage || smsStaffUsernameError || smsStaffUsernameSuccess;
  const noticeSeverity = localMessage || smsStaffUsernameError ? "error" : "success";
  const closeNotice = () => {
    setLocalMessage("");
    dispatch(clearSmsStaffUsernameNotice());
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2.5 }, py: { xs: 1, md: 2 }, maxWidth: 1400, mx: "auto" }}>
        {/* Header + quick stats */}
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="SMS STAFF USERNAME"
              subtitle="Search staff and send their login username by SMS"
              accent={ACCENT}
              icon={VpnKey}
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<BadgeOutlined sx={{ fontSize: 20 }} />} label={searchApplied ? "Staff found" : "Press Search to load"} value={searchApplied ? staff.length : "-"} color={COLORS.role} />
              <StatBox icon={<CheckCircleOutline sx={{ fontSize: 20 }} />} label="Can receive SMS" value={searchApplied ? sendableIds.length : "-"} color={COLORS.ok} />
              <StatBox icon={<Send sx={{ fontSize: 20 }} />} label={`Selected (max ${MAX_SMS_BATCH})`} value={selectedIds.length} color={COLORS.gender} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx(COLORS.role)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Filters */}
            <Grid container spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth select size="small" label="Role" value={filters.role} onChange={updateFilter("role")} disabled={smsStaffUsernameOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.role)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Roles</MenuItem>
                  {roles.map((role) => <MenuItem key={role} value={role} sx={{ fontSize: 12 }}>{role}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Username" value={filters.username} onChange={updateFilter("username")} sx={fieldSx(COLORS.username)} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search Name/Number/Desig"
                  value={filters.q}
                  onChange={updateFilter("q")}
                  onKeyDown={(event) => { if (event.key === "Enter") handleSearch(); }}
                  sx={fieldSx(COLORS.search)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Search sx={{ fontSize: 16 }} />}
                    onClick={handleSearch}
                    disabled={smsStaffUsernameLoading}
                    sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), height: 34, flex: 1 }}
                  >
                    Search
                  </Button>
                  <Tooltip title="Reset filters">
                    <span>
                      <IconButton
                        size="small"
                        aria-label="Reset filters"
                        onClick={handleReset}
                        disabled={!hasFilters && !searchApplied}
                        sx={{ borderRadius: R, height: 34, width: 34, color: COLORS.danger, border: `1px solid ${alpha(COLORS.danger, 0.4)}`, "&:hover": { bgcolor: alpha(COLORS.danger, 0.08) } }}
                      >
                        <FilterAltOff sx={{ fontSize: 17 }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              </Grid>
            </Grid>

            <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
              <Button
                variant="contained"
                size="small"
                startIcon={<Send sx={{ fontSize: 16 }} />}
                disabled={!selectedIds.length || smsStaffUsernameSending}
                onClick={() => sendUsernames()}
                sx={{ ...gradientBtn("#f4511e", "#f59e0b"), height: 34 }}
              >
                {smsStaffUsernameSending ? "Sending..." : `Send UserName${selectedIds.length ? ` (${selectedIds.length})` : ""}`}
              </Button>
            </Stack>

            {smsStaffUsernameLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(COLORS.role, 0.3)}`, borderRadius: R, overflowX: "auto", bgcolor: "#fff" }}>
                <Table size="small" sx={{ minWidth: 1100 }}>
                  <TableHead>
                    <TableRow sx={headSx("#14b8a6", "#6366f1")}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={allVisibleSelected}
                          indeterminate={selectedIds.length > 0 && !allVisibleSelected}
                          onChange={(event) => toggleAll(event.target.checked)}
                          disabled={!sendableIds.length}
                          inputProps={{ "aria-label": "Select all sendable staff" }}
                        />
                      </TableCell>
                      <TableCell>S.no</TableCell>
                      <TableCell>Username</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Gender</TableCell>
                      <TableCell>Staff Role</TableCell>
                      <TableCell>Contact</TableCell>
                      <TableCell>Whats App</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Designation</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!searchApplied ? (
                      <TableRow>
                        <TableCell colSpan={12} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Search} title="Search staff" hint="Choose filters and press Search to find staff." />
                        </TableCell>
                      </TableRow>
                    ) : staff.map((person, index) => {
                      const isSelected = selectedIds.includes(person._id);
                      return (
                        <TableRow
                          key={person._id}
                          hover
                          selected={isSelected}
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&.Mui-selected, &.Mui-selected:hover": { bgcolor: `${alpha(COLORS.role, 0.1)} !important` },
                            "&:hover": { bgcolor: `${alpha(COLORS.role, 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155" },
                          }}
                        >
                          <TableCell padding="checkbox">
                            <Tooltip title={person.canSend ? "" : "An active staff username and valid contact number are required"}>
                              <span>
                                <Checkbox
                                  size="small"
                                  checked={isSelected}
                                  onChange={() => toggleStaff(person._id)}
                                  disabled={!person.canSend || (!isSelected && selectedIds.length >= MAX_SMS_BATCH)}
                                  inputProps={{ "aria-label": `Select ${person.name}` }}
                                  sx={{ color: alpha(COLORS.role, 0.6), "&.Mui-checked": { color: COLORS.role } }}
                                />
                              </span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "#4338ca !important" }}>{person.username || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{person.name || "-"}</TableCell>
                          <TableCell>{person.gender ? <Chip size="small" label={person.gender} sx={tagSx(COLORS.gender)} /> : "-"}</TableCell>
                          <TableCell>{person.role ? <Chip size="small" label={person.role} sx={tagSx(COLORS.role)} /> : "-"}</TableCell>
                          <TableCell>{person.contact || "-"}</TableCell>
                          <TableCell>{person.whatsappNumber || "-"}</TableCell>
                          <TableCell>{person.department ? <Chip size="small" label={person.department} sx={tagSx(COLORS.department)} /> : "-"}</TableCell>
                          <TableCell>{person.designation ? <Chip size="small" label={person.designation} sx={tagSx(COLORS.designation)} /> : "-"}</TableCell>
                          <TableCell><StatusPill status={person.status || "Active"} /></TableCell>
                          <TableCell align="center">
                            <Tooltip title={person.canSend ? "Send username" : "An active staff username and valid contact number are required"}>
                              <span>
                                <IconButton
                                  size="small"
                                  aria-label={`Send username to ${person.name}`}
                                  onClick={() => sendUsernames([person._id])}
                                  disabled={!person.canSend || smsStaffUsernameSending}
                                  sx={{ borderRadius: R, color: ACCENT, "&:hover": { bgcolor: alpha(ACCENT, 0.12) } }}
                                >
                                  <Send sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {searchApplied && !smsStaffUsernameLoading && !staff.length && (
                      <TableRow>
                        <TableCell colSpan={12} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={VpnKey} title="No Data" hint="No staff members match these filters." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {searchApplied && !smsStaffUsernameLoading && (
              <Box sx={{ pt: 1.25, textAlign: "right" }}>
                <Chip size="small" label={`${staff.length} staff`} sx={tagSx(COLORS.muted)} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Snackbar open={Boolean(notice)} autoHideDuration={5000} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={noticeSeverity} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {notice}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}