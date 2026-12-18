import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Fade,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Popover,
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
import {
  AddCircleOutline,
  CheckCircleOutline,
  Close,
  DeleteOutline,
  ErrorOutline,
  EventNoteOutlined,
  HomeOutlined,
  InboxOutlined,
  Search,
  ThumbDownAltOutlined,
  ThumbUpAltOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  clearLeaveNotice,
  deleteLeave,
  fetchLeave,
  updateStaffLeaveStatus,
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
const TAGS = [
  [C.indigo, C.indigoSoft], [C.teal, C.tealSoft], [C.pink, C.pinkSoft],
  [C.amber, C.amberSoft], [C.sky, C.skySoft], [C.green, C.greenSoft],
];
const tagColor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h + ch.charCodeAt(0)) % TAGS.length;
  return TAGS[h];
};

const STATUS_TABS = ["Pending", "Approved", "Rejected", "All"];
const TAB_COLORS = { Pending: C.amber, Approved: C.green, Rejected: C.red, All: C.indigo };
const STATUS_STYLE = {
  Pending: [C.amber, C.amberSoft],
  Approved: [C.green, C.greenSoft],
  Rejected: [C.red, C.redSoft],
};

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: R, bgcolor: "#fff", transition: "box-shadow .2s" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line, transition: "border-color .2s" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.orange, borderWidth: 1 },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${C.orangeSoft}` },
};
const primaryBtn = {
  bgcolor: C.orange, color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 12,
  borderRadius: R, boxShadow: "none", px: 2, py: 0.7, transition: "all .2s",
  "&:hover": { bgcolor: C.orangeDark, boxShadow: "0 4px 10px rgba(240,90,40,.3)", transform: "translateY(-1px)" },
};
const ghostBtn = {
  textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: R, color: C.muted,
  borderColor: C.line, px: 1.75, py: 0.7, transition: "all .2s",
  "&:hover": { borderColor: C.indigo, color: C.indigo, bgcolor: C.indigoSoft },
};
const thSx = {
  fontWeight: 700, fontSize: 11.5, color: C.indigo, bgcolor: C.indigoSoft,
  borderBottom: `2px solid ${C.indigo}33`, whiteSpace: "nowrap", py: 1,
};
const rowSx = {
  transition: "background-color .15s",
  "& td": { fontSize: 12, py: 0.9, borderColor: "#f1f2f6" },
  "&:nth-of-type(even)": { bgcolor: "#fafbff" },
  "&:hover": { bgcolor: C.orangeSoft },
};
const pill = (color, soft) => ({
  height: 20, fontSize: 11, fontWeight: 600, borderRadius: R, color, bgcolor: soft, border: `1px solid ${color}33`,
  "& .MuiChip-label": { px: 0.9 },
});
const smallAction = (color, soft, hover) => ({
  minWidth: 0, px: 1, py: 0.3, fontSize: 11.5, fontWeight: 600, textTransform: "none", borderRadius: R,
  color, borderColor: `${color}55`, bgcolor: soft, transition: "all .2s",
  "&:hover": { bgcolor: hover, borderColor: color },
});

const fmtDate = (v) => {
  if (!v) return "-";
  const dt = new Date(v);
  if (Number.isNaN(dt.getTime())) return String(v);
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
};

const StatTile = ({ label, value, color, soft, icon }) => (
  <Box
    sx={{
      display: "flex", alignItems: "center", gap: 1.25, p: 1.25, bgcolor: "#fff",
      border: `1px solid ${C.line}`, borderLeft: `3px solid ${color}`, borderRadius: R,
    }}
  >
    <Box sx={{ width: 30, height: 30, borderRadius: R, bgcolor: soft, color, display: "grid", placeItems: "center" }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{value}</Typography>
    </Box>
  </Box>
);

export default function StaffLeaveRequests() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { records, loading, error, success } = useSelector((state) => state.leave);

  const [tabIndex, setTabIndex] = useState(0);
  const [staffSearch, setStaffSearch] = useState("");
  const [delAnchor, setDelAnchor] = useState(null);
  const [delId, setDelId] = useState(null);

  const activeStatus = STATUS_TABS[tabIndex];
  const activeColor = TAB_COLORS[activeStatus];

  useEffect(() => {
    dispatch(
      fetchLeave({
        resource: "staff-requests",
        status: activeStatus === "All" ? undefined : activeStatus,
      })
    );
  }, [dispatch, activeStatus]);

  const filteredRecords = useMemo(() => {
    let list = Array.isArray(records) ? [...records] : [];
    if (activeStatus !== "All") {
      list = list.filter((r) => (r.status || "Pending") === activeStatus);
    }
    if (staffSearch.trim()) {
      const q = staffSearch.trim().toLowerCase();
      list = list.filter((r) =>
        String(r.data?.applicantName || r.data?.staffName || "")
          .toLowerCase()
          .includes(q)
      );
    }
    return list;
  }, [records, activeStatus, staffSearch]);

  const totalDays = filteredRecords.reduce((s, r) => s + (Number(r.data?.totalDays) || 0), 0);

  const handleStatusChange = async (id, nextStatus) => {
    await dispatch(updateStaffLeaveStatus({ id, status: nextStatus }));
  };

  const askDelete = (e, id) => {
    setDelAnchor(e.currentTarget);
    setDelId(id);
  };
  const closeDelete = () => {
    setDelAnchor(null);
    setDelId(null);
  };
  const confirmDelete = () => {
    dispatch(deleteLeave({ resource: "apply-staff", id: delId }));
    closeDelete();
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
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.orange }}>Staff Leave Requests</Typography>
      </Breadcrumbs>

      <Fade in timeout={400}>
        <Card
          sx={{
            borderRadius: R,
            border: `1px solid ${C.line}`,
            borderTop: `3px solid ${activeColor}`,
            boxShadow: "0 1px 3px rgba(17,24,39,.06)",
            transition: "border-color .3s",
          }}
        >
          <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2} gap={1} flexWrap="wrap">
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box sx={{ width: 30, height: 30, borderRadius: R, bgcolor: C.orangeSoft, color: C.orange, display: "grid", placeItems: "center" }}>
                  <EventNoteOutlined sx={{ fontSize: 18 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>
                    Staff leave requests
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: C.muted }}>Review, approve or reject leave applications</Typography>
                </Box>
              </Stack>
              <Button
                variant="contained"
                onClick={() => navigate("/school/leave/apply-staff")}
                startIcon={<AddCircleOutline sx={{ fontSize: 16 }} />}
                sx={primaryBtn}
              >
                Apply Leave
              </Button>
            </Stack>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.25, mb: 1.75 }}>
              <StatTile label={`${activeStatus} requests`} value={filteredRecords.length} color={activeColor} soft={C.orangeSoft} icon={<EventNoteOutlined sx={{ fontSize: 17 }} />} />
              <StatTile label="Total days" value={totalDays} color={C.teal} soft={C.tealSoft} icon={<CheckCircleOutline sx={{ fontSize: 17 }} />} />
              <StatTile label="Search" value={staffSearch.trim() ? `"${staffSearch.trim()}"` : "All staff"} color={C.pink} soft={C.pinkSoft} icon={<Search sx={{ fontSize: 17 }} />} />
            </Box>

            <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={1} mb={1.5}>
              <Tabs
                value={tabIndex}
                onChange={(_, v) => setTabIndex(v)}
                variant="scrollable"
                scrollButtons={false}
                TabIndicatorProps={{ sx: { bgcolor: activeColor, height: 3, borderRadius: "2px 2px 0 0" } }}
                sx={{
                  minHeight: 36,
                  "& .MuiTab-root": {
                    textTransform: "none", fontSize: 12, minHeight: 36, minWidth: 80,
                    color: C.muted, fontWeight: 500, transition: "color .2s, background-color .2s",
                    "&:hover": { bgcolor: C.bg },
                  },
                }}
              >
                {STATUS_TABS.map((label) => (
                  <Tab
                    key={label}
                    label={label}
                    sx={{ "&.Mui-selected": { color: TAB_COLORS[label], fontWeight: 700 } }}
                  />
                ))}
              </Tabs>

              <TextField
                size="small"
                placeholder="Search staff name"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                sx={{ ...fieldSx, width: { xs: "100%", md: 240 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 16, color: staffSearch ? C.orange : C.muted }} />
                    </InputAdornment>
                  ),
                  endAdornment: staffSearch ? (
                    <IconButton size="small" onClick={() => setStaffSearch("")} sx={{ p: 0.25 }}>
                      <Close sx={{ fontSize: 14 }} />
                    </IconButton>
                  ) : null,
                }}
              />
            </Stack>

            <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: R }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={thSx}>Staff Name</TableCell>
                    <TableCell sx={thSx}>Leave Type</TableCell>
                    <TableCell sx={thSx}>From Date</TableCell>
                    <TableCell sx={thSx}>To Date</TableCell>
                    <TableCell sx={thSx}>Days</TableCell>
                    <TableCell sx={thSx}>Reason</TableCell>
                    <TableCell sx={thSx}>Status</TableCell>
                    <TableCell sx={thSx}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={24} sx={{ color: C.orange }} />
                      </TableCell>
                    </TableRow>
                  ) : filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                        <InboxOutlined sx={{ fontSize: 34, color: C.indigo, opacity: 0.45, mb: 0.5 }} />
                        <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>No requests found</Typography>
                        <Typography sx={{ fontSize: 11, color: C.muted }}>
                          Try another tab or clear the search.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.map((row) => {
                      const d = row.data || {};
                      const st = row.status || "Pending";
                      const [sc, ss] = STATUS_STYLE[st] || STATUS_STYLE.Pending;
                      const name = d.applicantName || d.staffName || "-";
                      const [ac, as] = tagColor(name);
                      return (
                        <TableRow key={row._id} sx={rowSx}>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box
                                sx={{
                                  width: 24, height: 24, borderRadius: R, bgcolor: as, color: ac,
                                  fontSize: 11, fontWeight: 700, display: "grid", placeItems: "center",
                                }}
                              >
                                {String(name).charAt(0).toUpperCase()}
                              </Box>
                              <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.ink }}>{name}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            {d.leaveTypeName ? <Chip size="small" label={d.leaveTypeName} sx={pill(C.indigo, C.indigoSoft)} /> : "-"}
                          </TableCell>
                          <TableCell sx={{ color: C.teal, fontWeight: 600 }}>{fmtDate(d.fromDate)}</TableCell>
                          <TableCell sx={{ color: C.amber, fontWeight: 600 }}>{fmtDate(d.toDate)}</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>{d.totalDays ?? "-"}</TableCell>
                          <TableCell sx={{ maxWidth: 240, color: C.muted }}>{d.reason || "-"}</TableCell>
                          <TableCell>
                            <Chip size="small" label={st} sx={pill(sc, ss)} />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              {st === "Pending" && (
                                <>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<ThumbUpAltOutlined sx={{ fontSize: 13 }} />}
                                    onClick={() => handleStatusChange(row._id, "Approved")}
                                    sx={smallAction(C.green, C.greenSoft, "#dcfce7")}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<ThumbDownAltOutlined sx={{ fontSize: 13 }} />}
                                    onClick={() => handleStatusChange(row._id, "Rejected")}
                                    sx={smallAction(C.red, C.redSoft, "#fee2e2")}
                                  >
                                    Reject
                                  </Button>
                                </>
                              )}
                              <Tooltip title="Delete" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => askDelete(e, row._id)}
                                  sx={{ borderRadius: R, color: C.red, bgcolor: C.redSoft, "&:hover": { bgcolor: "#fee2e2" } }}
                                >
                                  <DeleteOutline sx={{ fontSize: 16 }} />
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
          </CardContent>
        </Card>
      </Fade>

      {/* Delete confirm */}
      <Popover
        open={Boolean(delAnchor)}
        anchorEl={delAnchor}
        onClose={closeDelete}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { borderRadius: R, border: `1px solid ${C.line}`, borderTop: `3px solid ${C.red}` } }}
      >
        <Box sx={{ p: 1.75, maxWidth: 260 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" mb={1.25}>
            <ErrorOutline sx={{ fontSize: 17, color: C.red, mt: 0.1 }} />
            <Typography sx={{ fontSize: 12 }}>This leave request will be deleted permanently. Continue?</Typography>
          </Stack>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button size="small" variant="outlined" onClick={closeDelete} sx={ghostBtn}>
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={confirmDelete}
              sx={{ ...primaryBtn, bgcolor: C.red, "&:hover": { bgcolor: "#b91c1c" }, px: 1.5 }}
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Popover>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearLeaveNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error ? "error" : "success"}
          iconMapping={{ success: <CheckCircleOutline fontSize="inherit" /> }}
          onClose={() => dispatch(clearLeaveNotice())}
          sx={{ fontSize: 12, borderRadius: R, alignItems: "center" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}