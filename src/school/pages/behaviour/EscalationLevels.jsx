import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearBehaviourNotice,
  createEscalationLevel,
  deleteBehaviour,
  fetchEscalationLevels,
  updateEscalationLevel,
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
  OutlinedInput,
  Paper,
  Select,
  Snackbar,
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
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";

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

const actionBtn = (color, bg) => ({
  color,
  backgroundColor: "transparent",
  borderRadius: R_SM,
  p: 0.7,
  transition: EASE,
  "&:hover": { backgroundColor: bg },
});

const labelSx = { fontSize: "12px", fontWeight: 600, color: C.sub, mb: 0.6 };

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

const Req = () => (
  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>
    *
  </Box>
);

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

const initialForm = {
  levelNumber: 1,
  label: "",
  reviewers: [],
  status: "Active",
};

const REVIEWER_PALETTE = [
  { fg: C.blue, bg: C.blueBg },
  { fg: C.teal, bg: C.tealBg },
  { fg: C.violet, bg: C.violetBg },
  { fg: C.amber, bg: C.amberBg },
  { fg: C.rose, bg: C.roseBg },
  { fg: C.green, bg: C.greenBg },
];

const reviewerStyle = (name) => {
  let hash = 0;
  String(name)
    .split("")
    .forEach((ch) => {
      hash = (hash * 31 + ch.charCodeAt(0)) % 9973;
    });
  return REVIEWER_PALETTE[hash % REVIEWER_PALETTE.length];
};

export default function EscalationLevels() {
  const dispatch = useDispatch();
  const { escalationLevelsData, levelsLoading, saving, error, success } = useSelector(
    (state) => state.behaviour
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchEscalationLevels());
  }, [dispatch]);

  const levels = escalationLevelsData?.levels || [];
  const reviewers = escalationLevelsData?.reviewers || [];

  const openAddModal = () => {
    setEditingRecord(null);
    const nextLevel = levels.length
      ? Math.max(...levels.map((l) => Number(l.data?.levelNumber || 1))) + 1
      : 1;
    setForm({ ...initialForm, levelNumber: nextLevel });
    setLocalError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      levelNumber: d.levelNumber ?? 1,
      label: d.label || "",
      reviewers: Array.isArray(d.reviewers) ? d.reviewers : [],
      status: d.status || record.status || "Active",
    });
    setLocalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRecord(null);
    setLocalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    const levelNumber = Number(form.levelNumber);
    if (!Number.isFinite(levelNumber) || levelNumber < 1) {
      setLocalError("Level number must be 1 or greater.");
      return;
    }
    if (!form.reviewers.length) {
      setLocalError("Please pick at least one reviewer.");
      return;
    }

    const payload = {
      levelNumber: Math.floor(levelNumber),
      label: form.label.trim(),
      reviewers: form.reviewers,
      status: form.status,
    };

    const action = editingRecord
      ? await dispatch(updateEscalationLevel({ id: editingRecord._id, payload }))
      : await dispatch(createEscalationLevel(payload));

    if (!action.error) {
      closeModal();
      dispatch(fetchEscalationLevels());
    }
  };

  const handleDelete = async (id) => {
    await dispatch(deleteBehaviour({ resource: "escalation-levels", id }));
    dispatch(fetchEscalationLevels());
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
                Behaviour Escalation Levels
              </Typography>
              <Typography sx={{ fontSize: "12px", color: C.muted, mt: 0.25 }}>
                Who reviews a ticket at each level
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
              onClick={openAddModal}
              sx={primaryBtn}
            >
              Add Level
            </Button>
          </Box>

          {/* Table */}
          <TableContainer sx={tableWrapSx}>
            <Table size="small" sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow sx={headRowSx}>
                  <TableCell sx={{ width: 110 }}>Level</TableCell>
                  <TableCell>Label</TableCell>
                  <TableCell>Reviewers</TableCell>
                  <TableCell sx={{ width: 120 }}>Status</TableCell>
                  {levels.length > 0 && (
                    <TableCell align="right" sx={{ width: 100 }}>
                      Actions
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {levelsLoading ? (
                  <LoadingRow cols={5} />
                ) : levels.length === 0 ? (
                  <EmptyRow
                    cols={5}
                    text="No escalation levels yet"
                    hint="Add Level 1 to decide who reviews new tickets"
                    action={
                      <Button
                        size="small"
                        variant="contained"
                        onClick={openAddModal}
                        startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                        sx={primaryBtn}
                      >
                        Add first level
                      </Button>
                    }
                  />
                ) : (
                  levels.map((record) => {
                    const d = record.data || {};
                    const statusVal = d.status || record.status || "Active";
                    const isActive = statusVal === "Active";
                    const lv = levelStyle(d.levelNumber ?? 1);
                    return (
                      <TableRow key={record._id} sx={rowSx(lv.bg, lv.fg)}>
                        <TableCell>
                          <Tag label={`Level ${d.levelNumber ?? 1}`} fg={lv.fg} bg={lv.bg} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{d.label || "-"}</TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6 }}>
                            {(d.reviewers || []).map((rev) => {
                              const rs = reviewerStyle(rev);
                              return <Tag key={rev} label={rev} fg={rs.fg} bg={rs.bg} />;
                            })}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Tag
                            label={statusVal}
                            fg={isActive ? C.green : C.sub}
                            bg={isActive ? C.greenBg : "#eef1f6"}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.25 }}>
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={actionBtn(C.blue, C.blueBg)}
                              >
                                <EditOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(record._id)}
                                sx={actionBtn(C.rose, C.roseBg)}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>

      {/* Add / Edit Escalation Level Modal */}
      <Dialog open={modalOpen} onClose={closeModal} fullWidth maxWidth="sm" PaperProps={dialogPaper}>
        <DialogHeader
          icon={<LayersOutlinedIcon sx={{ fontSize: 20 }} />}
          title={editingRecord ? "Edit Escalation Level" : "Add Escalation Level"}
          subtitle="Choose who reviews tickets at this level"
          onClose={closeModal}
        />

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            {localError && (
              <Alert severity="error" sx={{ borderRadius: R_SM, fontSize: "12.5px", py: 0.25 }}>
                {localError}
              </Alert>
            )}

            <Box>
              <Typography sx={labelSx}>
                <Req />
                Level number
              </Typography>
              <TextField
                size="small"
                type="number"
                inputProps={{ min: 1 }}
                value={form.levelNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, levelNumber: e.target.value }))}
                sx={{ width: 110, ...fieldSx }}
              />
            </Box>

            <Box>
              <Typography sx={labelSx}>Label (optional)</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Class Teacher, Vice Principal"
                value={form.label}
                onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
                sx={fieldSx}
              />
            </Box>

            <Box>
              <Typography sx={labelSx}>
                <Req />
                Reviewers
              </Typography>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  multiple
                  displayEmpty
                  value={form.reviewers}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      reviewers:
                        typeof e.target.value === "string"
                          ? e.target.value.split(",")
                          : e.target.value,
                    }))
                  }
                  input={<OutlinedInput />}
                  MenuProps={{
                    PaperProps: { sx: { ...menuProps.PaperProps.sx, maxHeight: 280 } },
                  }}
                  renderValue={(selected) => {
                    if (!selected.length) {
                      return (
                        <Typography sx={{ fontSize: "12.5px", color: C.muted }}>
                          Pick reviewers for this level
                        </Typography>
                      );
                    }
                    return (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((val) => {
                          const rs = reviewerStyle(val);
                          return <Tag key={val} label={val} fg={rs.fg} bg={rs.bg} />;
                        })}
                      </Box>
                    );
                  }}
                >
                  {reviewers.length === 0 ? (
                    <MenuItem disabled value="">
                      No staff found
                    </MenuItem>
                  ) : (
                    reviewers.map((rev) => (
                      <MenuItem key={rev._id} value={rev.display}>
                        {rev.display}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={labelSx}>Status</Typography>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  value={form.status}
                  MenuProps={menuProps}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>

          <DialogActions sx={dialogActionsSx}>
            <Button variant="outlined" onClick={closeModal} sx={ghostBtn}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Saving..." : editingRecord ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Notice error={error} success={success} onClose={() => dispatch(clearBehaviourNotice())} />
    </Box>
  );
}