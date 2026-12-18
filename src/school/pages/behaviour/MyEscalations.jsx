import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearBehaviourNotice,
  fetchMyEscalations,
  updateEscalationTicketStatus,
} from "../../../state/behaviourSlice";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";

const C = {
  accent: "#ef5a29", accentDark: "#d9481a", accentBg: "#fff0ea",
  blue: "#2f6fed", blueBg: "#e9f0ff",
  teal: "#0f9d8a", tealBg: "#e3f6f3",
  violet: "#7c4dff", violetBg: "#f0eaff",
  amber: "#d98f00", amberBg: "#fff4d9",
  rose: "#e5365b", roseBg: "#ffe8ed",
  green: "#1fa35c", greenBg: "#e6f7ee",
  ink: "#1e293b", sub: "#475569", muted: "#94a3b8",
  line: "#e7eaf2", page: "#f3f5fb", head: "#f7f8fd",
};

const R = "4px";

const R_SM = "3px";

const EASE = "all 0.18s ease";

const RAINBOW = `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.green}, ${C.teal}, ${C.blue}, ${C.violet})`;

const BANNER_BG = `linear-gradient(90deg, ${C.accent} 0%, #f2762f 55%, ${C.amber} 100%)`;

const pageSx = { p: { xs: 1.5, sm: 2.5 }, bgcolor: C.page, minHeight: "100%" };

const paperSx = {
  borderRadius: R,
  overflow: "hidden",
  border: `1px solid ${C.line}`,
  bgcolor: "#ffffff",
  boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R_SM,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: "#dde2ec", transition: EASE },
    "&:hover fieldset": { borderColor: "#b6bfd0" },
    "&.Mui-focused fieldset": {
      borderColor: C.accent,
      borderWidth: "1px",
      boxShadow: `0 0 0 3px ${C.accentBg}`,
    },
  },
  "& .MuiInputBase-input::placeholder": { fontSize: "12.5px" },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      border: `1px solid ${C.line}`,
      boxShadow: "0 6px 18px rgba(30,41,59,0.10)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const primaryBtn = {
  backgroundColor: C.accent,
  color: "#fff",
  "&:hover": { backgroundColor: C.accentDark },
  textTransform: "none",
  fontWeight: 600,
  fontSize: "12.5px",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
  "&.Mui-disabled": { backgroundColor: "#eef1f6", color: "#b3bccb" },
};

const ghostBtn = {
  textTransform: "none",
  fontWeight: 500,
  fontSize: "12.5px",
  borderRadius: R_SM,
  borderColor: "#d5dbe6",
  color: C.sub,
  px: 1.75,
  py: 0.7,
  transition: EASE,
  "&:hover": { borderColor: "#b6bfd0", backgroundColor: C.head },
};

const tableWrapSx = { border: `1px solid ${C.line}`, borderRadius: R, overflowX: "auto" };

const headRowSx = {
  bgcolor: C.head,
  "& th": {
    fontWeight: 700,
    fontSize: "12px",
    color: C.sub,
    py: 1.25,
    whiteSpace: "nowrap",
    borderBottom: `1px solid ${C.line}`,
  },
};

const rowSx = (hoverBg = C.head, accent) => ({
  transition: "background-color 0.15s ease",
  "&:hover": { backgroundColor: `${hoverBg} !important` },
  "&:last-of-type td": { borderBottom: "none" },
  "& td": { fontSize: "12.5px", color: C.ink, py: 1, borderBottom: `1px solid ${C.line}` },
  ...(accent ? { "& td:first-of-type": { borderLeft: `3px solid ${accent}` } } : {}),
});

const dialogPaper = { sx: { borderRadius: R, overflow: "hidden" } };

const dialogActionsSx = { px: 2.5, py: 1.5, gap: 1, borderTop: `1px solid ${C.line}`, bgcolor: C.head };

const statusStyle = (status) =>
  String(status).toLowerCase() === "closed"
    ? { fg: C.green, bg: C.greenBg }
    : { fg: C.amber, bg: C.amberBg };

const scoreStyle = (n) =>
  Number(n) > 0 ? { fg: C.green, bg: C.greenBg } : Number(n) < 0 ? { fg: C.rose, bg: C.roseBg } : { fg: C.sub, bg: "#eef1f6" };

const LEVEL_PALETTE = [
  { fg: C.blue, bg: C.blueBg },
  { fg: C.teal, bg: C.tealBg },
  { fg: C.amber, bg: C.amberBg },
  { fg: C.violet, bg: C.violetBg },
  { fg: C.rose, bg: C.roseBg },
];

const levelStyle = (v) => {
  const n = Number(String(v).replace(/\D/g, "")) || 1;
  return LEVEL_PALETTE[(n - 1) % LEVEL_PALETTE.length];
};

function Tag({ label, fg, bg, onClick, title }) {
  return (
    <Box
      component={onClick ? "button" : "span"}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      title={title}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 0.9,
        py: 0.2,
        fontFamily: "inherit",
        fontSize: "11.5px",
        fontWeight: 700,
        lineHeight: "18px",
        color: fg,
        bgcolor: bg,
        border: `1px solid ${fg}33`,
        borderRadius: R_SM,
        whiteSpace: "nowrap",
        cursor: onClick ? "pointer" : "default",
        transition: EASE,
        ...(onClick ? { "&:hover": { bgcolor: `${fg}22` } } : {}),
      }}
    >
      {label}
    </Box>
  );
}

function EmptyBox({ icon, text, hint, action, color = C.accent, bg = C.accentBg }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, py: 1 }}>
      <Box sx={{ width: 46, height: 46, display: "grid", placeItems: "center", bgcolor: bg, borderRadius: R, color }}>
        {icon || <InboxOutlinedIcon sx={{ fontSize: 26 }} />}
      </Box>
      <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.sub }}>{text}</Typography>
      {hint && <Typography sx={{ fontSize: "11.5px", color: C.muted }}>{hint}</Typography>}
      {action}
    </Box>
  );
}

function EmptyRow({ cols, ...rest }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} align="center" sx={{ py: 5, borderBottom: "none" }}>
        <EmptyBox {...rest} />
      </TableCell>
    </TableRow>
  );
}

function LoadingRow({ cols }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} align="center" sx={{ py: 7, borderBottom: "none" }}>
        <CircularProgress size={26} sx={{ color: C.accent }} />
      </TableCell>
    </TableRow>
  );
}

function DialogHeader({ icon, title, subtitle, onClose }) {
  return (
    <Box>
      <Box sx={{ height: 3, background: RAINBOW }} />
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          background: BANNER_BG,
          color: "#ffffff",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {icon}
            <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{title}</Typography>
          </Box>
          {subtitle && (
            <Typography sx={{ fontSize: "11.5px", opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>
          )}
        </Box>
        <IconButton
          size="small"
          aria-label="Close"
          onClick={onClose}
          sx={{ color: "#ffffff", borderRadius: R_SM, "&:hover": { bgcolor: "rgba(255,255,255,0.18)" } }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

function Seg({ options, value, onChange }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        p: 0.4,
        gap: 0.4,
        bgcolor: C.head,
        border: `1px solid ${C.line}`,
        borderRadius: R,
      }}
    >
      {options.map((o) => {
        const active = value === o.value;
        const color = o.color || C.accent;
        return (
          <Box
            key={o.value}
            component="button"
            type="button"
            onClick={() => onChange(o.value)}
            sx={{
              px: 1.5,
              py: 0.5,
              border: 0,
              borderRadius: R_SM,
              fontFamily: "inherit",
              fontSize: "12px",
              fontWeight: active ? 700 : 500,
              cursor: "pointer",
              color: active ? "#fff" : C.sub,
              bgcolor: active ? color : "transparent",
              transition: EASE,
              "&:hover": { bgcolor: active ? color : `${color}1a`, color: active ? "#fff" : color },
              "&:focus-visible": { outline: `2px solid ${color}`, outlineOffset: 1 },
            }}
          >
            {o.label}
          </Box>
        );
      })}
    </Box>
  );
}

function Notice({ error, success, onClose }) {
  return (
    <Snackbar
      open={Boolean(error || success)}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        severity={error ? "error" : "success"}
        onClose={onClose}
        variant="filled"
        sx={{ borderRadius: R, fontSize: "12.5px" }}
      >
        {error || success}
      </Alert>
    </Snackbar>
  );
}

const LEVEL_OPTIONS = ["All levels", "Level 1", "Level 2", "Level 3", "Level 4", "Level 5"];

const STATUS_TABS = [
  { value: "All", label: "All", color: C.ink },
  { value: "Open", label: "Open", color: C.amber },
  { value: "Closed", label: "Closed", color: C.green },
];

const DetailRow = ({ label, children }) => (
  <Box sx={{ display: "flex", gap: 1.5, py: 0.9, borderBottom: `1px solid ${C.line}` }}>
    <Typography sx={{ width: 90, flexShrink: 0, fontSize: "12px", fontWeight: 600, color: C.muted }}>
      {label}
    </Typography>
    <Box sx={{ fontSize: "12.5px", color: C.ink, minWidth: 0, wordBreak: "break-word" }}>{children}</Box>
  </Box>
);

export default function MyEscalations() {
  const dispatch = useDispatch();
  const { myEscalationsList, myEscalationsLoading, error, success } = useSelector(
    (state) => state.behaviour
  );

  const [status, setStatus] = useState("Open");
  const [level, setLevel] = useState("All levels");
  const [selectedRow, setSelectedRow] = useState(null);

  const loadData = () => {
    dispatch(fetchMyEscalations({ status, level }));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, level]);

  const handleToggleStatus = async (row) => {
    const nextStatus = row.status === "Closed" ? "Open" : "Closed";
    await dispatch(updateEscalationTicketStatus({ id: row._id, status: nextStatus }));
    setSelectedRow(null);
    loadData();
  };

  return (
    <Box sx={pageSx}>
      <Paper elevation={0} sx={paperSx}>
        <Box sx={{ height: 3, background: RAINBOW }} />
        <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 700, color: C.ink }}>
                Escalations assigned to me
              </Typography>
              <Typography sx={{ fontSize: "12px", color: C.muted, mt: 0.25 }}>
                Click a ticket to read it, then close or reopen it
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
              <Seg options={STATUS_TABS} value={status} onChange={setStatus} />

              <FormControl size="small" sx={{ minWidth: 125, ...fieldSx }}>
                <Select value={level} MenuProps={menuProps} onChange={(e) => setLevel(e.target.value)}>
                  {LEVEL_OPTIONS.map((lvl) => (
                    <MenuItem key={lvl} value={lvl}>
                      {lvl}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Tooltip title="Refresh" arrow>
                <IconButton
                  size="small"
                  aria-label="Refresh"
                  onClick={loadData}
                  sx={{
                    border: "1px solid #d5dbe6",
                    borderRadius: R_SM,
                    width: 34,
                    height: 34,
                    color: C.teal,
                    transition: EASE,
                    "&:hover": { bgcolor: C.tealBg, borderColor: C.teal },
                  }}
                >
                  <RefreshIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer sx={tableWrapSx}>
            <Table size="small" sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow sx={headRowSx}>
                  <TableCell>Ticket</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Raised By</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {myEscalationsLoading ? (
                  <LoadingRow cols={8} />
                ) : myEscalationsList.length === 0 ? (
                  <EmptyRow cols={8} text="Nothing assigned to you here" hint="Try another status or level" />
                ) : (
                  myEscalationsList.map((row) => {
                    const st = statusStyle(row.status);
                    const lv = levelStyle(row.level);
                    return (
                      <TableRow
                        key={row._id}
                        onClick={() => setSelectedRow(row)}
                        sx={{ cursor: "pointer", ...rowSx(st.bg, st.fg) }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: C.accent }}>{row.ticketNo}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{row.studentName}</TableCell>
                        <TableCell>{row.className}</TableCell>
                        <TableCell>{row.category}</TableCell>
                        <TableCell>
                          <Tag
                            label={row.score ?? 0}
                            fg={scoreStyle(row.score ?? 0).fg}
                            bg={scoreStyle(row.score ?? 0).bg}
                          />
                        </TableCell>
                        <TableCell>
                          <Tag label={row.level} fg={lv.fg} bg={lv.bg} />
                        </TableCell>
                        <TableCell>
                          <Tag label={row.status} fg={st.fg} bg={st.bg} />
                        </TableCell>
                        <TableCell>{row.raisedBy}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>

      {/* Ticket Detail Dialog */}
      <Dialog
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={dialogPaper}
      >
        <DialogHeader
          icon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 20 }} />}
          title={`Ticket ${selectedRow?.ticketNo || ""}`}
          subtitle="Escalation details"
          onClose={() => setSelectedRow(null)}
        />
        <DialogContent sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
          {selectedRow && (
            <Box>
              <DetailRow label="Student">
                {selectedRow.studentName} ({selectedRow.className})
              </DetailRow>
              <DetailRow label="Category">{selectedRow.category}</DetailRow>
              <DetailRow label="Level">
                <Tag
                  label={selectedRow.level}
                  fg={levelStyle(selectedRow.level).fg}
                  bg={levelStyle(selectedRow.level).bg}
                />
              </DetailRow>
              <DetailRow label="Status">
                <Tag
                  label={selectedRow.status}
                  fg={statusStyle(selectedRow.status).fg}
                  bg={statusStyle(selectedRow.status).bg}
                />
              </DetailRow>
              <DetailRow label="Message">{selectedRow.message || "-"}</DetailRow>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={dialogActionsSx}>
          <Button variant="outlined" onClick={() => setSelectedRow(null)} sx={ghostBtn}>
            Close
          </Button>
          {selectedRow && (
            <Button
              variant="contained"
              onClick={() => handleToggleStatus(selectedRow)}
              sx={{
                ...primaryBtn,
                bgcolor: selectedRow.status === "Closed" ? C.amber : C.green,
                "&:hover": { bgcolor: selectedRow.status === "Closed" ? "#b87900" : "#188a4d" },
              }}
            >
              {selectedRow.status === "Closed" ? "Reopen Ticket" : "Close Ticket"}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Notice error={error} success={success} onClose={() => dispatch(clearBehaviourNotice())} />
    </Box>
  );
}