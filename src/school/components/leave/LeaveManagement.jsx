import React, { useState, useEffect } from "react";
import {
  Avatar,
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Tabs,
  Tab,
  Tooltip,
} from "@mui/material";
import { keyframes } from "@mui/system";
import {
  Add,
  Check,
  Close,
  EventNote as LeaveIcon,
  Inbox as EmptyIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import axios from "axios";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import CustomizedSnackbars from "../../../basic utility components/CustomizedSnackbars";

// ── Design tokens ────────────────────────────────────────────────────────────
const RADIUS = "4px"; // sab boxes me sirf halka corner
const C = {
  violet: "#6a1b9a",
  violetDark: "#4a148c",
  indigo: "#4f46e5",
  blue: "#1565c0",
  pink: "#d81b60",
  orange: "#ef6c00",
  teal: "#00897b",
  green: "#2e7d32",
  red: "#d32f2f",
};
const RAINBOW = `linear-gradient(90deg, ${C.violet}, ${C.blue}, ${C.teal}, ${C.orange}, ${C.pink})`;
const FS = { xs: "0.7rem", sm: "0.75rem", md: "0.8rem" };

const TAB_COLORS = [C.violet, C.orange, C.green, C.red];
const STATUS_STYLE = {
  Pending: { bg: "#fff3e0", fg: "#e65100", accent: C.orange },
  Approved: { bg: "#e8f5e9", fg: C.green, accent: C.green },
  Rejected: { bg: "#ffebee", fg: C.red, accent: C.red },
};
const LEAVE_TYPE_STYLE = {
  "Sick Leave": { bg: "#ffebee", fg: "#c62828" },
  "Casual Leave": { bg: "#e3f2fd", fg: C.blue },
  "Emergency Leave": { bg: "#fff3e0", fg: "#e65100" },
  "Maternity Leave": { bg: "#fce4ec", fg: "#c2185b" },
  Other: { bg: "#e0f2f1", fg: "#00796b" },
};
const AVATAR_COLORS = [C.violet, C.blue, C.pink, C.teal, C.orange, "#5e35b1", "#00838f"];
const DETAIL_COLORS = [C.violet, C.blue, C.orange, C.teal];

const statusStyle = (status) => STATUS_STYLE[status] || { bg: "#eceff1", fg: "#546e7a", accent: "#78909c" };
const leaveTypeStyle = (type) => LEAVE_TYPE_STYLE[type] || { bg: "#ede7f6", fg: C.violet };
const avatarColor = (name = "") =>
  AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

// ── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

// ── Shared sx ────────────────────────────────────────────────────────────────
const headCell = {
  fontWeight: 600,
  color: C.violetDark,
  fontSize: FS.xs,
  letterSpacing: "0.02em",
  whiteSpace: "nowrap",
  py: 1,
  borderBottom: `2px solid ${C.violet}22`,
};
const bodyCell = { fontSize: FS.sm, py: 0.75, borderBottomColor: "#f0e9f5" };
const chipSx = (bg, fg) => ({
  backgroundColor: bg,
  color: fg,
  fontSize: FS.xs,
  fontWeight: 600,
  height: 20,
  borderRadius: "3px",
  "& .MuiChip-label": { px: 0.9 },
});
const cardSx = {
  borderRadius: RADIUS,
  border: "1px solid #e9def2",
  borderTop: "3px solid",
  borderImage: `${RAINBOW} 1`,
  boxShadow: "0 2px 10px rgba(106,27,154,0.07)",
};
const fieldSx = {
  "& .MuiInputBase-root": {
    borderRadius: RADIUS,
    backgroundColor: "#fff",
    transition: "box-shadow .2s ease, background-color .2s ease",
  },
  "& .MuiInputBase-input": { fontSize: FS.md },
  "& .MuiInputLabel-root": { fontSize: FS.md, color: "#6b7280" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#d9dce3", transition: "border-color .2s ease" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#a5b4fc" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo, borderWidth: 1 },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${C.indigo}1f` },
  "& .MuiInputLabel-root.Mui-focused": { color: C.indigo },
};
const dialogPaperSx = {
  borderRadius: RADIUS,
  overflow: "hidden",
  boxShadow: "0 20px 50px rgba(79,70,229,0.25)",
};
const dialogTitleSx = {
  background: "linear-gradient(90deg, #ede9fe 0%, #fdeaf3 100%)",
  color: C.indigo,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  py: 1.25,
};
const cancelBtnSx = {
  textTransform: "none",
  fontSize: FS.md,
  color: C.indigo,
  borderRadius: RADIUS,
  "&:hover": { backgroundColor: "#eef2ff" },
};

const DialogHeader = ({ title, onClose }) => (
  <>
    <Box sx={{ height: 4, background: RAINBOW, flexShrink: 0 }} />
    <DialogTitle sx={dialogTitleSx}>
      <Typography sx={{ fontSize: "1.05rem", fontWeight: 600 }}>{title}</Typography>
      <IconButton
        onClick={onClose}
        size="small"
        sx={{
          color: C.indigo,
          borderRadius: RADIUS,
          transition: "transform .25s ease, background-color .2s ease",
          "&:hover": { backgroundColor: "#ffffff99", transform: "rotate(90deg)" },
        }}
      >
        <Close fontSize="small" />
      </IconButton>
    </DialogTitle>
  </>
);

const LeaveManagement = () => {
  useDocumentTitle("Leave Management");
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openApprovalDialog, setOpenApprovalDialog] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [tabValue, setTabValue] = useState(0);

  const [formData, setFormData] = useState({
    leave_type: "Sick Leave",
    from_date: "",
    to_date: "",
    reason: "",
  });

  const [approvalData, setApprovalData] = useState({
    status: "Approved",
    remarks: "",
  });

  useEffect(() => {
    fetchLeaves();
  }, [tabValue]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params = {};
      if (tabValue === 1) params.status = "Pending";
      if (tabValue === 2) params.status = "Approved";
      if (tabValue === 3) params.status = "Rejected";

      const response = await axios.get("/api/leave/all", { params });
      setLeaves(response.data.data || []);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      setSnackbar({ open: true, message: "Error fetching leaves", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      leave_type: "Sick Leave",
      from_date: "",
      to_date: "",
      reason: "",
    });
    setOpenDialog(true);
  };

  const handleOpenApprovalDialog = (leave) => {
    setSelectedLeave(leave);
    setApprovalData({
      status: "Approved",
      remarks: "",
    });
    setOpenApprovalDialog(true);
  };

  const handleSubmit = async () => {
    try {
      await axios.post("/api/leave/apply", formData);
      setSnackbar({ open: true, message: "Leave application submitted successfully", severity: "success" });
      setOpenDialog(false);
      fetchLeaves();
    } catch (error) {
      console.error("Error applying leave:", error);
      setSnackbar({ open: true, message: "Error applying leave", severity: "error" });
    }
  };

  const handleApproval = async () => {
    try {
      await axios.put(`/api/leave/${selectedLeave._id}/status`, approvalData);
      setSnackbar({
        open: true,
        message: `Leave ${approvalData.status.toLowerCase()} successfully`,
        severity: "success",
      });
      setOpenApprovalDialog(false);
      fetchLeaves();
    } catch (error) {
      console.error("Error updating leave status:", error);
      setSnackbar({ open: true, message: "Error updating leave status", severity: "error" });
    }
  };

  const tabs = ["All Leaves", "Pending", "Approved", "Rejected"];
  const isApprove = approvalData.status === "Approved";
  const decisionColor = isApprove ? C.green : C.red;

  const approvalDetails = selectedLeave
    ? [
        ["Applicant", selectedLeave.applicant?.name],
        ["Leave Type", selectedLeave.leave_type],
        ["Duration", `${selectedLeave.days} days`],
        ["Reason", selectedLeave.reason],
      ]
    : [];

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f6f0fb 0%, #eef4fd 50%, #fdf0f5 100%)",
        "@media (prefers-reduced-motion: reduce)": {
          "& *": { animation: "none !important", transition: "none !important" },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          mb: 2,
          display: "flex",
          flexWrap: "wrap",
          gap: 1.5,
          justifyContent: "space-between",
          alignItems: "center",
          animation: `${fadeUp} .4s ease both`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
              boxShadow: `0 4px 10px ${C.violet}40`,
            }}
          >
            <LeaveIcon sx={{ fontSize: 20 }} />
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: { xs: "1rem", sm: "1.2rem" }, color: C.violetDark }}>
            Leave Management
          </Typography>
        </Box>
        <Button
          variant="contained"
          disableElevation
          startIcon={<Add sx={{ fontSize: "1rem !important" }} />}
          onClick={handleOpenDialog}
          sx={{
            background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
            textTransform: "none",
            fontSize: FS.sm,
            fontWeight: 600,
            px: 2,
            py: 0.7,
            borderRadius: RADIUS,
            boxShadow: `0 3px 8px ${C.violet}40`,
            transition: "transform .2s ease, box-shadow .2s ease, filter .2s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: `0 6px 14px ${C.violet}55`,
              filter: "brightness(1.08)",
            },
            "&:active": { transform: "translateY(0)" },
          }}
        >
          Apply Leave
        </Button>
      </Box>

      {/* Tabs */}
      <Paper elevation={0} sx={{ ...cardSx, mb: 1.5, animation: `${fadeUp} .45s ease .1s both` }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          TabIndicatorProps={{
            sx: { backgroundColor: TAB_COLORS[tabValue], height: 3, transition: "all .3s ease" },
          }}
          sx={{ minHeight: 40 }}
        >
          {tabs.map((label, i) => (
            <Tab
              key={label}
              label={label}
              disableRipple
              sx={{
                minHeight: 40,
                textTransform: "none",
                fontWeight: 600,
                fontSize: FS.md,
                color: "#78909c",
                transition: "color .25s ease, background-color .25s ease",
                "&:hover": { backgroundColor: `${TAB_COLORS[i]}0d`, color: TAB_COLORS[i] },
                "&.Mui-selected": { color: TAB_COLORS[i] },
              }}
            />
          ))}
        </Tabs>
      </Paper>

      {loading ? (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", p: 5 }}>
          <CircularProgress size={28} thickness={4} sx={{ color: C.violet }} />
          <Typography sx={{ fontSize: FS.sm, color: "text.secondary", mt: 1 }}>Loading leaves...</Typography>
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            ...cardSx,
            overflowX: "auto",
            boxShadow: "0 2px 12px rgba(106,27,154,0.08)",
            animation: `${fadeUp} .5s ease .18s both`,
          }}
        >
          <Table size="small" sx={{ minWidth: 860 }}>
            <TableHead sx={{ background: "linear-gradient(90deg, #f3e5f5 0%, #e3f2fd 50%, #fce4ec 100%)" }}>
              <TableRow>
                <TableCell sx={headCell}>Applicant</TableCell>
                <TableCell sx={headCell}>Type</TableCell>
                <TableCell sx={headCell}>Leave Type</TableCell>
                <TableCell sx={headCell}>From Date</TableCell>
                <TableCell sx={headCell}>To Date</TableCell>
                <TableCell sx={headCell}>Days</TableCell>
                <TableCell sx={headCell}>Reason</TableCell>
                <TableCell sx={headCell}>Status</TableCell>
                <TableCell sx={headCell} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaves.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5, border: 0 }}>
                    <EmptyIcon sx={{ fontSize: 40, color: "#ce93d8", animation: `${popIn} .5s ease both` }} />
                    <Typography sx={{ fontSize: FS.md, color: "text.secondary" }}>
                      No leave applications found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                leaves.map((leave, index) => {
                  const st = statusStyle(leave.status);
                  const lt = leaveTypeStyle(leave.leave_type);
                  const name = leave.applicant?.name;
                  return (
                    <TableRow
                      key={leave._id}
                      hover
                      sx={{
                        animation: `${fadeUp} .35s ease both`,
                        animationDelay: `${Math.min(index, 12) * 30}ms`,
                        transition: "background-color .2s ease",
                        "& td:first-of-type": {
                          borderLeft: "3px solid transparent",
                          transition: "border-color .2s ease",
                        },
                        "&:hover": { backgroundColor: `${st.accent}0d !important` },
                        "&:hover td:first-of-type": { borderLeftColor: st.accent },
                        "&:hover .row-avatar": { transform: "scale(1.1)" },
                      }}
                    >
                      <TableCell sx={bodyCell}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Avatar
                            className="row-avatar"
                            variant="rounded"
                            sx={{
                              width: 26,
                              height: 26,
                              borderRadius: "3px",
                              bgcolor: avatarColor(name),
                              fontSize: FS.xs,
                              fontWeight: 600,
                              transition: "transform .25s ease",
                            }}
                          >
                            {name?.charAt(0)?.toUpperCase()}
                          </Avatar>
                          <Box component="span" sx={{ fontWeight: 600 }}>
                            {name}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        {leave.applicant_type && (
                          <Chip label={leave.applicant_type} size="small" sx={chipSx("#e0f2f1", "#00796b")} />
                        )}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={leave.leave_type} size="small" sx={chipSx(lt.bg, lt.fg)} />
                      </TableCell>
                      <TableCell sx={bodyCell}>{new Date(leave.from_date).toLocaleDateString()}</TableCell>
                      <TableCell sx={bodyCell}>{new Date(leave.to_date).toLocaleDateString()}</TableCell>
                      <TableCell sx={{ ...bodyCell, fontWeight: 700, color: C.blue }}>{leave.days}</TableCell>
                      <TableCell sx={{ ...bodyCell, maxWidth: 220 }}>
                        <Typography noWrap sx={{ fontSize: FS.sm }} title={leave.reason}>
                          {leave.reason}
                        </Typography>
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={leave.status} size="small" sx={chipSx(st.bg, st.fg)} />
                      </TableCell>
                      <TableCell align="center" sx={bodyCell}>
                        {leave.status === "Pending" && (
                          <Tooltip title="Approve / Reject">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenApprovalDialog(leave)}
                              sx={{
                                color: C.green,
                                borderRadius: RADIUS,
                                transition: "all .2s ease",
                                "&:hover": { backgroundColor: "#e8f5e9", transform: "translateY(-2px)" },
                              }}
                            >
                              <Check sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Apply Leave Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        transitionDuration={250}
        PaperProps={{ sx: dialogPaperSx }}
      >
        <DialogHeader title="Apply for Leave" onClose={() => setOpenDialog(false)} />
        <DialogContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75, mt: 2 }}>
            <TextField
              select
              size="small"
              label="Leave Type"
              value={formData.leave_type}
              onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
              required
              sx={fieldSx}
            >
              {["Sick Leave", "Casual Leave", "Emergency Leave", "Maternity Leave", "Other"].map((t) => (
                <MenuItem key={t} value={t} sx={{ fontSize: FS.md }}>
                  {t}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="From Date"
              type="date"
              size="small"
              value={formData.from_date}
              onChange={(e) => setFormData({ ...formData, from_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              required
              sx={fieldSx}
            />

            <TextField
              label="To Date"
              type="date"
              size="small"
              value={formData.to_date}
              onChange={(e) => setFormData({ ...formData, to_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              required
              sx={fieldSx}
            />

            <TextField
              label="Reason"
              size="small"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              multiline
              rows={4}
              required
              sx={fieldSx}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #eceef3" }}>
          <Button onClick={() => setOpenDialog(false)} size="small" sx={cancelBtnSx}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disableElevation
            size="small"
            startIcon={<SendIcon sx={{ fontSize: "1rem !important" }} />}
            sx={{
              textTransform: "none",
              fontSize: FS.md,
              px: 2,
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${C.indigo}, #7c3aed)`,
              transition: "transform .2s ease, box-shadow .2s ease",
              "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${C.indigo}55` },
            }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog
        open={openApprovalDialog}
        onClose={() => setOpenApprovalDialog(false)}
        maxWidth="sm"
        fullWidth
        transitionDuration={250}
        PaperProps={{ sx: dialogPaperSx }}
      >
        <DialogHeader title="Approve/Reject Leave" onClose={() => setOpenApprovalDialog(false)} />
        <DialogContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          {selectedLeave && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2 }}>
              {approvalDetails.map(([label, value], i) => {
                const accent = DETAIL_COLORS[i % DETAIL_COLORS.length];
                return (
                  <Box
                    key={label}
                    sx={{
                      px: 1.25,
                      py: 0.9,
                      borderRadius: RADIUS,
                      backgroundColor: `${accent}0d`,
                      borderLeft: `3px solid ${accent}`,
                      animation: `${fadeUp} .4s ease both`,
                      animationDelay: `${i * 45}ms`,
                      transition: "transform .2s ease, box-shadow .2s ease",
                      "&:hover": { transform: "translateY(-2px)", boxShadow: `0 4px 10px ${accent}30` },
                    }}
                  >
                    <Typography sx={{ fontSize: FS.xs, color: "text.secondary" }}>{label}</Typography>
                    <Typography sx={{ fontSize: FS.md, fontWeight: 600, wordBreak: "break-word" }}>
                      {value}
                    </Typography>
                  </Box>
                );
              })}

              <TextField
                select
                size="small"
                label="Decision"
                value={approvalData.status}
                onChange={(e) => setApprovalData({ ...approvalData, status: e.target.value })}
                required
                sx={{ ...fieldSx, mt: 0.75 }}
              >
                <MenuItem value="Approved" sx={{ fontSize: FS.md, color: C.green }}>
                  Approve
                </MenuItem>
                <MenuItem value="Rejected" sx={{ fontSize: FS.md, color: C.red }}>
                  Reject
                </MenuItem>
              </TextField>

              <TextField
                label="Remarks"
                size="small"
                value={approvalData.remarks}
                onChange={(e) => setApprovalData({ ...approvalData, remarks: e.target.value })}
                multiline
                rows={3}
                sx={fieldSx}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #eceef3" }}>
          <Button onClick={() => setOpenApprovalDialog(false)} size="small" sx={cancelBtnSx}>
            Cancel
          </Button>
          <Button
            onClick={handleApproval}
            variant="contained"
            disableElevation
            size="small"
            sx={{
              textTransform: "none",
              fontSize: FS.md,
              px: 2,
              borderRadius: RADIUS,
              background: isApprove
                ? `linear-gradient(135deg, ${C.green}, #43a047)`
                : `linear-gradient(135deg, ${C.red}, #ef5350)`,
              transition: "transform .2s ease, box-shadow .2s ease",
              "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${decisionColor}55` },
            }}
          >
            {isApprove ? "Approve" : "Reject"}
          </Button>
        </DialogActions>
      </Dialog>

      {snackbar.open && (
        <CustomizedSnackbars
          type={snackbar.severity}
          message={snackbar.message}
          reset={() => setSnackbar({ ...snackbar, open: false })}
        />
      )}
    </Box>
  );
};

export default LeaveManagement;