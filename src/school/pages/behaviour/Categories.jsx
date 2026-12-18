import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearBehaviourNotice,
  createBehaviourCategory,
  deleteBehaviour,
  fetchBehaviourCategories,
  updateBehaviourCategory,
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
  FormHelperText,
  Grid,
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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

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

const initialForm = {
  group: "",
  type: "Positive",
  tag: "",
  score: 1,
  description: "",
  active: true,
};

const TYPE_STYLE = {
  Positive: { fg: C.green, bg: C.greenBg },
  Negative: { fg: C.rose, bg: C.roseBg },
};

const TYPE_TABS = [
  { value: "All", label: "All", color: C.ink },
  { value: "Positive", label: "Positive", color: C.green },
  { value: "Negative", label: "Negative", color: C.rose },
];

function OnOff({ checked, onChange }) {
  return (
    <Box
      component="button"
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      sx={{
        display: "inline-flex",
        flexDirection: checked ? "row" : "row-reverse",
        alignItems: "center",
        gap: 0.75,
        px: 0.5,
        py: 0.4,
        border: 0,
        borderRadius: R_SM,
        bgcolor: checked ? C.green : "#cbd5e1",
        color: "#ffffff",
        fontFamily: "inherit",
        fontSize: "11.5px",
        fontWeight: 700,
        cursor: "pointer",
        transition: EASE,
        "&:focus-visible": { outline: `2px solid ${C.green}`, outlineOffset: 2 },
      }}
    >
      <Box component="span" sx={{ px: 0.5 }}>
        {checked ? "On" : "Off"}
      </Box>
      <Box sx={{ width: 16, height: 16, borderRadius: "2px", bgcolor: "#ffffff" }} />
    </Box>
  );
}

const TypeDot = ({ type }) => (
  <Box
    component="span"
    sx={{
      display: "inline-block",
      width: 8,
      height: 8,
      mr: 1,
      borderRadius: "2px",
      bgcolor: (TYPE_STYLE[type] || TYPE_STYLE.Positive).fg,
    }}
  />
);

export default function Categories() {
  const dispatch = useDispatch();
  const { categoriesList, categoriesLoading, saving, error, success } = useSelector(
    (state) => state.behaviour
  );

  const [typeFilter, setTypeFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchBehaviourCategories(typeFilter));
  }, [dispatch, typeFilter]);

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setLocalError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      group: d.group || "",
      type: d.type === "Negative" ? "Negative" : "Positive",
      tag: d.tag || d.name || "",
      score: Math.abs(Number(d.score ?? d.points ?? 1)) || 1,
      description: d.description || "",
      active: d.active !== false && record.status !== "Inactive",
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

    if (!form.group.trim()) {
      setLocalError("Group / Name is required.");
      return;
    }
    if (!form.tag.trim()) {
      setLocalError("Tag is required.");
      return;
    }
    const numScore = Math.abs(Number(form.score));
    if (!Number.isFinite(numScore) || numScore <= 0) {
      setLocalError("Score must be a valid number greater than 0.");
      return;
    }

    const payload = {
      group: form.group.trim(),
      tag: form.tag.trim(),
      type: form.type,
      score: numScore,
      description: form.description.trim(),
      active: Boolean(form.active),
    };

    const action = editingRecord
      ? await dispatch(updateBehaviourCategory({ id: editingRecord._id, payload }))
      : await dispatch(createBehaviourCategory(payload));

    if (!action.error) {
      closeModal();
      dispatch(fetchBehaviourCategories(typeFilter));
    }
  };

  const handleToggleActive = async (record) => {
    const d = record.data || {};
    const nextActive = !(d.active !== false && record.status !== "Inactive");
    await dispatch(
      updateBehaviourCategory({
        id: record._id,
        payload: {
          group: d.group || "",
          tag: d.tag || d.name || "",
          type: d.type || "Positive",
          score: Math.abs(Number(d.score ?? d.points ?? 1)) || 1,
          description: d.description || "",
          active: nextActive,
        },
      })
    );
    dispatch(fetchBehaviourCategories(typeFilter));
  };

  const handleDelete = async (id) => {
    await dispatch(deleteBehaviour({ resource: "categories", id }));
    dispatch(fetchBehaviourCategories(typeFilter));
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
                Behaviour Categories
              </Typography>
              <Typography sx={{ fontSize: "12px", color: C.muted, mt: 0.25 }}>
                Tags and scores teachers pick when logging behaviour
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
              <Seg options={TYPE_TABS} value={typeFilter} onChange={setTypeFilter} />
              <Button
                variant="contained"
                startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
                onClick={openAddModal}
                sx={primaryBtn}
              >
                Add Category
              </Button>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer sx={tableWrapSx}>
            <Table size="small" sx={{ minWidth: 640 }}>
              <TableHead>
                <TableRow sx={headRowSx}>
                  <TableCell>Group</TableCell>
                  <TableCell>Tag</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right" sx={{ width: 110 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categoriesLoading ? (
                  <LoadingRow cols={6} />
                ) : categoriesList.length === 0 ? (
                  <EmptyRow
                    cols={6}
                    text="No categories yet"
                    hint="Add a category to start logging behaviour"
                    action={
                      <Button
                        size="small"
                        variant="contained"
                        onClick={openAddModal}
                        startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                        sx={primaryBtn}
                      >
                        Add your first category
                      </Button>
                    }
                  />
                ) : (
                  categoriesList.map((record) => {
                    const d = record.data || {};
                    const isPos = d.type !== "Negative";
                    const t = isPos ? TYPE_STYLE.Positive : TYPE_STYLE.Negative;
                    const isActive = d.active !== false && record.status !== "Inactive";
                    const scoreVal = d.score ?? d.points ?? (isPos ? 1 : -1);
                    return (
                      <TableRow key={record._id} sx={rowSx(t.bg, t.fg)}>
                        <TableCell sx={{ fontWeight: 600 }}>{d.group || "-"}</TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 500, color: C.ink }}>
                            {d.tag || d.name || "-"}
                          </Typography>
                          {d.description && (
                            <Typography sx={{ fontSize: "11px", color: C.muted }}>
                              {d.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: "inline-flex", alignItems: "center" }}>
                            <TypeDot type={isPos ? "Positive" : "Negative"} />
                            <Typography sx={{ fontSize: "12.5px", color: C.sub }}>
                              {isPos ? "Positive" : "Negative"}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Tag label={scoreVal > 0 ? `+${scoreVal}` : scoreVal} fg={t.fg} bg={t.bg} />
                        </TableCell>
                        <TableCell>
                          <Tag
                            label={isActive ? "Active" : "Inactive"}
                            fg={isActive ? C.accent : C.sub}
                            bg={isActive ? C.accentBg : "#eef1f6"}
                            title={isActive ? "Click to deactivate" : "Click to activate"}
                            onClick={() => handleToggleActive(record)}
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

      {/* New / Edit Category Modal */}
      <Dialog open={modalOpen} onClose={closeModal} fullWidth maxWidth="sm" PaperProps={dialogPaper}>
        <DialogHeader
          icon={<AddCircleOutlineIcon sx={{ fontSize: 20 }} />}
          title={editingRecord ? "Edit Category" : "New Category"}
          subtitle={
            editingRecord ? "Update behaviour scoring tag" : "Create a new behaviour scoring tag"
          }
          onClose={closeModal}
        />

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            {localError && (
              <Alert severity="error" sx={{ borderRadius: R_SM, fontSize: "12.5px", py: 0.25 }}>
                {localError}
              </Alert>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={7}>
                <Typography sx={labelSx}>
                  <Req />
                  Group / Name
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  placeholder="Enter group name"
                  value={form.group}
                  onChange={(e) => setForm((prev) => ({ ...prev, group: e.target.value }))}
                  sx={fieldSx}
                />
                <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                  e.g. Hygiene, Discipline, Character
                </FormHelperText>
              </Grid>

              <Grid item xs={12} sm={5}>
                <Typography sx={labelSx}>
                  <Req />
                  Type
                </Typography>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    value={form.type}
                    MenuProps={menuProps}
                    onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                    renderValue={(val) => (
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <TypeDot type={val} />
                        <span>{val}</span>
                      </Box>
                    )}
                  >
                    <MenuItem value="Positive">
                      <TypeDot type="Positive" />
                      Positive
                    </MenuItem>
                    <MenuItem value="Negative">
                      <TypeDot type="Negative" />
                      Negative
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={7.5}>
                <Typography sx={labelSx}>
                  <Req />
                  Tag
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter tag label"
                  value={form.tag}
                  onChange={(e) => setForm((prev) => ({ ...prev, tag: e.target.value }))}
                  sx={fieldSx}
                />
                <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                  e.g. Clean room, Broke lights-out rule
                </FormHelperText>
              </Grid>

              <Grid item xs={12} sm={4.5}>
                <Typography sx={labelSx}>
                  <Req />
                  Score
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ min: 1 }}
                  value={form.score}
                  onChange={(e) => setForm((prev) => ({ ...prev, score: e.target.value }))}
                  sx={fieldSx}
                />
                <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                  Sign is set by the type
                </FormHelperText>
              </Grid>
            </Grid>

            <Box>
              <Typography sx={labelSx}>Description</Typography>
              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Optional: describe when this tag should be used"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                sx={fieldSx}
              />
            </Box>

            {/* Active toggle */}
            <Box
              sx={{
                px: 1.5,
                py: 1,
                borderRadius: R,
                border: `1px solid ${C.line}`,
                bgcolor: form.active ? C.greenBg : C.head,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                transition: EASE,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>Active</Typography>
                <Typography sx={{ fontSize: "11px", color: C.muted }}>
                  Inactive categories won&apos;t appear in Quick Log
                </Typography>
              </Box>
              <OnOff
                checked={form.active}
                onChange={() => setForm((prev) => ({ ...prev, active: !prev.active }))}
              />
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