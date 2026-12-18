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
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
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
import {
  CalendarMonth,
  Check,
  Clear,
  Close,
  GroupAdd,
  InboxOutlined,
  PersonOutline,
  Refresh,
  Search,
} from "@mui/icons-material";
import {
  bulkAssignMultiGroupsThunk,
  clearMultiAssignData,
  clearStudentFeeNotice,
  fetchStudentFeeOptions,
  searchMultiGroupAssignThunk,
} from "../../../state/studentFeeSlice";

const PALETTE = [
  "#db2777", // Pink
  "#4f46e5", // Indigo
  "#0d9488", // Teal
  "#ea580c", // Orange
  "#7c3aed", // Violet
  "#0284c7", // Sky
  "#16a34a", // Emerald
  "#d97706", // Amber
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const fmtNum = (val) => (Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const selectSx = (accent = "#4f46e5") => ({
  minHeight: 33,
  fontSize: 12,
  borderRadius: RADIUS,
  bgcolor: "#fff",
  color: "#1e293b",
  fontWeight: 600,
  "& .MuiSelect-select": { py: "5px", px: 1.15 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "&.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const menuProps = {
  PaperProps: {
    sx: {
      mt: 0.5,
      borderRadius: RADIUS,
      border: "1px solid #e2e8f0",
      boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
      maxHeight: 300,
    },
  },
};

export default function MultiGroupAssign() {
  const dispatch = useDispatch();
  const {
    options,
    optionsLoading,
    multiAssignData,
    multiAssignLoading,
    multiAssignSaving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [session, setSession] = useState("");
  const [classId, setClassId] = useState("");
  const [sections, setSections] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [studentFilter, setStudentFilter] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);
  const [includeTransportHostel, setIncludeTransportHostel] = useState(true);
  const [inspectStudent, setInspectStudent] = useState(null);
  const [localNotice, setLocalNotice] = useState({ open: false, severity: "warning", message: "" });

  useEffect(() => {
    dispatch(fetchStudentFeeOptions());
    return () => {
      dispatch(clearMultiAssignData());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!session && options) {
      const preferred = options.defaultSession || options.sessions?.[0]?.value || "";
      if (preferred) setSession(preferred);
    }
  }, [options, session]);

  const sessions = useMemo(() => options?.sessions || [], [options]);
  const classes = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => {
    const map = new Map();
    (options?.sections || []).forEach((s) => {
      const val = String(s.value || s.label || "").trim();
      if (val && !map.has(val.toUpperCase())) map.set(val.toUpperCase(), { value: val, label: s.label || val });
    });
    (multiAssignData?.availableSections || []).forEach((sec) => {
      const val = String(sec || "").trim();
      if (val && !map.has(val.toUpperCase())) map.set(val.toUpperCase(), { value: val, label: val });
    });
    return [...map.values()];
  }, [options, multiAssignData]);
  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.value === session) || null,
    [sessions, session]
  );

  // Only show results once user has searched for a class (matches Image 2 empty initial state!)
  const activeStudents = useMemo(() => {
    if (!hasSearched || !multiAssignData || multiAssignData.classId !== classId) return [];
    return multiAssignData.students || [];
  }, [hasSearched, multiAssignData, classId]);

  const visibleStudents = useMemo(() => {
    const q = studentFilter.trim().toLowerCase();
    if (!q) return activeStudents;
    return activeStudents.filter((s) =>
      [s.displayName, s.admissionNo, s.section].join(" ").toLowerCase().includes(q)
    );
  }, [activeStudents, studentFilter]);

  const availableGroups = useMemo(() => {
    if (!hasSearched || !multiAssignData || multiAssignData.classId !== classId) return [];
    return multiAssignData.groups || [];
  }, [hasSearched, multiAssignData, classId]);

  const selectedGroupsTotal = useMemo(() => {
    const set = new Set(selectedGroupIds);
    return availableGroups
      .filter((g) => set.has(g._id))
      .reduce((sum, g) => sum + (Number(g.totalAmount) || 0), 0);
  }, [availableGroups, selectedGroupIds]);

  const allVisibleSelected =
    visibleStudents.length > 0 && visibleStudents.every((s) => selectedStudentIds.includes(s._id));
  const someVisibleSelected =
    visibleStudents.some((s) => selectedStudentIds.includes(s._id)) && !allVisibleSelected;

  const allGroupsSelected =
    availableGroups.length > 0 && selectedGroupIds.length === availableGroups.length;

  const notify = (message, severity = "warning") => {
    setLocalNotice({ open: true, severity, message });
  };

  const runSearch = async (targetSession = session, targetClassId = classId, targetSections = sections) => {
    if (!targetClassId) {
      notify("Please select a Class before searching.");
      return;
    }
    setHasSearched(true);
    setSelectedStudentIds([]);
    setSelectedGroupIds([]);
    setStudentFilter("");
    await dispatch(
      searchMultiGroupAssignThunk({
        session: targetSession,
        classId: targetClassId,
        sections: targetSections,
      })
    );
  };

  const handleClassChange = (nextClassId) => {
    setClassId(nextClassId);
    setHasSearched(false);
    setSelectedStudentIds([]);
    setSelectedGroupIds([]);
  };

  const handleToggleAllStudents = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleStudents.map((s) => s._id));
      setSelectedStudentIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedStudentIds((prev) => [...new Set([...prev, ...visibleStudents.map((s) => s._id)])]);
    }
  };

  const handleToggleOneStudent = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAllGroups = () => {
    if (allGroupsSelected) {
      setSelectedGroupIds([]);
    } else {
      setSelectedGroupIds(availableGroups.map((g) => g._id));
    }
  };

  const handleAssignSelected = async () => {
    if (!selectedStudentIds.length) {
      notify("Please select at least one student from the table.");
      return;
    }
    if (!selectedGroupIds.length) {
      notify("Please select at least one fee group in the SELECT GROUP panel.");
      return;
    }

    const action = await dispatch(
      bulkAssignMultiGroupsThunk({
        session,
        classId,
        studentIds: selectedStudentIds,
        groupIds: selectedGroupIds,
        includeTransportHostel,
      })
    );
    if (bulkAssignMultiGroupsThunk.fulfilled.match(action)) {
      // Reload student rows to reflect fresh assigned group counts
      await dispatch(
        searchMultiGroupAssignThunk({ session, classId, sections })
      );
      setSelectedStudentIds([]);
    }
  };

  const handleRefresh = () => {
    dispatch(fetchStudentFeeOptions());
    if (hasSearched && classId) {
      dispatch(searchMultiGroupAssignThunk({ session, classId, sections }));
    }
  };

  const summary = multiAssignData?.summary || { totalStudents: 0, totalGroups: 0, withTransport: 0, withHostel: 0 };

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #db277718 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #4f46e518 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #14b8a618 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* Top Compact Colorful Header Bar */}
      <Card
        elevation={0}
        sx={{
          maxWidth: 1460,
          mx: "auto",
          mb: 1.5,
          borderRadius: RADIUS,
          overflow: "hidden",
          bgcolor: "rgba(255,255,255,0.95)",
          border: "1px solid #e2e8f0",
          boxShadow: "0 6px 20px rgba(219, 39, 119, 0.05)",
        }}
      >
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #db2777, #7c3aed, #4f46e5, #0d9488, #f59e0b, #ea580c)",
          }}
        />
        <Box sx={{ px: 2, py: 1.2 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            spacing={1}
          >
            <Stack direction="row" alignItems="center" spacing={1.1}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: RADIUS,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  backgroundImage: "linear-gradient(135deg, #db2777, #4f46e5)",
                  boxShadow: "0 5px 12px rgba(219, 39, 119, 0.25)",
                  flexShrink: 0,
                }}
              >
                <GroupAdd sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 0.3,
                      background: "linear-gradient(90deg, #db2777, #ea580c)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    MULTI GROUP ASSIGN
                  </Typography>
                  {hasSearched && activeStudents.length > 0 ? (
                    <>
                      <Chip
                        size="small"
                        label={`Students: ${summary.totalStudents}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
                      />
                      <Chip
                        size="small"
                        label={`Groups: ${summary.totalGroups}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fdf2f8", color: "#db2777" }}
                      />
                      <Chip
                        size="small"
                        label={`Transport: ${summary.withTransport}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#f0fdfa", color: "#0f766e" }}
                      />
                      <Chip
                        size="small"
                        label={`Hostel: ${summary.withHostel}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#f5f3ff", color: "#7c3aed" }}
                      />
                    </>
                  ) : null}
                </Stack>
                <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.1 }}>
                  Filter students by Class &amp; Section and bulk-assign multiple term Fee Groups in one step.
                </Typography>
              </Box>
            </Stack>

            {/* Right controls: DB Session Picker + Refresh */}
            <Stack direction="row" spacing={0.85} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 165 }}>
                <Select
                  displayEmpty
                  value={session}
                  onChange={(e) => {
                    setSession(e.target.value);
                    setHasSearched(false);
                    setSelectedStudentIds([]);
                    setSelectedGroupIds([]);
                  }}
                  disabled={optionsLoading && !sessions.length}
                  MenuProps={menuProps}
                  sx={selectSx("#4f46e5")}
                  renderValue={(val) =>
                    val ? (
                      <Stack direction="row" alignItems="center" spacing={0.55}>
                        <CalendarMonth sx={{ fontSize: 14, color: "#4f46e5" }} />
                        <span>{val}</span>
                        {selectedSessionObj?.isCurrentSession ? (
                          <Box
                            component="span"
                            sx={{ px: 0.5, py: 0.1, borderRadius: "3px", fontSize: 8.5, fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }}
                          >
                            DB
                          </Box>
                        ) : null}
                      </Stack>
                    ) : (
                      <Box component="span" sx={{ color: "#94a3b8" }}>Session</Box>
                    )
                  }
                >
                  {sessions.map((s) => (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                      <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" spacing={1}>
                        <span>{s.label}</span>
                        {s.isCurrentSession ? (
                          <Chip size="small" label="Current" sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                        ) : null}
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Tooltip title="Refresh from server" arrow>
                <span>
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={multiAssignLoading || optionsLoading}
                    sx={{
                      width: 32,
                      height: 32,
                      color: "#0891b2",
                      bgcolor: "#ecfeff",
                      border: "1px solid #a5f3fc",
                      borderRadius: RADIUS,
                      "&:hover": { bgcolor: "#cffafe" },
                    }}
                  >
                    <Refresh sx={{ fontSize: 16 }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* Main Split Two-Panel Layout (Left: Students Table, Right: SELECT GROUP — exact match to Images 1, 2, 3!) */}
      <Grid container spacing={1.5} sx={{ maxWidth: 1460, mx: "auto" }} alignItems="flex-start">
        {/* LEFT PANEL: MULTI GROUP ASSIGN */}
        <Grid item xs={12} lg={8.6}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(79, 70, 229, 0.06)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: 0.4,
                  color: "#ea580c",
                  mb: 1.5,
                  textTransform: "uppercase",
                }}
              >
                MULTI GROUP ASSIGN
              </Typography>

              {/* Filter Row: Select Class + Multi-Select Section (chips like "A ×") + Search */}
              <Box
                sx={{
                  p: 1.15,
                  mb: 1.4,
                  borderRadius: RADIUS,
                  border: "1px solid #e2e8f0",
                  backgroundImage: "linear-gradient(90deg, #fdf2f855, #eef2ff55, #f0fdfa55)",
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  alignItems={{ xs: "stretch", sm: "center" }}
                  flexWrap="wrap"
                  useFlexGap
                >
                  {/* Select Class */}
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 215 } }}>
                    <Select
                      displayEmpty
                      value={classId}
                      onChange={(e) => handleClassChange(e.target.value)}
                      MenuProps={menuProps}
                      sx={selectSx("#4f46e5")}
                      renderValue={(val) => {
                        if (!val) return <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>Select Class</Box>;
                        return classes.find((c) => c.value === val)?.label || val;
                      }}
                    >
                      <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                        Select Class
                      </MenuItem>
                      {classes.map((cls) => (
                        <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12 }}>
                          {cls.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Select Section (Multi-select with removable chips "A ×") */}
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 220 } }}>
                    <Select
                      multiple
                      displayEmpty
                      value={sections}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSections(typeof val === "string" ? val.split(",") : val);
                      }}
                      MenuProps={menuProps}
                      sx={selectSx("#0d9488")}
                      renderValue={(selected) => {
                        if (!selected.length) {
                          return <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>Select Section</Box>;
                        }
                        return (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {selected.map((sec) => (
                              <Chip
                                key={sec}
                                size="small"
                                label={sec}
                                onMouseDown={(e) => e.stopPropagation()}
                                onDelete={() => setSections((prev) => prev.filter((s) => s !== sec))}
                                sx={{
                                  height: 20,
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  borderRadius: "4px",
                                  bgcolor: "#f0fdfa",
                                  color: "#0f766e",
                                  border: "1px solid #99f6e4",
                                }}
                              />
                            ))}
                          </Stack>
                        );
                      }}
                    >
                      {sectionOptions.map((sec) => (
                        <MenuItem key={sec.value} value={sec.value} sx={{ fontSize: 12, py: 0.4 }}>
                          <Checkbox
                            size="small"
                            checked={sections.includes(sec.value)}
                            sx={{ p: 0.4, mr: 0.75, "&.Mui-checked": { color: "#0d9488" } }}
                          />
                          <span>{sec.label}</span>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Search Button */}
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    disabled={multiAssignLoading}
                    onClick={() => runSearch()}
                    startIcon={
                      multiAssignLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />
                    }
                    sx={{
                      height: 33,
                      px: 2.1,
                      textTransform: "none",
                      fontSize: 12,
                      fontWeight: 700,
                      borderRadius: RADIUS,
                      color: "#fff",
                      backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
                      "&:hover": { filter: "brightness(1.05)" },
                    }}
                  >
                    {multiAssignLoading ? "Searching..." : "Search"}
                  </Button>
                </Stack>
              </Box>

              {/* Action Bar: Add Button + "Selected N items" + Quick Student Filter */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
                spacing={1}
                sx={{ mb: 1.25 }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    disabled={selectedStudentIds.length === 0 || multiAssignSaving}
                    onClick={handleAssignSelected}
                    startIcon={multiAssignSaving ? <CircularProgress size={13} color="inherit" /> : null}
                    sx={{
                      height: 30,
                      px: 2,
                      textTransform: "none",
                      fontSize: 11.5,
                      fontWeight: 700,
                      borderRadius: RADIUS,
                      color: "#fff",
                      backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
                      "&:hover": { filter: "brightness(1.05)" },
                      "&.Mui-disabled": {
                        backgroundImage: "none",
                        bgcolor: "#eef2f6",
                        color: "#94a3b8",
                      },
                    }}
                  >
                    {multiAssignSaving ? "Assigning..." : "Add"}
                  </Button>

                  {selectedStudentIds.length > 0 ? (
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>
                        Selected {selectedStudentIds.length} item{selectedStudentIds.length === 1 ? "" : "s"}
                      </Typography>
                      {selectedGroupIds.length > 0 ? (
                        <Chip
                          size="small"
                          label={`× ${selectedGroupIds.length} group${selectedGroupIds.length === 1 ? "" : "s"}`}
                          sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fdf2f8", color: "#db2777" }}
                        />
                      ) : null}
                    </Stack>
                  ) : null}
                </Stack>

                {activeStudents.length > 0 ? (
                  <TextField
                    size="small"
                    placeholder="Filter student name / adm no..."
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                    sx={{
                      width: { xs: "100%", sm: 215 },
                      "& .MuiInputBase-root": { height: 29, fontSize: 11.5, borderRadius: RADIUS, bgcolor: "#f8fafc" },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 14, color: "#64748b" }} />
                        </InputAdornment>
                      ),
                      endAdornment: studentFilter ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setStudentFilter("")} sx={{ p: 0.2 }}>
                            <Clear sx={{ fontSize: 13 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                  />
                ) : null}
              </Stack>

              {/* Students Table (Exact 6 columns from Images 1, 2, 3!) */}
              <TableContainer
                sx={{
                  border: "1px solid #dbe2ec",
                  borderRadius: RADIUS,
                  maxHeight: 540,
                  overflow: "auto",
                  bgcolor: "#fff",
                  "&::-webkit-scrollbar": { width: 6, height: 6 },
                  "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 3 },
                }}
              >
                <Table size="small" stickyHeader sx={{ minWidth: 640 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox" sx={{ bgcolor: "#eef2ff", borderBottom: "2px solid #c7d2fe", py: 0.75 }}>
                        <Checkbox
                          size="small"
                          disabled={visibleStudents.length === 0}
                          checked={allVisibleSelected}
                          indeterminate={someVisibleSelected}
                          onChange={handleToggleAllStudents}
                          sx={{
                            p: 0.5,
                            "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#ea580c" },
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#eef2ff", fontSize: 11, fontWeight: 800, color: "#312e81", borderBottom: "2px solid #c7d2fe", py: 0.9 }}>
                        Name (username)
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#f0fdfa", fontSize: 11, fontWeight: 800, color: "#0f766e", borderBottom: "2px solid #99f6e4", py: 0.9 }}>
                        Class
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#f5f3ff", fontSize: 11, fontWeight: 800, color: "#6d28d9", borderBottom: "2px solid #ddd6fe", py: 0.9 }}>
                        Section
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#fff7ed", fontSize: 11, fontWeight: 800, color: "#c2410c", borderBottom: "2px solid #fed7aa", py: 0.9, whiteSpace: "nowrap" }}>
                        Transport Fee (Rs)
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#fdf2f8", fontSize: 11, fontWeight: 800, color: "#be185d", borderBottom: "2px solid #fbcfe8", py: 0.9, whiteSpace: "nowrap" }}>
                        Hostel Fee (Rs)
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {multiAssignLoading ? (
                      Array.from({ length: 7 }).map((_, r) => (
                        <TableRow key={`sk-${r}`}>
                          {Array.from({ length: 6 }).map((__, c) => (
                            <TableCell key={c} sx={{ py: 0.9 }}>
                              <Skeleton height={18} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : visibleStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 7, border: 0 }}>
                          <Box sx={{ display: "grid", justifyItems: "center", gap: 0.5 }}>
                            <InboxOutlined sx={{ fontSize: 34, color: "#cbd5e1" }} />
                            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#64748b" }}>
                              No Data
                            </Typography>
                            <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                              {!hasSearched
                                ? "Select a Class (Section is optional) above and click Search."
                                : sections.length > 0 && (multiAssignData?.classTotalStudents || 0) > 0
                                  ? `No students found in selected section (${sections.join(", ")}). This class has ${multiAssignData.classTotalStudents} student(s)${
                                      multiAssignData.availableSections?.length
                                        ? ` in section(s): ${multiAssignData.availableSections.join(", ")}`
                                        : " without a section assigned"
                                    }.`
                                  : "No active students found in this class."}
                            </Typography>
                            {hasSearched && sections.length > 0 && (multiAssignData?.classTotalStudents || 0) > 0 ? (
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => {
                                  setSections([]);
                                  runSearch(session, classId, []);
                                }}
                                sx={{
                                  mt: 1,
                                  height: 28,
                                  px: 1.5,
                                  textTransform: "none",
                                  fontSize: 11,
                                  fontWeight: 700,
                                  borderRadius: RADIUS,
                                  color: "#4f46e5",
                                  borderColor: "#c7d2fe",
                                  bgcolor: "#eef2ff",
                                  "&:hover": { bgcolor: "#e0e7ff", borderColor: "#4f46e5" },
                                }}
                              >
                                Show all {multiAssignData.classTotalStudents} student(s) (All Sections)
                              </Button>
                            ) : null}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleStudents.map((student, idx) => {
                        const checked = selectedStudentIds.includes(student._id);
                        const accent = PALETTE[idx % PALETTE.length];
                        return (
                          <TableRow
                            key={student._id}
                            hover
                            selected={checked}
                            sx={{
                              bgcolor: checked ? "#fff7ed" : idx % 2 === 1 ? "#fafbfd" : "#fff",
                              "&.Mui-selected": { bgcolor: "#fff7ed !important" },
                              "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                            }}
                          >
                            <TableCell padding="checkbox" sx={{ py: 0.6, boxShadow: checked ? "inset 3px 0 0 #ea580c" : `inset 3px 0 0 transparent` }}>
                              <Checkbox
                                size="small"
                                checked={checked}
                                onChange={() => handleToggleOneStudent(student._id)}
                                sx={{ p: 0.5, "&.Mui-checked": { color: "#ea580c" } }}
                              />
                            </TableCell>
                            <TableCell sx={{ py: 0.85, fontSize: 11.5 }}>
                              <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                                <Typography
                                  component="button"
                                  type="button"
                                  onClick={() => setInspectStudent(student)}
                                  sx={{
                                    border: 0,
                                    p: 0,
                                    bgcolor: "transparent",
                                    cursor: "pointer",
                                    textAlign: "left",
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    color: "#2563eb",
                                    textDecoration: "underline",
                                    textUnderlineOffset: "2px",
                                    "&:hover": { color: "#1d4ed8" },
                                  }}
                                >
                                  {student.displayName}
                                </Typography>
                                {student.assignedGroups?.length > 0 ? (
                                  <Tooltip title="Click student name to view assigned fee groups" arrow>
                                    <Chip
                                      size="small"
                                      label={`${student.assignedGroups.length} grp${student.assignedGroups.length === 1 ? "" : "s"}`}
                                      sx={{
                                        height: 16,
                                        fontSize: 9.5,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: "#dcfce7",
                                        color: "#15803d",
                                      }}
                                    />
                                  </Tooltip>
                                ) : null}
                              </Stack>
                            </TableCell>
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 600, color: "#334155" }}>
                              {student.className}
                            </TableCell>
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#6d28d9" }}>
                              {student.section || "-"}
                            </TableCell>
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>
                              {student.transportFee > 0 ? (
                                <Chip
                                  size="small"
                                  label={fmtNum(student.transportFee)}
                                  sx={{
                                    height: 19,
                                    fontSize: 10.5,
                                    fontWeight: 800,
                                    borderRadius: "4px",
                                    bgcolor: "#f0fdfa",
                                    color: "#0f766e",
                                    border: "1px solid #99f6e4",
                                  }}
                                />
                              ) : (
                                <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>0</Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>
                              {student.hostelFee > 0 ? (
                                <Chip
                                  size="small"
                                  label={fmtNum(student.hostelFee)}
                                  sx={{
                                    height: 19,
                                    fontSize: 10.5,
                                    fontWeight: 800,
                                    borderRadius: "4px",
                                    bgcolor: "#f5f3ff",
                                    color: "#7c3aed",
                                    border: "1px solid #ddd6fe",
                                  }}
                                />
                              ) : (
                                <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>0</Typography>
                              )}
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
        </Grid>

        {/* RIGHT PANEL: SELECT GROUP (Matches Images 1, 2, 3!) */}
        <Grid item xs={12} lg={3.4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(219, 39, 119, 0.06)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: "linear-gradient(90deg, #db2777, #ea580c)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 0.4,
                    color: "#ea580c",
                    textTransform: "uppercase",
                  }}
                >
                  SELECT GROUP
                </Typography>
                {availableGroups.length > 0 ? (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleToggleSelectAllGroups}
                    sx={{
                      minWidth: 0,
                      height: 24,
                      px: 1.1,
                      textTransform: "none",
                      fontSize: 10.5,
                      fontWeight: 700,
                      borderRadius: "4px",
                      color: allGroupsSelected ? "#fff" : "#ea580c",
                      bgcolor: allGroupsSelected ? "#ea580c" : "#fff7ed",
                      borderColor: "#fdba74",
                      "&:hover": { bgcolor: allGroupsSelected ? "#c2410c" : "#ffedd5", borderColor: "#ea580c" },
                    }}
                  >
                    {allGroupsSelected ? "Clear All" : "Select All"}
                  </Button>
                ) : null}
              </Stack>

              {/* Multi-Select Fee Group Dropdown ("Please select Collect Fee!") */}
              <FormControl fullWidth size="small" disabled={availableGroups.length === 0}>
                <Select
                  multiple
                  displayEmpty
                  value={selectedGroupIds}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedGroupIds(typeof val === "string" ? val.split(",") : val);
                  }}
                  MenuProps={menuProps}
                  sx={selectSx("#ea580c")}
                  renderValue={(selected) => {
                    if (!selected.length) {
                      return (
                        <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>
                          Please select Collect Fee!
                        </Box>
                      );
                    }
                    if (selected.length === availableGroups.length) {
                      return (
                        <Chip
                          size="small"
                          label={`All ${selected.length} Fee Groups Selected`}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: "#fff7ed", color: "#ea580c" }}
                        />
                      );
                    }
                    return `${selected.length} group${selected.length === 1 ? "" : "s"} selected`;
                  }}
                >
                  {availableGroups.map((grp) => {
                    const picked = selectedGroupIds.includes(grp._id);
                    return (
                      <MenuItem
                        key={grp._id}
                        value={grp._id}
                        sx={{
                          fontSize: 11.5,
                          py: 0.65,
                          bgcolor: picked ? "#fff7ed !important" : "transparent",
                          fontWeight: picked ? 700 : 500,
                        }}
                      >
                        <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%" spacing={1}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: picked ? 700 : 500, color: "#1e293b" }}>
                            {grp.label}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#0284c7" }}>
                              ₹{fmtNum(grp.totalAmount)}
                            </Typography>
                            {picked ? <Check sx={{ fontSize: 14, color: "#ea580c" }} /> : null}
                          </Stack>
                        </Stack>
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              {/* Selected Groups Colorful Chip List + Summary */}
              {selectedGroupIds.length > 0 ? (
                <Box
                  sx={{
                    mt: 1.5,
                    p: 1.2,
                    borderRadius: RADIUS,
                    bgcolor: "#fafbfd",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.85 }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#4f46e5", textTransform: "uppercase" }}>
                      Selected ({selectedGroupIds.length})
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#0284c7" }}>
                      ₹{fmtNum(selectedGroupsTotal)} / student
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.55} flexWrap="wrap" useFlexGap sx={{ maxHeight: 200, overflowY: "auto" }}>
                    {availableGroups
                      .filter((g) => selectedGroupIds.includes(g._id))
                      .map((grp, idx) => {
                        const c = PALETTE[idx % PALETTE.length];
                        return (
                          <Chip
                            key={grp._id}
                            size="small"
                            label={`${grp.feeTerm} · ₹${fmtNum(grp.totalAmount)}`}
                            onDelete={() => setSelectedGroupIds((prev) => prev.filter((id) => id !== grp._id))}
                            sx={{
                              height: 21,
                              fontSize: 10,
                              fontWeight: 700,
                              borderRadius: "4px",
                              bgcolor: tint(c, 10),
                              color: c,
                              border: `1px solid ${tint(c, 26)}`,
                            }}
                          />
                        );
                      })}
                  </Stack>
                </Box>
              ) : null}

              {/* Helpful hint if class has no Fee Groups yet */}
              {hasSearched && !multiAssignLoading && availableGroups.length === 0 ? (
                <Alert severity="info" sx={{ mt: 1.5, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
                  No active Fee Groups found for this class in <strong>{session}</strong>. Create them first in <strong>Fee Group</strong>.
                </Alert>
              ) : null}

              {/* Include Transport / Hostel Fee Option */}
              {availableGroups.length > 0 ? (
                <Box sx={{ mt: 1.25, pt: 1, borderTop: "1px dashed #e2e8f0" }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={includeTransportHostel}
                        onChange={(e) => setIncludeTransportHostel(e.target.checked)}
                        sx={{ p: 0.5, "&.Mui-checked": { color: "#0d9488" } }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 11, color: "#475569", fontWeight: 600 }}>
                        Include student Transport / Hostel Fee when assigning
                      </Typography>
                    }
                  />
                </Box>
              ) : null}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Student Assigned Fee Groups Preview Dialog (when clicking student blue link!) */}
      <Dialog
        open={Boolean(inspectStudent)}
        onClose={() => setInspectStudent(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #4f46e5, #db2777)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.85}>
            <PersonOutline sx={{ fontSize: 18 }} />
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.2 }}>
                {inspectStudent?.displayName}
              </Typography>
              <Typography sx={{ fontSize: 10, color: "rgba(255,255,255,0.85)" }}>
                Class {inspectStudent?.className} {inspectStudent?.section ? `· Section ${inspectStudent.section}` : ""} · {session}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setInspectStudent(null)} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
            <Chip
              size="small"
              label={`Transport: ₹${fmtNum(inspectStudent?.transportFee)}`}
              sx={{ fontSize: 10.5, fontWeight: 700, bgcolor: "#f0fdfa", color: "#0f766e" }}
            />
            <Chip
              size="small"
              label={`Hostel: ₹${fmtNum(inspectStudent?.hostelFee)}`}
              sx={{ fontSize: 10.5, fontWeight: 700, bgcolor: "#f5f3ff", color: "#7c3aed" }}
            />
          </Stack>
          <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#334155", mb: 0.85 }}>
            ASSIGNED FEE GROUPS ({inspectStudent?.assignedGroups?.length || 0})
          </Typography>
          {inspectStudent?.assignedGroups?.length ? (
            <Stack spacing={0.65} sx={{ maxHeight: 240, overflowY: "auto" }}>
              {inspectStudent.assignedGroups.map((g, idx) => {
                const c = PALETTE[idx % PALETTE.length];
                return (
                  <Box
                    key={`${g.name}-${idx}`}
                    sx={{
                      px: 1.25,
                      py: 0.7,
                      borderRadius: "5px",
                      bgcolor: tint(c, 7),
                      border: `1px solid ${tint(c, 22)}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#1e293b" }}>{g.name}</Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: c }}>₹{fmtNum(g.amount)}</Typography>
                  </Box>
                );
              })}
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 11.5, color: "#94a3b8", py: 2, textAlign: "center" }}>
              No fee groups assigned to this student for {session} yet.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setInspectStudent(null)} sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Server Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4200}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {error || success}
        </Alert>
      </Snackbar>

      {/* Local UI Notices */}
      <Snackbar
        open={localNotice.open}
        autoHideDuration={3200}
        onClose={() => setLocalNotice((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={localNotice.severity}
          onClose={() => setLocalNotice((p) => ({ ...p, open: false }))}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {localNotice.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
