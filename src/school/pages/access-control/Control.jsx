import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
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
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import RemoveDoneIcon from "@mui/icons-material/RemoveDone";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import AutoFixHighOutlinedIcon from "@mui/icons-material/AutoFixHighOutlined";
import UndoIcon from "@mui/icons-material/Undo";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import ViewModuleOutlinedIcon from "@mui/icons-material/ViewModuleOutlined";
import LockOpenOutlinedIcon from "@mui/icons-material/LockOpenOutlined";
import {
  assignRbacUserRoles,
  clearRbacNotice,
  copyRbacRolePermissions,
  createRbacRole,
  deleteRbacRole,
  fetchRbacAuditLogs,
  fetchRbacBootstrap,
  resetRbacRolePermissions,
  saveRbacRolePermissions,
  seedRbacDefaults,
  updateRbacRole,
} from "../../../state/rbacSlice";
import { NAV_ITEMS } from "../../School";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const R = "4px"; // single small radius used everywhere
const ACCENT = "#f26522";

const ACTION_LABELS = {
  view: "View",
  add: "Add",
  edit: "Edit",
  delete: "Delete",
  approve: "Approve",
  reject: "Reject",
  export: "Export",
  import: "Import",
  print: "Print",
};

const ACTION_COLORS = {
  view: "#2563eb",
  add: "#16a34a",
  edit: "#d97706",
  delete: "#dc2626",
  approve: "#0d9488",
  reject: "#e11d48",
  export: "#7c3aed",
  import: "#4f46e5",
  print: "#475569",
};
const actionColor = (a) => ACTION_COLORS[a] || "#64748b";

const ROLE_CATEGORIES = [
  "Management",
  "Academic",
  "Finance & Admission",
  "HR & Operational",
  "Support",
  "Portal",
  "Custom",
];

const CATEGORY_COLORS = {
  Management: "#7c3aed",
  Academic: "#2563eb",
  "Finance & Admission": "#059669",
  "HR & Operational": "#d97706",
  Support: "#0891b2",
  Portal: "#db2777",
  Custom: "#64748b",
};
const categoryColor = (c) => CATEGORY_COLORS[c] || "#64748b";

const MODULE_COLORS = [
  "#f26522",
  "#2563eb",
  "#059669",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#d97706",
  "#4f46e5",
];

const findSchoolNavGroup = (route) => {
  const normalizedRoute = String(route || "").replace(/\/+$/, "");
  return NAV_ITEMS.find((group) =>
    (group.children || []).some((item) => String(item.link || "").replace(/\/+$/, "") === normalizedRoute)
  );
};

const schoolModuleLabel = (mod) => {
  const firstSubmodule = (mod.submodules || []).find((sub) => findSchoolNavGroup(sub.route));
  return firstSubmodule ? findSchoolNavGroup(firstSubmodule.route)?.label : mod.label;
};

const schoolSubmoduleLabel = (sub) => {
  const group = findSchoolNavGroup(sub.route);
  if (!group) return sub.label;
  const item = (group.children || []).find(
    (child) => String(child.link || "").replace(/\/+$/, "") === String(sub.route || "").replace(/\/+$/, "")
  );
  return item?.label || sub.label;
};

const TAB_COLORS = ["#f26522", "#2563eb", "#059669", "#7c3aed", "#db2777"];

const AUDIT_COLORS = {
  create: "#16a34a",
  update: "#2563eb",
  delete: "#dc2626",
  approve: "#0d9488",
  reject: "#e11d48",
  copy: "#0891b2",
  reset: "#d97706",
  assign: "#7c3aed",
  seed: "#f26522",
};

/* ------------------------------------------------------------------ */
/* Shared style helpers                                                */
/* ------------------------------------------------------------------ */
const btnBase = {
  textTransform: "none",
  fontSize: 12,
  fontWeight: 600,
  borderRadius: R,
  px: 1.25,
  py: 0.4,
  minHeight: 28,
  boxShadow: "none",
  transition: "all .18s ease",
};

const outlineTone = (c) => ({
  ...btnBase,
  color: c,
  borderColor: `${c}66`,
  bgcolor: "#fff",
  "&:hover": { bgcolor: `${c}14`, borderColor: c, boxShadow: "none" },
  "&.Mui-disabled": { color: "#94a3b8", borderColor: "#e2e8f0", bgcolor: "#f8fafc" },
});

const solidTone = (c) => ({
  ...btnBase,
  bgcolor: c,
  color: "#fff",
  "&:hover": { bgcolor: c, filter: "brightness(.92)", boxShadow: "none" },
  "&.Mui-disabled": { bgcolor: "#e2e8f0", color: "#94a3b8" },
});

const chipTone = (c, extra = {}) => ({
  height: 20,
  fontSize: 11,
  fontWeight: 600,
  borderRadius: "3px",
  color: c,
  bgcolor: `${c}1a`,
  border: `1px solid ${c}33`,
  "& .MuiChip-label": { px: 0.9 },
  ...extra,
});

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12.5, borderRadius: R, bgcolor: "#fff" },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: ACCENT,
    borderWidth: 1.5,
  },
};
const selectSx = { ...fieldSx, "& .MuiSelect-select": { py: 0.7, fontSize: 12.5 } };
const menuItemSx = { fontSize: 12.5, minHeight: 32 };
const menuProps = { PaperProps: { sx: { borderRadius: R, mt: 0.5 } } };

const thSx = {
  fontWeight: 700,
  fontSize: 11.5,
  color: "#475569",
  bgcolor: "#f1f5f9",
  py: 0.8,
  whiteSpace: "nowrap",
};
const tdSx = { fontSize: 12, py: 0.7 };
const rowSx = { transition: "background-color .15s ease", "&:hover": { bgcolor: "#fff7ed !important" } };

const dialogPaper = { sx: { borderRadius: R } };
const dialogTitleSx = (c) => ({
  fontSize: 14,
  fontWeight: 700,
  color: c,
  bgcolor: `${c}12`,
  borderBottom: `2px solid ${c}`,
  py: 1.25,
});
const dialogTextFieldSx = fieldSx;

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */
function StatCard({ icon, label, value, color }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        p: 1.25,
        border: `1px solid ${color}33`,
        borderLeft: `3px solid ${color}`,
        bgcolor: `${color}0d`,
        borderRadius: R,
        transition: "box-shadow .2s ease, transform .2s ease",
        "&:hover": { boxShadow: `0 3px 10px ${color}26`, transform: "translateY(-1px)" },
      }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: R,
          bgcolor: color,
          color: "#fff",
          display: "grid",
          placeItems: "center",
          "& svg": { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: 17, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
        <Typography sx={{ fontSize: 11, color: "#64748b" }}>{label}</Typography>
      </Box>
    </Box>
  );
}

function Dot({ color }) {
  return (
    <Box
      component="span"
      sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: color, display: "inline-block", mr: 1 }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export default function Control() {
  const dispatch = useDispatch();
  const {
    catalog,
    actions,
    roles,
    rolePermissions,
    users,
    auditLogs,
    currentUserIsSuperAdmin,
    loading,
    saving,
    error,
    success,
  } = useSelector((state) => state.rbac);

  const [activeTab, setActiveTab] = useState(0);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [matrixDraft, setMatrixDraft] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [moduleSearch, setModuleSearch] = useState("");
  const [roleSearch, setRoleSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [userSearch, setUserSearch] = useState("");
  const [auditActionFilter, setAuditActionFilter] = useState("");

  // Role modal state
  const [roleDialog, setRoleDialog] = useState({
    open: false,
    mode: "create",
    id: "",
    name: "",
    description: "",
    category: "Custom",
    copyFromRoleId: "",
  });

  // Copy permissions modal state
  const [copyDialog, setCopyDialog] = useState({ open: false, sourceRoleId: "" });

  // User assignment modal state
  const [assignDialog, setAssignDialog] = useState({
    open: false,
    user: null,
    roleKeys: [],
    assignedClassIdsText: "",
    assignedSectionsText: "",
    assignedSubjectsText: "",
  });

  useEffect(() => {
    dispatch(fetchRbacBootstrap());
  }, [dispatch]);

  const selectedRole = useMemo(
    () => roles.find((r) => String(r._id) === String(selectedRoleId)) || roles[0] || null,
    [roles, selectedRoleId]
  );

  useEffect(() => {
    if (roles.length > 0 && !selectedRoleId) {
      setSelectedRoleId(String(roles[0]._id));
    }
  }, [roles, selectedRoleId]);

  const buildDraft = useCallback(
    (saved) => {
      const draft = {};
      for (const mod of catalog) {
        for (const sub of mod.submodules || []) {
          const cur = saved[sub.key] || {};
          draft[sub.key] = {};
          for (const a of actions) {
            draft[sub.key][a] = Boolean(cur[a]);
          }
        }
      }
      return draft;
    },
    [catalog, actions]
  );

  useEffect(() => {
    if (!selectedRole) return;
    setMatrixDraft(buildDraft(rolePermissions[selectedRole.key] || {}));
  }, [selectedRole, rolePermissions, buildDraft]);

  const moduleColorMap = useMemo(
    () => new Map(catalog.map((m, i) => [m.moduleKey, MODULE_COLORS[i % MODULE_COLORS.length]])),
    [catalog]
  );

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    return roles.filter((r) => {
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      if (
        q &&
        !String(r.name || "").toLowerCase().includes(q) &&
        !String(r.key || "").toLowerCase().includes(q) &&
        !String(r.description || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [roles, roleSearch, categoryFilter]);

  const filteredCatalog = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    if (!q) return catalog;
    return catalog
      .map((mod) => {
        const exactModuleLabel = schoolModuleLabel(mod);
        const modMatch = exactModuleLabel.toLowerCase().includes(q);
        const matchedSubs = (mod.submodules || []).filter(
          (sub) =>
            modMatch ||
            schoolSubmoduleLabel(sub).toLowerCase().includes(q) ||
            sub.route.toLowerCase().includes(q)
        );
        if (matchedSubs.length === 0) return null;
        return { ...mod, submodules: matchedSubs };
      })
      .filter(Boolean);
  }, [catalog, moduleSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.defaultRoleLabel.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const roleNameMap = useMemo(
    () => new Map(roles.map((r) => [r.key, r.name])),
    [roles]
  );

  const isSubAllChecked = (subKey) =>
    actions.every((a) => Boolean(matrixDraft[subKey]?.[a]));
  const isSubSomeChecked = (subKey) =>
    actions.some((a) => Boolean(matrixDraft[subKey]?.[a])) && !isSubAllChecked(subKey);

  const isModAllChecked = (mod) =>
    (mod.submodules || []).length > 0 &&
    (mod.submodules || []).every((sub) => isSubAllChecked(sub.key));
  const isModSomeChecked = (mod) =>
    (mod.submodules || []).some((sub) =>
      actions.some((a) => Boolean(matrixDraft[sub.key]?.[a]))
    ) && !isModAllChecked(mod);

  const toggleSingleCell = (subKey, action) => {
    setMatrixDraft((prev) => ({
      ...prev,
      [subKey]: {
        ...(prev[subKey] || {}),
        [action]: !prev[subKey]?.[action],
      },
    }));
  };

  const toggleSubmoduleAll = (subKey, checked) => {
    setMatrixDraft((prev) => {
      const nextSub = {};
      for (const a of actions) nextSub[a] = checked;
      return { ...prev, [subKey]: nextSub };
    });
  };

  const toggleModuleAll = (mod, checked) => {
    setMatrixDraft((prev) => {
      const next = { ...prev };
      for (const sub of mod.submodules || []) {
        const nextSub = {};
        for (const a of actions) nextSub[a] = checked;
        next[sub.key] = nextSub;
      }
      return next;
    });
  };

  // Toggle one action (column) for every submodule inside a module
  const toggleModuleAction = (mod, action) => {
    const all = (mod.submodules || []).every((s) => Boolean(matrixDraft[s.key]?.[action]));
    setMatrixDraft((prev) => {
      const next = { ...prev };
      for (const sub of mod.submodules || []) {
        next[sub.key] = { ...(prev[sub.key] || {}), [action]: !all };
      }
      return next;
    });
  };

  const toggleGlobalAll = (checked) => {
    setMatrixDraft((prev) => {
      const next = { ...prev };
      for (const mod of catalog) {
        for (const sub of mod.submodules || []) {
          const nextSub = {};
          for (const a of actions) nextSub[a] = checked;
          next[sub.key] = nextSub;
        }
      }
      return next;
    });
  };

  const expandCollapseAll = (expand) => {
    const next = {};
    for (const mod of catalog) next[mod.moduleKey] = expand;
    setExpandedModules(next);
  };

  const handleSaveMatrix = () => {
    if (!selectedRole) return;
    dispatch(saveRbacRolePermissions({ roleId: selectedRole._id, permissions: matrixDraft }));
  };

  const handleDiscard = () => {
    if (!selectedRole) return;
    setMatrixDraft(buildDraft(rolePermissions[selectedRole.key] || {}));
  };

  const handleSaveRoleDialog = () => {
    if (!roleDialog.name.trim()) return;
    if (roleDialog.mode === "create") {
      dispatch(
        createRbacRole({
          name: roleDialog.name.trim(),
          description: roleDialog.description.trim(),
          category: roleDialog.category,
          copyFromRoleId: roleDialog.copyFromRoleId,
        })
      );
    } else {
      dispatch(
        updateRbacRole({
          id: roleDialog.id,
          name: roleDialog.name.trim(),
          description: roleDialog.description.trim(),
          category: roleDialog.category,
        })
      );
    }
    setRoleDialog((prev) => ({ ...prev, open: false }));
  };

  const handleCopyPermissions = () => {
    if (!selectedRole || !copyDialog.sourceRoleId) return;
    dispatch(
      copyRbacRolePermissions({
        roleId: selectedRole._id,
        sourceRoleId: copyDialog.sourceRoleId,
      })
    );
    setCopyDialog({ open: false, sourceRoleId: "" });
  };

  const openAssignModal = (user) => {
    setAssignDialog({
      open: true,
      user,
      roleKeys: user.roleKeys || [],
      assignedClassIdsText: (user.assignedClassIds || []).join(", "),
      assignedSectionsText: (user.assignedSections || []).join(", "),
      assignedSubjectsText: (user.assignedSubjects || []).join(", "),
    });
  };

  const handleSaveAssignment = () => {
    if (!assignDialog.user) return;
    const splitCsv = (str) =>
      String(str || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    dispatch(
      assignRbacUserRoles({
        userId: assignDialog.user._id,
        userName: assignDialog.user.name,
        userEmail: assignDialog.user.email,
        userType: assignDialog.user.userType,
        roleKeys: assignDialog.roleKeys,
        assignedClassIds: splitCsv(assignDialog.assignedClassIdsText),
        assignedSections: splitCsv(assignDialog.assignedSectionsText),
        assignedSubjects: splitCsv(assignDialog.assignedSubjectsText),
      })
    );
    setAssignDialog((prev) => ({ ...prev, open: false }));
  };

  const grantedSummaryForRole = useMemo(() => {
    if (!selectedRole) return [];
    const saved = rolePermissions[selectedRole.key] || {};
    return catalog
      .map((mod) => {
        const grantedSubs = (mod.submodules || [])
          .map((sub) => {
            const act = saved[sub.key] || {};
            const grantedActions = actions.filter((a) => Boolean(act[a]));
            if (grantedActions.length === 0) return null;
            return { ...sub, grantedActions };
          })
          .filter(Boolean);
        if (grantedSubs.length === 0) return null;
        return { ...mod, grantedSubs };
      })
      .filter(Boolean);
  }, [selectedRole, rolePermissions, catalog, actions]);

  const roleEditable =
    selectedRole && (!selectedRole.isSuperAdmin || currentUserIsSuperAdmin);

  // Live count of granted cells in the draft + unsaved-changes flag
  const totalSubs = useMemo(
    () => catalog.reduce((n, m) => n + (m.submodules || []).length, 0),
    [catalog]
  );
  const grantedCells = useMemo(
    () =>
      Object.values(matrixDraft).reduce(
        (n, row) => n + Object.values(row || {}).filter(Boolean).length,
        0
      ),
    [matrixDraft]
  );
  const totalCells = totalSubs * actions.length;

  const dirty = useMemo(() => {
    if (!selectedRole) return false;
    const saved = rolePermissions[selectedRole.key] || {};
    return Object.keys(matrixDraft).some((sk) =>
      actions.some((a) => Boolean(matrixDraft[sk]?.[a]) !== Boolean(saved[sk]?.[a]))
    );
  }, [matrixDraft, rolePermissions, selectedRole, actions]);

  const tabColor = TAB_COLORS[activeTab] || ACCENT;

  /* ---------------------------------------------------------------- */
  return (
    <Box
      sx={{
        p: { xs: 1, sm: 2 },
        minHeight: "100%",
        fontSize: 12.5,
        background: "linear-gradient(180deg, #fff7ed 0%, #f8fafc 220px)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          border: "1px solid #e2e8f0",
          bgcolor: "#ffffff",
          overflow: "hidden",
        }}
      >
        {/* Colour strip */}
        <Box
          sx={{
            height: 4,
            background:
              "linear-gradient(90deg,#f26522,#d97706,#16a34a,#0891b2,#2563eb,#7c3aed,#db2777)",
          }}
        />

        <Box sx={{ p: { xs: 1.5, sm: 2.25 } }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1.5,
              mb: 1.75,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: R,
                  background: "linear-gradient(135deg,#f26522,#db2777)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <SecurityOutlinedIcon fontSize="small" />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#0f172a", lineHeight: 1.25 }}>
                  Role &amp; Permission Management (RBAC)
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                  Manage roles, module &amp; submodule permissions, user assignments and audit logs.
                </Typography>
              </Box>
            </Box>

            <Button
              size="small"
              variant="outlined"
              startIcon={<AutoFixHighOutlinedIcon fontSize="small" />}
              disabled={saving}
              onClick={() => dispatch(seedRbacDefaults({ resetExisting: false }))}
              sx={outlineTone("#7c3aed")}
            >
              Seed 28 Default Roles
            </Button>
          </Box>

          {/* Stats */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2,1fr)", md: "repeat(4,1fr)" },
              gap: 1.25,
              mb: 2,
            }}
          >
            <StatCard icon={<SecurityOutlinedIcon />} label="Total roles" value={roles.length} color="#f26522" />
            <StatCard icon={<PeopleOutlineIcon />} label="Users" value={users.length} color="#2563eb" />
            <StatCard icon={<ViewModuleOutlinedIcon />} label="Modules" value={catalog.length} color="#059669" />
            <StatCard
              icon={<LockOpenOutlinedIcon />}
              label={`Granted for ${selectedRole?.name || "role"}`}
              value={`${grantedCells}/${totalCells}`}
              color="#7c3aed"
            />
          </Box>

          <Tabs
            value={activeTab}
            onChange={(_, v) => {
              setActiveTab(v);
              if (v === 4) dispatch(fetchRbacAuditLogs({ action: auditActionFilter }));
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 38,
              borderBottom: "1px solid #e2e8f0",
              mb: 2,
              "& .MuiTabs-indicator": { bgcolor: tabColor, height: 3, transition: "all .25s ease" },
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12.5,
                minHeight: 38,
                py: 0.5,
                transition: "background-color .15s ease",
                "&:hover": { bgcolor: "#f8fafc" },
              },
              "& .MuiTab-root .MuiSvgIcon-root": { fontSize: 17 },
            }}
          >
            {[
              [<VerifiedUserOutlinedIcon />, "Permission Matrix"],
              [<SecurityOutlinedIcon />, "Role Master"],
              [<GroupAddOutlinedIcon />, "User Role Assignment"],
              [<VisibilityOutlinedIcon />, "Role Details"],
              [<HistoryOutlinedIcon />, "Audit Logs"],
            ].map(([icon, label], i) => (
              <Tab
                key={label}
                icon={icon}
                iconPosition="start"
                label={label}
                sx={{ "&.Mui-selected": { color: TAB_COLORS[i] }, "& .MuiSvgIcon-root": { color: TAB_COLORS[i] } }}
              />
            ))}
          </Tabs>

          {loading && roles.length === 0 ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress size={28} sx={{ color: ACCENT }} />
            </Box>
          ) : (
            <>
              {/* ==================== TAB 0: PERMISSION MATRIX ==================== */}
              {activeTab === 0 && (
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1.25,
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.5,
                      p: 1.25,
                      bgcolor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: R,
                    }}
                  >
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ sm: "center" }}>
                      <FormControl size="small" sx={{ minWidth: 240 }}>
                        <Select
                          value={selectedRole?._id || ""}
                          onChange={(e) => setSelectedRoleId(e.target.value)}
                          sx={selectSx}
                          MenuProps={menuProps}
                        >
                          {roles.map((r) => (
                            <MenuItem key={r._id} value={r._id} sx={menuItemSx}>
                              <Dot color={categoryColor(r.category)} />
                              {r.name} ({r.category})
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <TextField
                        size="small"
                        placeholder="Search module or submodule..."
                        value={moduleSearch}
                        onChange={(e) => setModuleSearch(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon fontSize="small" sx={{ color: "#94a3b8" }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{ ...fieldSx, minWidth: 230 }}
                      />
                    </Stack>

                    <Stack direction="row" flexWrap="wrap" gap={0.75}>
                      <Button size="small" variant="outlined" startIcon={<UnfoldMoreIcon fontSize="small" />} onClick={() => expandCollapseAll(true)} sx={outlineTone("#2563eb")}>
                        Expand
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<UnfoldLessIcon fontSize="small" />} onClick={() => expandCollapseAll(false)} sx={outlineTone("#7c3aed")}>
                        Collapse
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<DoneAllIcon fontSize="small" />} disabled={!roleEditable} onClick={() => toggleGlobalAll(true)} sx={outlineTone("#16a34a")}>
                        Select All
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<RemoveDoneIcon fontSize="small" />} disabled={!roleEditable} onClick={() => toggleGlobalAll(false)} sx={outlineTone("#e11d48")}>
                        Deselect All
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<ContentCopyIcon fontSize="small" />} disabled={!roleEditable} onClick={() => setCopyDialog({ open: true, sourceRoleId: "" })} sx={outlineTone("#0891b2")}>
                        Copy Role
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<RestartAltIcon fontSize="small" />} disabled={!roleEditable || saving} onClick={() => selectedRole && dispatch(resetRbacRolePermissions(selectedRole._id))} sx={outlineTone("#d97706")}>
                        Reset Defaults
                      </Button>
                    </Stack>
                  </Box>

                  {/* Action legend */}
                  <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.75, mb: 1.5 }}>
                    <Typography sx={{ fontSize: 11, color: "#64748b", mr: 0.5 }}>
                      Tip: click an action name in a module to toggle that whole column.
                    </Typography>
                    {actions.map((a) => (
                      <Chip key={a} size="small" label={ACTION_LABELS[a] || a} sx={chipTone(actionColor(a))} />
                    ))}
                  </Box>

                  {selectedRole?.isSuperAdmin && !currentUserIsSuperAdmin && (
                    <Alert severity="warning" sx={{ mb: 1.5, fontSize: 12, borderRadius: R, py: 0.25 }}>
                      Super Admin permissions are protected and can only be modified by a Super Admin.
                    </Alert>
                  )}

                  {filteredCatalog.length === 0 && (
                    <Alert severity="info" sx={{ fontSize: 12, borderRadius: R }}>
                      No module or submodule matches your search.
                    </Alert>
                  )}

                  {filteredCatalog.map((mod) => {
                    const mc = moduleColorMap.get(mod.moduleKey) || ACCENT;
                    const modAll = isModAllChecked(mod);
                    const modSome = isModSomeChecked(mod);
                    const isExpanded = Boolean(expandedModules[mod.moduleKey] || moduleSearch.trim());
                    const grantedSubCount = (mod.submodules || []).filter((sub) =>
                      actions.some((a) => Boolean(matrixDraft[sub.key]?.[a]))
                    ).length;

                    return (
                      <Accordion
                        key={mod.moduleKey}
                        expanded={isExpanded}
                        onChange={(_, exp) =>
                          setExpandedModules((prev) => ({ ...prev, [mod.moduleKey]: exp }))
                        }
                        disableGutters
                        TransitionProps={{ unmountOnExit: true }}
                        sx={{
                          mb: 0.75,
                          border: "1px solid #e2e8f0",
                          borderLeft: `4px solid ${mc}`,
                          borderRadius: `${R} !important`,
                          boxShadow: "none",
                          overflow: "hidden",
                          transition: "box-shadow .2s ease",
                          "&:before": { display: "none" },
                          "&:hover": { boxShadow: `0 2px 8px ${mc}22` },
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon fontSize="small" sx={{ color: mc }} />}
                          sx={{ bgcolor: `${mc}0f`, minHeight: 40, "& .MuiAccordionSummary-content": { my: 0.5 } }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              width: "100%",
                              pr: 1.5,
                            }}
                          >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                              <Checkbox
                                size="small"
                                disabled={!roleEditable}
                                checked={modAll}
                                indeterminate={modSome}
                                onChange={(e) => toggleModuleAll(mod, e.target.checked)}
                                sx={{ p: 0.5, color: `${mc}99`, "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: mc } }}
                              />
                              <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>
                                {schoolModuleLabel(mod)}
                              </Typography>
                            </Box>
                            <Chip
                              size="small"
                              label={`${grantedSubCount} / ${(mod.submodules || []).length} enabled`}
                              sx={
                                grantedSubCount > 0
                                  ? chipTone(mc, { bgcolor: mc, color: "#fff", border: "none" })
                                  : chipTone("#64748b")
                              }
                            />
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 0 }}>
                          <TableContainer sx={{ maxHeight: 480 }}>
                            <Table size="small" stickyHeader>
                              <TableHead>
                                <TableRow>
                                  <TableCell sx={{ ...thSx, width: 40 }}>All</TableCell>
                                  <TableCell sx={thSx}>Submodule</TableCell>
                                  {actions.map((a) => {
                                    const ac = actionColor(a);
                                    return (
                                      <TableCell
                                        key={a}
                                        align="center"
                                        sx={{ ...thSx, p: 0.5 }}
                                      >
                                        <Tooltip title={`Toggle ${ACTION_LABELS[a] || a} for all`}>
                                          <Box
                                            component="span"
                                            onClick={() => roleEditable && toggleModuleAction(mod, a)}
                                            sx={{
                                              display: "inline-block",
                                              px: 0.9,
                                              py: 0.2,
                                              borderRadius: "3px",
                                              fontSize: 11,
                                              fontWeight: 700,
                                              color: ac,
                                              bgcolor: `${ac}14`,
                                              cursor: roleEditable ? "pointer" : "default",
                                              transition: "all .15s ease",
                                              "&:hover": roleEditable ? { bgcolor: ac, color: "#fff" } : {},
                                            }}
                                          >
                                            {ACTION_LABELS[a] || a}
                                          </Box>
                                        </Tooltip>
                                      </TableCell>
                                    );
                                  })}
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {(mod.submodules || []).map((sub) => (
                                  <TableRow key={sub.key} hover sx={rowSx}>
                                    <TableCell padding="checkbox">
                                      <Checkbox
                                        size="small"
                                        disabled={!roleEditable}
                                        checked={isSubAllChecked(sub.key)}
                                        indeterminate={isSubSomeChecked(sub.key)}
                                        onChange={(e) => toggleSubmoduleAll(sub.key, e.target.checked)}
                                        sx={{ p: 0.5, color: `${mc}88`, "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: mc } }}
                                      />
                                    </TableCell>
                                    <TableCell sx={tdSx}>
                                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#0f172a" }}>
                                        {schoolSubmoduleLabel(sub)}
                                      </Typography>
                                      <Typography sx={{ fontSize: 10.5, color: "#94a3b8" }}>
                                        {sub.route}
                                      </Typography>
                                    </TableCell>
                                    {actions.map((a) => {
                                      const ac = actionColor(a);
                                      return (
                                        <TableCell key={a} align="center" padding="checkbox">
                                          <Checkbox
                                            size="small"
                                            disabled={!roleEditable}
                                            checked={Boolean(matrixDraft[sub.key]?.[a])}
                                            onChange={() => toggleSingleCell(sub.key, a)}
                                            sx={{
                                              p: 0.5,
                                              color: `${ac}77`,
                                              "&.Mui-checked": { color: ac },
                                              "& .MuiSvgIcon-root": { fontSize: 18 },
                                            }}
                                          />
                                        </TableCell>
                                      );
                                    })}
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </AccordionDetails>
                      </Accordion>
                    );
                  })}

                  {/* Sticky save bar */}
                  <Box
                    sx={{
                      position: "sticky",
                      bottom: 8,
                      mt: 1.5,
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      px: 1.5,
                      py: 1,
                      borderRadius: R,
                      border: `1px solid ${dirty ? "#fdba74" : "#e2e8f0"}`,
                      bgcolor: dirty ? "#fff7ed" : "#f8fafc",
                      boxShadow: dirty ? "0 4px 14px rgba(242,101,34,.18)" : "none",
                      transition: "all .25s ease",
                      zIndex: 2,
                    }}
                  >
                    <Typography sx={{ fontSize: 12, color: dirty ? "#c2410c" : "#64748b", fontWeight: dirty ? 600 : 400 }}>
                      {dirty
                        ? "You have unsaved changes for this role."
                        : `${grantedCells} of ${totalCells} permissions granted. No pending changes.`}
                    </Typography>
                    <Stack direction="row" spacing={0.75}>
                      <Button size="small" variant="outlined" startIcon={<UndoIcon fontSize="small" />} disabled={!dirty} onClick={handleDiscard} sx={outlineTone("#64748b")}>
                        Discard
                      </Button>
                      <Button size="small" variant="contained" startIcon={<SaveOutlinedIcon fontSize="small" />} disabled={!roleEditable || saving || !dirty} onClick={handleSaveMatrix} sx={solidTone(ACCENT)}>
                        {saving ? "Saving..." : "Save Permissions"}
                      </Button>
                    </Stack>
                  </Box>
                </Box>
              )}

              {/* ==================== TAB 1: ROLE MASTER ==================== */}
              {activeTab === 1 && (
                <Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 1.25, mb: 1.5 }}>
                    <Stack direction="row" spacing={1.25}>
                      <TextField
                        size="small"
                        placeholder="Search roles..."
                        value={roleSearch}
                        onChange={(e) => setRoleSearch(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon fontSize="small" sx={{ color: "#94a3b8" }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{ ...fieldSx, minWidth: 210 }}
                      />
                      <FormControl size="small" sx={{ minWidth: 170 }}>
                        <Select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          sx={selectSx}
                          MenuProps={menuProps}
                        >
                          <MenuItem value="ALL" sx={menuItemSx}>All Categories</MenuItem>
                          {ROLE_CATEGORIES.map((c) => (
                            <MenuItem key={c} value={c} sx={menuItemSx}>
                              <Dot color={categoryColor(c)} />
                              {c}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Stack>

                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddIcon fontSize="small" />}
                      onClick={() =>
                        setRoleDialog({
                          open: true,
                          mode: "create",
                          id: "",
                          name: "",
                          description: "",
                          category: "Custom",
                          copyFromRoleId: "",
                        })
                      }
                      sx={solidTone("#059669")}
                    >
                      Create Role
                    </Button>
                  </Box>

                  <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: R, maxHeight: 560 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={thSx}>Role Name</TableCell>
                          <TableCell sx={thSx}>Key</TableCell>
                          <TableCell sx={thSx}>Category</TableCell>
                          <TableCell sx={thSx}>Type</TableCell>
                          <TableCell sx={thSx}>Description</TableCell>
                          <TableCell align="right" sx={thSx}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredRoles.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 4, color: "#94a3b8", fontSize: 12 }}>
                              No roles found. Try a different search or create a new role.
                            </TableCell>
                          </TableRow>
                        )}
                        {filteredRoles.map((r) => {
                          const cc = categoryColor(r.category);
                          const typeColor = r.isSuperAdmin ? "#dc2626" : r.isSystem ? "#2563eb" : "#16a34a";
                          return (
                            <TableRow key={r._id} hover sx={rowSx}>
                              <TableCell sx={{ ...tdSx, fontWeight: 600, borderLeft: `3px solid ${cc}` }}>
                                {r.name}
                              </TableCell>
                              <TableCell sx={{ ...tdSx, color: "#64748b" }}>{r.key}</TableCell>
                              <TableCell sx={tdSx}>
                                <Chip size="small" label={r.category} sx={chipTone(cc)} />
                              </TableCell>
                              <TableCell sx={tdSx}>
                                <Chip
                                  size="small"
                                  label={r.isSuperAdmin ? "Super Admin" : r.isSystem ? "System" : "Custom"}
                                  sx={chipTone(typeColor)}
                                />
                              </TableCell>
                              <TableCell sx={{ ...tdSx, color: "#475569", maxWidth: 320 }}>
                                {r.description || "-"}
                              </TableCell>
                              <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                                <Tooltip title="View / Edit Matrix">
                                  <IconButton
                                    size="small"
                                    sx={{ color: "#2563eb", borderRadius: R, "&:hover": { bgcolor: "#2563eb14" } }}
                                    onClick={() => {
                                      setSelectedRoleId(String(r._id));
                                      setActiveTab(0);
                                    }}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Edit Role">
                                  <span>
                                    <IconButton
                                      size="small"
                                      sx={{ color: "#d97706", borderRadius: R, "&:hover": { bgcolor: "#d9770614" } }}
                                      disabled={r.isSuperAdmin && !currentUserIsSuperAdmin}
                                      onClick={() =>
                                        setRoleDialog({
                                          open: true,
                                          mode: "edit",
                                          id: r._id,
                                          name: r.name,
                                          description: r.description || "",
                                          category: r.category || "Custom",
                                          copyFromRoleId: "",
                                        })
                                      }
                                    >
                                      <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                                <Tooltip title={r.isSystem ? "System roles cannot be deleted" : "Delete Role"}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      sx={{ color: "#dc2626", borderRadius: R, "&:hover": { bgcolor: "#dc262614" } }}
                                      disabled={r.isSystem || r.isSuperAdmin}
                                      onClick={() => dispatch(deleteRbacRole(r._id))}
                                    >
                                      <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}

              {/* ==================== TAB 2: USER ROLE ASSIGNMENT ==================== */}
              {activeTab === 2 && (
                <Box>
                  <Box sx={{ mb: 1.5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Search user by name, email, or designation..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon fontSize="small" sx={{ color: "#94a3b8" }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ ...fieldSx, minWidth: 290 }}
                    />
                    <Chip size="small" label={`${filteredUsers.length} users`} sx={chipTone("#2563eb", { alignSelf: "center" })} />
                  </Box>

                  <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: R, maxHeight: 560 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={thSx}>User</TableCell>
                          <TableCell sx={thSx}>Type</TableCell>
                          <TableCell sx={thSx}>Assigned RBAC Roles</TableCell>
                          <TableCell sx={thSx}>Scope (Class / Section / Subject)</TableCell>
                          <TableCell align="right" sx={thSx}>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredUsers.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#94a3b8", fontSize: 12 }}>
                              No users match your search.
                            </TableCell>
                          </TableRow>
                        )}
                        {filteredUsers.map((u) => (
                          <TableRow key={u._id} hover sx={rowSx}>
                            <TableCell sx={tdSx}>
                              <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{u.name}</Typography>
                              <Typography sx={{ fontSize: 11, color: "#64748b" }}>{u.email || u.defaultRoleLabel}</Typography>
                            </TableCell>
                            <TableCell sx={tdSx}>
                              <Chip size="small" label={u.userType} sx={chipTone("#0891b2")} />
                            </TableCell>
                            <TableCell sx={tdSx}>
                              <Stack direction="row" flexWrap="wrap" gap={0.5}>
                                {(u.roleKeys || []).length > 0 ? (
                                  u.roleKeys.map((rk) => (
                                    <Chip
                                      key={rk}
                                      size="small"
                                      label={roleNameMap.get(rk) || rk}
                                      sx={chipTone(rk === "super_admin" ? "#dc2626" : "#7c3aed")}
                                    />
                                  ))
                                ) : (
                                  <Chip size="small" label={`Default (${u.defaultRoleLabel})`} sx={chipTone("#64748b")} />
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell sx={{ ...tdSx, fontSize: 11.5, color: "#475569" }}>
                              {[
                                u.assignedClassIds?.length ? `Classes: ${u.assignedClassIds.join(", ")}` : "",
                                u.assignedSections?.length ? `Sections: ${u.assignedSections.join(", ")}` : "",
                                u.assignedSubjects?.length ? `Subjects: ${u.assignedSubjects.join(", ")}` : "",
                              ]
                                .filter(Boolean)
                                .join(" | ") || "School-wide / Role Default"}
                            </TableCell>
                            <TableCell align="right" sx={tdSx}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => openAssignModal(u)}
                                sx={outlineTone(ACCENT)}
                              >
                                Assign Roles
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}

              {/* ==================== TAB 3: ROLE DETAILS ==================== */}
              {activeTab === 3 && (
                <Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
                    <FormControl size="small" sx={{ minWidth: 250 }}>
                      <Select
                        value={selectedRole?._id || ""}
                        onChange={(e) => setSelectedRoleId(e.target.value)}
                        sx={selectSx}
                        MenuProps={menuProps}
                      >
                        {roles.map((r) => (
                          <MenuItem key={r._id} value={r._id} sx={menuItemSx}>
                            <Dot color={categoryColor(r.category)} />
                            {r.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    {selectedRole && (
                      <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
                        {selectedRole.description}
                      </Typography>
                    )}
                  </Stack>

                  {grantedSummaryForRole.length === 0 ? (
                    <Alert severity="info" sx={{ fontSize: 12, borderRadius: R }}>
                      No permissions currently granted to this role. Open the Permission Matrix tab to add some.
                    </Alert>
                  ) : (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", lg: "repeat(2, 1fr)" },
                        gap: 1.25,
                      }}
                    >
                      {grantedSummaryForRole.map((mod) => {
                        const mc = moduleColorMap.get(mod.moduleKey) || ACCENT;
                        return (
                          <Paper
                            key={mod.moduleKey}
                            variant="outlined"
                            sx={{
                              borderRadius: R,
                              borderColor: `${mc}44`,
                              borderTop: `3px solid ${mc}`,
                              overflow: "hidden",
                              transition: "box-shadow .2s ease",
                              "&:hover": { boxShadow: `0 3px 10px ${mc}22` },
                            }}
                          >
                            <Box sx={{ px: 1.5, py: 1, bgcolor: `${mc}0f`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <Typography sx={{ fontWeight: 700, fontSize: 13, color: mc }}>{schoolModuleLabel(mod)}</Typography>
                              <Chip size="small" label={`${mod.grantedSubs.length} submodules`} sx={chipTone(mc)} />
                            </Box>
                            <Stack spacing={0.75} sx={{ p: 1.5 }}>
                              {mod.grantedSubs.map((sub) => (
                                <Box
                                  key={sub.key}
                                  sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 0.75,
                                    pb: 0.75,
                                    borderBottom: "1px dashed #e2e8f0",
                                    "&:last-child": { borderBottom: "none", pb: 0 },
                                  }}
                                >
                                  <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{schoolSubmoduleLabel(sub)}</Typography>
                                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                                    {sub.grantedActions.map((a) => (
                                      <Chip
                                        key={a}
                                        size="small"
                                        label={ACTION_LABELS[a] || a}
                                        sx={chipTone(actionColor(a), { fontSize: 10.5, height: 19 })}
                                      />
                                    ))}
                                  </Stack>
                                </Box>
                              ))}
                            </Stack>
                          </Paper>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              )}

              {/* ==================== TAB 4: AUDIT LOGS ==================== */}
              {activeTab === 4 && (
                <Box>
                  <Box sx={{ display: "flex", gap: 1.25, mb: 1.5 }}>
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                      <Select
                        displayEmpty
                        value={auditActionFilter}
                        sx={selectSx}
                        MenuProps={menuProps}
                        onChange={(e) => {
                          setAuditActionFilter(e.target.value);
                          dispatch(fetchRbacAuditLogs({ action: e.target.value }));
                        }}
                      >
                        <MenuItem value="" sx={menuItemSx}>All Actions</MenuItem>
                        {Object.keys(AUDIT_COLORS).map((act) => (
                          <MenuItem key={act} value={act} sx={menuItemSx}>
                            <Dot color={AUDIT_COLORS[act]} />
                            {act.toUpperCase()}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: R, maxHeight: 560 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={thSx}>Time</TableCell>
                          <TableCell sx={thSx}>Action</TableCell>
                          <TableCell sx={thSx}>Module</TableCell>
                          <TableCell sx={thSx}>Actor</TableCell>
                          <TableCell sx={thSx}>Summary</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {auditLogs.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#94a3b8", fontSize: 12 }}>
                              No audit logs recorded yet.
                            </TableCell>
                          </TableRow>
                        ) : (
                          auditLogs.map((log) => (
                            <TableRow key={log._id} hover sx={rowSx}>
                              <TableCell sx={{ ...tdSx, fontSize: 11.5, whiteSpace: "nowrap", color: "#475569" }}>
                                {new Date(log.createdAt).toLocaleString()}
                              </TableCell>
                              <TableCell sx={tdSx}>
                                <Chip
                                  size="small"
                                  label={log.action?.toUpperCase()}
                                  sx={chipTone(AUDIT_COLORS[log.action] || "#64748b", { fontSize: 10.5 })}
                                />
                              </TableCell>
                              <TableCell sx={tdSx}>{log.module}</TableCell>
                              <TableCell sx={{ ...tdSx, fontWeight: 600 }}>{log.actorName}</TableCell>
                              <TableCell sx={tdSx}>{log.summary}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </>
          )}
        </Box>
      </Paper>

      {/* Create / Edit Role Dialog */}
      <Dialog
        open={roleDialog.open}
        onClose={() => setRoleDialog((prev) => ({ ...prev, open: false }))}
        maxWidth="sm"
        fullWidth
        PaperProps={dialogPaper}
      >
        <DialogTitle sx={dialogTitleSx(roleDialog.mode === "create" ? "#059669" : "#d97706")}>
          {roleDialog.mode === "create" ? "Create New Role" : "Edit Role"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1.75} sx={{ mt: 2 }}>
            <TextField
              size="small"
              label="Role Name"
              value={roleDialog.name}
              onChange={(e) => setRoleDialog((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
              autoFocus
              sx={dialogTextFieldSx}
            />
            <FormControl size="small" fullWidth>
              <Select
                value={roleDialog.category}
                onChange={(e) => setRoleDialog((prev) => ({ ...prev, category: e.target.value }))}
                sx={selectSx}
                MenuProps={menuProps}
              >
                {ROLE_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c} sx={menuItemSx}>
                    <Dot color={categoryColor(c)} />
                    {c}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size="small"
              label="Description"
              multiline
              rows={2}
              value={roleDialog.description}
              onChange={(e) => setRoleDialog((prev) => ({ ...prev, description: e.target.value }))}
              fullWidth
              sx={dialogTextFieldSx}
            />
            {roleDialog.mode === "create" && (
              <FormControl size="small" fullWidth>
                <Select
                  displayEmpty
                  value={roleDialog.copyFromRoleId}
                  onChange={(e) => setRoleDialog((prev) => ({ ...prev, copyFromRoleId: e.target.value }))}
                  sx={selectSx}
                  MenuProps={menuProps}
                >
                  <MenuItem value="" sx={menuItemSx}>Start with empty permissions</MenuItem>
                  {roles
                    .filter((r) => !r.isSuperAdmin || currentUserIsSuperAdmin)
                    .map((r) => (
                      <MenuItem key={r._id} value={r._id} sx={menuItemSx}>
                        Copy permissions from: {r.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setRoleDialog((prev) => ({ ...prev, open: false }))} sx={outlineTone("#64748b")} variant="outlined">
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleSaveRoleDialog}
            disabled={saving || !roleDialog.name.trim()}
            sx={solidTone(roleDialog.mode === "create" ? "#059669" : "#d97706")}
          >
            {roleDialog.mode === "create" ? "Create" : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Copy Role Permissions Dialog */}
      <Dialog
        open={copyDialog.open}
        onClose={() => setCopyDialog({ open: false, sourceRoleId: "" })}
        maxWidth="xs"
        fullWidth
        PaperProps={dialogPaper}
      >
        <DialogTitle sx={dialogTitleSx("#0891b2")}>Copy Permissions To {selectedRole?.name}</DialogTitle>
        <DialogContent>
          <FormControl size="small" fullWidth sx={{ mt: 2 }}>
            <Select
              displayEmpty
              value={copyDialog.sourceRoleId}
              onChange={(e) => setCopyDialog({ open: true, sourceRoleId: e.target.value })}
              sx={selectSx}
              MenuProps={menuProps}
            >
              <MenuItem value="" sx={menuItemSx}>Select Source Role</MenuItem>
              {roles
                .filter((r) => r._id !== selectedRole?._id && (!r.isSuperAdmin || currentUserIsSuperAdmin))
                .map((r) => (
                  <MenuItem key={r._id} value={r._id} sx={menuItemSx}>
                    <Dot color={categoryColor(r.category)} />
                    {r.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" variant="outlined" onClick={() => setCopyDialog({ open: false, sourceRoleId: "" })} sx={outlineTone("#64748b")}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={!copyDialog.sourceRoleId || saving}
            onClick={handleCopyPermissions}
            sx={solidTone("#0891b2")}
          >
            Copy
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign User Roles Dialog */}
      <Dialog
        open={assignDialog.open}
        onClose={() => setAssignDialog((prev) => ({ ...prev, open: false }))}
        maxWidth="sm"
        fullWidth
        PaperProps={dialogPaper}
      >
        <DialogTitle sx={dialogTitleSx("#7c3aed")}>Assign Roles: {assignDialog.user?.name}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.75} sx={{ mt: 2 }}>
            <Autocomplete
              multiple
              size="small"
              options={roles.filter((r) => !r.isSuperAdmin || currentUserIsSuperAdmin)}
              value={roles.filter((r) => assignDialog.roleKeys.includes(r.key))}
              onChange={(_, val) =>
                setAssignDialog((prev) => ({ ...prev, roleKeys: val.map((r) => r.key) }))
              }
              getOptionLabel={(opt) => `${opt.name} (${opt.category})`}
              isOptionEqualToValue={(opt, val) => opt.key === val.key}
              ListboxProps={{ sx: { fontSize: 12.5 } }}
              componentsProps={{ paper: { sx: { borderRadius: R } } }}
              sx={{
                ...fieldSx,
                "& .MuiChip-root": { borderRadius: "3px", fontSize: 11, height: 22 },
              }}
              renderInput={(params) => <TextField {...params} label="Authorized Roles" />}
            />
            <TextField
              size="small"
              label="Assigned Class IDs / Names (optional, comma-separated)"
              value={assignDialog.assignedClassIdsText}
              onChange={(e) =>
                setAssignDialog((prev) => ({ ...prev, assignedClassIdsText: e.target.value }))
              }
              fullWidth
              sx={dialogTextFieldSx}
            />
            <TextField
              size="small"
              label="Assigned Sections (optional, comma-separated)"
              value={assignDialog.assignedSectionsText}
              onChange={(e) =>
                setAssignDialog((prev) => ({ ...prev, assignedSectionsText: e.target.value }))
              }
              fullWidth
              sx={dialogTextFieldSx}
            />
            <TextField
              size="small"
              label="Assigned Subjects (optional, comma-separated)"
              value={assignDialog.assignedSubjectsText}
              onChange={(e) =>
                setAssignDialog((prev) => ({ ...prev, assignedSubjectsText: e.target.value }))
              }
              fullWidth
              sx={dialogTextFieldSx}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" variant="outlined" onClick={() => setAssignDialog((prev) => ({ ...prev, open: false }))} sx={outlineTone("#64748b")}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={saving}
            onClick={handleSaveAssignment}
            sx={solidTone("#7c3aed")}
          >
            Save Assignment
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3500}
        onClose={() => dispatch(clearRbacNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearRbacNotice())}
          severity={error ? "error" : "success"}
          variant="filled"
          sx={{ fontSize: 12.5, borderRadius: R }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}