import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, InputAdornment, Snackbar, Stack, Switch,
  TextField, Tooltip, Typography,
  Table, TableBody, TableCell, TableHead, TableRow,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import TuneIcon from "@mui/icons-material/Tune";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import {
  createMasterConfig,
  fetchAllMasterSettings,
  fetchMasterConfig,
  updateMasterConfig,
} from "../../../state/masterConfigurationSlice";

/* ---------- design tokens ---------- */
const C = {
  bg: "#f4f6fb",
  card: "#ffffff",
  line: "#e3e8f2",
  text: "#1e293b",
  muted: "#64748b",
  orange: "#f4512c",
  indigo: "#4f46e5",
  teal: "#0d9488",
  amber: "#d97706",
  pink: "#db2777",
  blue: "#2563eb",
  green: "#16a34a",
};
const R = "3px"; // sab jagah chhota radius
const FS = 12; // base font size

// har role ka apna color
const ROLE_COLORS = {
  Everyone: C.green,
  Student: C.blue,
  Teacher: "#7c3aed",
  Principal: C.amber,
  Admin: C.pink,
  Superintendent: C.teal,
  Superadmin: C.indigo,
};

// key chips ke liye rotating colors
const KEY_COLORS = [C.indigo, C.teal, C.orange, C.pink, C.blue, C.amber];

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: FS, borderRadius: R, bgcolor: "#fff" },
  "& .MuiInputLabel-root": { fontSize: FS },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo },
  "& .MuiFormHelperText-root": { fontSize: 10.5, mx: 0 },
};

const btnBase = {
  textTransform: "none",
  fontSize: FS,
  fontWeight: 600,
  borderRadius: R,
  boxShadow: "none",
  px: 1.5,
  minHeight: 28,
  transition: "all .15s ease",
  "&:hover": { boxShadow: "none" },
};

const headCell = {
  fontSize: 11,
  fontWeight: 700,
  color: C.muted,
  bgcolor: "#eef1f8",
  borderBottom: `2px solid ${C.indigo}`,
  py: 0.9,
};

const bodyCell = { fontSize: FS, py: 0.8, borderColor: C.line };

const APP_MENU_ITEMS = [
  ["My Attendance", "Student, Teacher"],
  ["Student Attendance", "Principal"],
  ["Attendance Summary", "Admin, Superintendent"],
  ["Staff Attendance", "Superadmin"],
  ["Attendance Summary", "Superadmin"],
  ["Student Leave", "Student"],
  ["Staff Leave", "Principal"],
  ["Campus Feed", "Everyone"],
  ["Circular", "Everyone"],
  ["Chats", "Student, Principal, Admin, Superintendent"],
  ["Complaints", "Teacher, Student"],
  ["All Complaints", "Admin, Superintendent, Principal"],
  ["Group SMS", "Admin, Superintendent, Principal"],
  ["SMS Template", "Admin, Superintendent, Principal"],
  ["Student SMS", "Admin, Superintendent, Principal"],
  ["Staff SMS", "Admin, Superintendent, Principal"],
  ["SMS to Number", "Admin, Superintendent, Principal"],
  ["Send Email", "Admin, Superintendent, Principal"],
  ["Gallery", "Everyone"],
  ["Events", "Everyone"],
  ["Holidays", "Everyone"],
  ["Birthday Greetings", "Teacher"],
  ["Dashboard", "Admin, Superintendent"],
  ["Fee Statistics", "Admin"],
  ["Downloads", "Admin, Superintendent, Principal"],
];

const HIDDEN_MENU_KEY = "app_hidden_menu_items";

const normalizeValue = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
};

/* ---------- small UI pieces ---------- */
function RoleChip({ role }) {
  const color = ROLE_COLORS[role] || C.muted;
  return (
    <Chip
      label={role}
      size="small"
      sx={{
        height: 18,
        fontSize: 10,
        fontWeight: 600,
        borderRadius: "2px",
        color,
        bgcolor: tint(color, 0.12),
        "& .MuiChip-label": { px: 0.8 },
      }}
    />
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 150,
        bgcolor: C.card,
        border: `1px solid ${C.line}`,
        borderLeft: `3px solid ${color}`,
        borderRadius: R,
        px: 1.5,
        py: 1,
        display: "flex",
        alignItems: "center",
        gap: 1.2,
      }}
    >
      <Box
        sx={{
          width: 30, height: 30, borderRadius: R, display: "grid", placeItems: "center",
          color, bgcolor: tint(color, 0.12), "& svg": { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1, color: C.text }}>{value}</Typography>
        <Typography sx={{ fontSize: 11, color: C.muted }}>{label}</Typography>
      </Box>
    </Box>
  );
}

function DialogHeader({ title, color, onClose }) {
  return (
    <DialogTitle
      sx={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        fontSize: 13.5, fontWeight: 700, py: 1.1, px: 2, color: "#fff",
        background: `linear-gradient(90deg, ${color}, ${C.indigo})`,
      }}
    >
      {title}
      <IconButton size="small" onClick={onClose} sx={{ color: "#fff", borderRadius: R }}>
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </DialogTitle>
  );
}

const dialogPaper = { sx: { borderRadius: "4px", overflow: "hidden" } };

/* ---------- main ---------- */
export default function SchoolConfig() {
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.masterConfiguration.modules["school-config"]);
  const records = useMemo(() => moduleState?.records || [], [moduleState]);

  const [dialog, setDialog] = useState(null);
  const [keyName, setKeyName] = useState("");
  const [valueName, setValueName] = useState("");
  const [menuKey, setMenuKey] = useState("");
  const [hiddenItems, setHiddenItems] = useState([]);
  const [search, setSearch] = useState("");
  const [menuSearch, setMenuSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ open: false, msg: "", type: "success" });

  useEffect(() => {
    dispatch(fetchMasterConfig("school-config"));
  }, [dispatch]);

  const notify = (msg, type = "success") => setToast({ open: true, msg, type });

  const refresh = () => {
    dispatch(fetchMasterConfig("school-config"));
    dispatch(fetchAllMasterSettings());
  };

  const getKey = (item) => item.data?.key || item.name;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) =>
      getKey(r).toLowerCase().includes(q) ||
      String(typeof r.data?.value === "object" ? JSON.stringify(r.data?.value) : r.data?.value ?? "")
        .toLowerCase().includes(q));
  }, [records, search]);

  const stats = useMemo(() => {
    const menuRecord = records.find((r) => getKey(r) === HIDDEN_MENU_KEY);
    return {
      total: records.length,
      withDefault: records.filter((r) => r.data?.defaultValue !== undefined).length,
      hidden: normalizeValue(menuRecord?.data?.value).length,
    };
  }, [records]);

  const openSet = (record = null) => {
    setKeyName(record?.data?.key || record?.name || "");
    setValueName(String(record?.data?.value ?? ""));
    setDialog(record ? "edit" : "set");
  };

  const openMenu = () => {
    const record = records.find((item) => getKey(item) === HIDDEN_MENU_KEY);
    setMenuKey(HIDDEN_MENU_KEY);
    setHiddenItems(normalizeValue(record?.data?.value));
    setMenuSearch("");
    setDialog("menu");
  };

  const closeDialog = () => setDialog(null);

  const saveConfig = async () => {
    if (!keyName.trim() || valueName === "") return;
    setSaving(true);
    try {
      const existing = records.find((item) => getKey(item) === keyName.trim());
      const payload = {
        name: keyName.trim(),
        data: { key: keyName.trim(), value: valueName, defaultValue: existing?.data?.defaultValue ?? false },
        active: true,
      };
      if (existing) await dispatch(updateMasterConfig({ module: "school-config", id: existing._id, data: payload })).unwrap();
      else await dispatch(createMasterConfig({ module: "school-config", data: payload })).unwrap();
      closeDialog();
      refresh();
      notify("Configuration saved");
    } catch {
      notify("Save nahi ho paya, dobara try karein", "error");
    } finally {
      setSaving(false);
    }
  };

  const saveMenu = async () => {
    setSaving(true);
    try {
      const existing = records.find((item) => getKey(item) === menuKey);
      const payload = {
        name: menuKey,
        data: { key: menuKey, value: JSON.stringify(hiddenItems), defaultValue: false },
        active: true,
      };
      if (existing) await dispatch(updateMasterConfig({ module: "school-config", id: existing._id, data: payload })).unwrap();
      else await dispatch(createMasterConfig({ module: "school-config", data: payload })).unwrap();
      closeDialog();
      refresh();
      notify("App home menu updated");
    } catch {
      notify("Menu save nahi ho paya, dobara try karein", "error");
    } finally {
      setSaving(false);
    }
  };

  const resetRecord = async (record) => {
    try {
      const defaultValue = record.data?.defaultValue ?? "";
      await dispatch(updateMasterConfig({
        module: "school-config",
        id: record._id,
        data: { name: record.name, data: { ...record.data, value: defaultValue }, active: true },
      })).unwrap();
      refresh();
      notify(`${getKey(record)} reset ho gaya`);
    } catch {
      notify("Reset nahi ho paya", "error");
    }
  };

  const toggleMenuItem = (label) => {
    setHiddenItems((current) => current.includes(label)
      ? current.filter((item) => item !== label)
      : [...current, label]);
  };

  const menuVisible = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return APP_MENU_ITEMS.filter(([label, audience]) =>
      !q || label.toLowerCase().includes(q) || audience.toLowerCase().includes(q));
  }, [menuSearch]);

  const renderValue = (key, value) => {
    if (key === HIDDEN_MENU_KEY) {
      const items = normalizeValue(value);
      return (
        <Tooltip title={items.length ? items.join(", ") : "Koi item hidden nahi hai"} arrow>
          <Chip
            size="small"
            icon={<VisibilityOffOutlinedIcon sx={{ fontSize: "13px !important" }} />}
            label={`${items.length} hidden`}
            sx={{
              height: 20, fontSize: 11, fontWeight: 600, borderRadius: "2px",
              color: C.pink, bgcolor: tint(C.pink, 0.1), "& .MuiChip-icon": { color: C.pink },
            }}
          />
        </Tooltip>
      );
    }
    const text = typeof value === "object" ? JSON.stringify(value) : String(value ?? "");
    const lower = text.toLowerCase();
    if (lower === "true" || lower === "false") {
      const on = lower === "true";
      return (
        <Chip
          size="small"
          label={on ? "ON" : "OFF"}
          sx={{
            height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: "2px",
            color: on ? C.green : C.muted, bgcolor: on ? tint(C.green, 0.12) : "#eef1f6",
          }}
        />
      );
    }
    return (
      <Typography sx={{ fontSize: FS, color: C.text, wordBreak: "break-word" }}>
        {text || <span style={{ color: "#94a3b8" }}>-</span>}
      </Typography>
    );
  };

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, bgcolor: C.bg, fontSize: FS }}>
      {/* page header */}
      <Box
        sx={{
          bgcolor: C.card, border: `1px solid ${C.line}`, borderRadius: R,
          overflow: "hidden", mb: 1.5,
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${C.orange}, ${C.amber}, ${C.teal}, ${C.indigo}, ${C.pink})` }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
          spacing={1.2}
          sx={{ p: 1.5 }}
        >
          <Box>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: C.text }}>School configurations</Typography>
            <Typography sx={{ fontSize: 11.5, color: C.muted }}>
              School ki settings yahan se add, edit ya reset karein
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              startIcon={<PhoneIphoneIcon sx={{ fontSize: "15px !important" }} />}
              onClick={openMenu}
              sx={{ ...btnBase, color: C.teal, bgcolor: tint(C.teal, 0.1), "&:hover": { bgcolor: tint(C.teal, 0.2), boxShadow: "none" } }}
            >
              App home menu
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
              onClick={() => openSet()}
              sx={{ ...btnBase, bgcolor: C.orange, "&:hover": { bgcolor: "#dc4220", boxShadow: "none" } }}
            >
              Add / Set
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* quick stats */}
      <Stack direction="row" spacing={1.2} sx={{ mb: 1.5, flexWrap: "wrap", rowGap: 1.2 }}>
        <StatCard icon={<TuneIcon />} label="Total settings" value={stats.total} color={C.indigo} />
        <StatCard icon={<StarBorderIcon />} label="Reset available" value={stats.withDefault} color={C.amber} />
        <StatCard icon={<VisibilityOffOutlinedIcon />} label="App menu hidden" value={stats.hidden} color={C.pink} />
      </Stack>

      {/* table */}
      <Box sx={{ bgcolor: C.card, border: `1px solid ${C.line}`, borderRadius: R, overflow: "hidden" }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 1.2, borderBottom: `1px solid ${C.line}` }}>
          <TextField
            size="small"
            placeholder="Key ya value search karein"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ ...fieldSx, width: { xs: "100%", sm: 280 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 16, color: C.muted }} />
                </InputAdornment>
              ),
            }}
          />
          <Typography sx={{ fontSize: 11, color: C.muted, display: { xs: "none", sm: "block" } }}>
            {filtered.length} / {records.length} dikh rahe hain
          </Typography>
        </Stack>

        <Box sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={headCell}>Key</TableCell>
                <TableCell sx={headCell}>Value</TableCell>
                <TableCell sx={headCell}>Default?</TableCell>
                <TableCell sx={{ ...headCell, width: 170 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((record, i) => {
                const key = getKey(record);
                const color = KEY_COLORS[i % KEY_COLORS.length];
                const isDefault = !!record.data?.defaultValue;
                return (
                  <TableRow
                    key={record._id}
                    sx={{
                      transition: "background .15s ease",
                      "&:nth-of-type(even)": { bgcolor: "#fafbfe" },
                      "&:hover": { bgcolor: tint(color, 0.06) },
                    }}
                  >
                    <TableCell sx={{ ...bodyCell, borderLeft: `3px solid ${color}` }}>
                      <Typography sx={{ fontSize: FS, fontWeight: 600, color }}>{key}</Typography>
                    </TableCell>
                    <TableCell sx={bodyCell}>{renderValue(key, record.data?.value)}</TableCell>
                    <TableCell sx={bodyCell}>
                      <Chip
                        size="small"
                        label={isDefault ? "Yes" : "No"}
                        sx={{
                          height: 18, fontSize: 10.5, fontWeight: 600, borderRadius: "2px",
                          color: isDefault ? C.green : C.muted,
                          bgcolor: isDefault ? tint(C.green, 0.12) : "#eef1f6",
                        }}
                      />
                    </TableCell>
                    <TableCell sx={bodyCell}>
                      <Stack direction="row" spacing={0.6}>
                        <Button
                          size="small"
                          onClick={() => (key === HIDDEN_MENU_KEY ? openMenu() : openSet(record))}
                          startIcon={<EditOutlinedIcon sx={{ fontSize: "14px !important" }} />}
                          sx={{ ...btnBase, minHeight: 24, px: 1, color: C.indigo, bgcolor: tint(C.indigo, 0.1), "&:hover": { bgcolor: tint(C.indigo, 0.2), boxShadow: "none" } }}
                        >
                          Edit
                        </Button>
                        {record.data?.defaultValue !== undefined && (
                          <Button
                            size="small"
                            onClick={() => resetRecord(record)}
                            startIcon={<RestartAltIcon sx={{ fontSize: "14px !important" }} />}
                            sx={{ ...btnBase, minHeight: 24, px: 1, color: C.amber, bgcolor: tint(C.amber, 0.12), "&:hover": { bgcolor: tint(C.amber, 0.22), boxShadow: "none" } }}
                          >
                            Reset
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} sx={{ ...bodyCell, textAlign: "center", py: 4, color: C.muted }}>
                    {records.length === 0
                      ? "Abhi koi configuration nahi hai. \"Add / Set\" se pehli setting banayein."
                      : "Search se koi setting match nahi hui."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Box>

      {/* add / edit dialog */}
      <Dialog
        open={dialog === "set" || dialog === "edit"}
        onClose={closeDialog}
        fullWidth
        maxWidth="xs"
        PaperProps={dialogPaper}
      >
        <DialogHeader
          title={dialog === "edit" ? "Edit configuration" : "Add configuration"}
          color={C.orange}
          onClose={closeDialog}
        />
        <DialogContent sx={{ pt: "16px !important" }}>
          <TextField
            label="Key"
            size="small"
            fullWidth
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            helperText="Same key dalenge to purani value update ho jayegi"
            sx={{ ...fieldSx, mb: 2 }}
          />
          <TextField
            label="Value"
            size="small"
            fullWidth
            value={valueName}
            onChange={(e) => setValueName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveConfig()}
            sx={fieldSx}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button onClick={closeDialog} sx={{ ...btnBase, color: C.muted }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={saveConfig}
            disabled={saving || !keyName.trim() || valueName === ""}
            sx={{ ...btnBase, bgcolor: C.orange, "&:hover": { bgcolor: "#dc4220", boxShadow: "none" } }}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* app home menu dialog */}
      <Dialog open={dialog === "menu"} onClose={closeDialog} fullWidth maxWidth="sm" PaperProps={dialogPaper}>
        <DialogHeader title="App home menu" color={C.teal} onClose={closeDialog} />
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 1.5, borderBottom: `1px solid ${C.line}`, bgcolor: "#f8fafd" }}>
            <TextField
              label="Key"
              size="small"
              fullWidth
              value={menuKey}
              onChange={(e) => setMenuKey(e.target.value)}
              sx={{ ...fieldSx, mb: 1.2 }}
            />
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
              <TextField
                size="small"
                placeholder="Menu ya role search karein"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                sx={{ ...fieldSx, flex: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: C.muted }} />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                size="small"
                onClick={() => setHiddenItems([])}
                sx={{ ...btnBase, color: C.green, bgcolor: tint(C.green, 0.12), "&:hover": { bgcolor: tint(C.green, 0.22), boxShadow: "none" } }}
              >
                Show all
              </Button>
              <Button
                size="small"
                onClick={() => setHiddenItems(APP_MENU_ITEMS.map(([label]) => label))}
                sx={{ ...btnBase, color: C.pink, bgcolor: tint(C.pink, 0.1), "&:hover": { bgcolor: tint(C.pink, 0.2), boxShadow: "none" } }}
              >
                Hide all
              </Button>
            </Stack>
            <Typography sx={{ fontSize: 11, color: C.muted, mt: 1 }}>
              Switch ON = app mein dikhega, OFF = chhupa rahega
              {" "}
              <b style={{ color: C.pink }}>({hiddenItems.length} hidden)</b>
            </Typography>
          </Box>

          <Box sx={{ maxHeight: 380, overflowY: "auto" }}>
            {menuVisible.map(([label, audience], index) => {
              const visible = !hiddenItems.includes(label);
              return (
                <Stack
                  key={`${label}-${audience}-${index}`}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                  sx={{
                    px: 1.5, py: 0.5,
                    borderBottom: `1px solid ${C.line}`,
                    borderLeft: `3px solid ${visible ? C.teal : "#cbd5e1"}`,
                    bgcolor: visible ? "#fff" : "#f8fafc",
                    transition: "background .15s ease",
                    "&:hover": { bgcolor: tint(C.teal, 0.05) },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: FS, fontWeight: 600, minWidth: 130,
                      color: visible ? C.text : "#94a3b8",
                      textDecoration: visible ? "none" : "line-through",
                    }}
                  >
                    {label}
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ flex: 1, flexWrap: "wrap", rowGap: 0.4, opacity: visible ? 1 : 0.5 }}>
                    {audience.split(",").map((role) => <RoleChip key={role} role={role.trim()} />)}
                  </Stack>
                  <Switch
                    size="small"
                    checked={visible}
                    onChange={() => toggleMenuItem(label)}
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": { color: C.teal },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: C.teal },
                    }}
                  />
                </Stack>
              );
            })}
            {menuVisible.length === 0 && (
              <Typography sx={{ fontSize: FS, color: C.muted, textAlign: "center", py: 3 }}>
                Koi menu item match nahi hua.
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.2, borderTop: `1px solid ${C.line}` }}>
          <Button onClick={closeDialog} sx={{ ...btnBase, color: C.muted }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={saveMenu}
            disabled={saving}
            sx={{ ...btnBase, bgcolor: C.teal, "&:hover": { bgcolor: "#0b7d73", boxShadow: "none" } }}
          >
            {saving ? "Saving..." : "Save menu"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.type}
          variant="filled"
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          sx={{ fontSize: FS, borderRadius: R, py: 0 }}
        >
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}