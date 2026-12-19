import React, { useEffect, useMemo, useState } from "react";
import { askConfirm, ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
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
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  clearStudentProfileNotice,
  createStudentProfile,
  deleteStudentProfile,
  fetchStudentProfile,
  updateStudentProfile,
} from "../../../state/studentProfileSlice";

const TABS = [
  { key: "game", label: "Games" },
  { key: "fitness", label: "Fitness Parameters" },
  { key: "technique", label: "Techniques" },
  { key: "activity", label: "Special Activities" },
  { key: "attitude", label: "General Attitude" },
  { key: "term", label: "Terms" },
  { key: "report-desc", label: "Report Descriptions" },
];

function SportsSetupInner() {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success } = useSelector(
    (state) => state.studentProfile || {}
  );
  const records = Array.isArray(byResource?.["sports-setup"]) ? byResource["sports-setup"] : [];

  const [activeTab, setActiveTab] = useState("game");
  const [fitnessScope, setFitnessScope] = useState("Global");
  const [techGame, setTechGame] = useState("");
  const [actGame, setActGame] = useState("");

  // Modal state
  const [modal, setModal] = useState({ open: false, category: "", editing: null, name: "", unit: "" });

  // Report Descriptions state
  const [reportDesc, setReportDesc] = useState({
    fitness: "",
    technical: "",
    attitude: "",
    special: "",
  });
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "sports-setup" }));
  }, [dispatch]);

  const reportDescRecord = useMemo(
    () => records.find((r) => r.data?.category === "report-desc"),
    [records]
  );

  useEffect(() => {
    if (reportDescRecord?.data) {
      setReportDesc({
        fitness: reportDescRecord.data.fitness || "",
        technical: reportDescRecord.data.technical || "",
        attitude: reportDescRecord.data.attitude || "",
        special: reportDescRecord.data.special || "",
      });
    }
  }, [reportDescRecord]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setModal({ open: false, category: "", editing: null, name: "", unit: "" });
      dispatch(clearStudentProfileNotice());
      dispatch(fetchStudentProfile({ resource: "sports-setup" }));
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearStudentProfileNotice());
    }
  }, [error, dispatch]);

  const games = useMemo(
    () => records.filter((r) => r.data?.category === "game"),
    [records]
  );

  const tabRows = useMemo(() => {
    if (activeTab === "fitness") {
      return records.filter(
        (r) => r.data?.category === "fitness" && (r.data?.game || "Global") === fitnessScope
      );
    }
    if (activeTab === "technique") {
      return techGame
        ? records.filter((r) => r.data?.category === "technique" && r.data?.game === techGame)
        : [];
    }
    if (activeTab === "activity") {
      return actGame
        ? records.filter((r) => r.data?.category === "activity" && r.data?.game === actGame)
        : [];
    }
    return records.filter((r) => r.data?.category === activeTab);
  }, [records, activeTab, fitnessScope, techGame, actGame]);

  const openAddModal = (category) => {
    setModal({ open: true, category, editing: null, name: "", unit: "" });
  };

  const openEditModal = (row, category) => {
    setModal({
      open: true,
      category,
      editing: row,
      name: row.data?.name || "",
      unit: row.data?.unit || "",
    });
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) {
      setToast({ open: true, severity: "warning", text: "Name is required" });
      return;
    }
    const gameRef =
      modal.category === "fitness"
        ? fitnessScope
        : modal.category === "technique"
        ? techGame
        : modal.category === "activity"
        ? actGame
        : "";

    const payload = {
      status: "Active",
      data: {
        category: modal.category,
        name: modal.name.trim(),
        ...(modal.category === "fitness" ? { unit: modal.unit.trim() } : {}),
        ...(gameRef ? { game: gameRef } : {}),
      },
    };
    if (modal.editing) {
      dispatch(updateStudentProfile({ resource: "sports-setup", id: modal.editing._id, data: payload }));
    } else {
      dispatch(createStudentProfile({ resource: "sports-setup", data: payload }));
    }
  };

  const handleSaveReportDesc = () => {
    const payload = {
      status: "Active",
      data: {
        category: "report-desc",
        ...reportDesc,
      },
    };
    if (reportDescRecord) {
      dispatch(updateStudentProfile({ resource: "sports-setup", id: reportDescRecord._id, data: payload }));
    } else {
      dispatch(createStudentProfile({ resource: "sports-setup", data: payload }));
    }
  };

  const modalTitle = () => {
    const prefix = modal.editing ? "Edit" : "Add";
    if (modal.category === "game") return `${prefix} Game`;
    if (modal.category === "fitness") return `${prefix} Parameter`;
    if (modal.category === "technique") return `${prefix} Technique`;
    if (modal.category === "activity") return `${prefix} Special Activity`;
    if (modal.category === "attitude") return `${prefix} Attitude Parameter`;
    if (modal.category === "term") return `${prefix} Term`;
    return `${prefix} Item`;
  };

  const addButtonLabel = () => {
    if (activeTab === "game") return "Add Game";
    if (activeTab === "fitness") return "Add Parameter";
    if (activeTab === "technique") return "Add Technique";
    if (activeTab === "activity") return "Add Activity";
    if (activeTab === "attitude") return "Add Attitude Parameter";
    if (activeTab === "term") return "Add Term";
    return "Add";
  };

  const showTable =
    activeTab !== "report-desc" &&
    (activeTab !== "technique" || Boolean(techGame)) &&
    (activeTab !== "activity" || Boolean(actGame));

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.sportsSetup), minHeight: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: "4px",
          border: "1px solid #e2e8f0", borderTop: "3px solid #0d9488",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            mb: 1.5,
            color: "#1c2541",
            fontSize: { xs: "1.00rem", md: "1.15rem" },
          }}
        >
          Sports Profile — Setup
        </Typography>

        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 2.5, borderBottom: "1px solid #e2e8f0" }}
        >
          {TABS.map((t) => (
            <Tab key={t.key} value={t.key} label={t.label} sx={{ textTransform: "none", fontWeight: 700 }} />
          ))}
        </Tabs>

        {/* Scope selectors for Fitness / Techniques / Special Activities */}
        {activeTab === "fitness" && (
          <Box sx={{ mb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 230, mb: 1 }}>
              <Select value={fitnessScope} onChange={(e) => setFitnessScope(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="Global">Global (all games)</MenuItem>
                {games.map((g) => (
                  <MenuItem key={g._id} value={g.data?.name}>{g.data?.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" sx={{ display: "block", color: "#64748b" }}>
              Global parameters apply to any game that has no fitness set of its own.
            </Typography>
          </Box>
        )}

        {activeTab === "technique" && (
          <Box sx={{ mb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 230, mb: 1 }}>
              <Select displayEmpty value={techGame} onChange={(e) => setTechGame(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">Select game</MenuItem>
                {games.map((g) => (
                  <MenuItem key={g._id} value={g.data?.name}>{g.data?.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {!techGame && (
              <Typography variant="body2" sx={{ color: "#64748b", mt: 1 }}>
                Select a game to manage its Technique.
              </Typography>
            )}
          </Box>
        )}

        {activeTab === "activity" && (
          <Box sx={{ mb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 230, mb: 1 }}>
              <Select displayEmpty value={actGame} onChange={(e) => setActGame(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">Select game</MenuItem>
                {games.map((g) => (
                  <MenuItem key={g._id} value={g.data?.name}>{g.data?.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {!actGame && (
              <Typography variant="body2" sx={{ color: "#64748b", mt: 1 }}>
                Select a game to manage its Activity.
              </Typography>
            )}
          </Box>
        )}

        {showTable && (
          <>
            <Box sx={{ mb: 2 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => openAddModal(activeTab)}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
                }}
              >
                {addButtonLabel()}
              </Button>
            </Box>

            <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 480 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                      "& th": {
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        py: 1.35,
                        borderBottom: "none",
                      },
                    }}
                  >
                    <TableCell>Name</TableCell>
                    {activeTab === "fitness" && <TableCell>Unit</TableCell>}
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tabRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={activeTab === "fitness" ? 3 : 2} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                        <InboxIcon sx={{ fontSize: 40, color: "#cbd5e1", mb: 1 }} />
                        <Typography variant="body2" fontWeight={600} color="#94a3b8">
                          {loading?.["sports-setup"] ? "Loading..." : "No Data"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    tabRows.map((row, idx) => (
                      <TableRow key={row._id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{row.data?.name || "-"}</TableCell>
                        {activeTab === "fitness" && <TableCell>{row.data?.unit || "-"}</TableCell>}
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => openEditModal(row, activeTab)}
                              sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px", borderColor: "#cbd5e1", color: "#334155" }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() => askConfirm(() => dispatch(deleteStudentProfile({ resource: "sports-setup", id: row._id })))}
                              sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px", bgcolor: "#ef4444", "&:hover": { bgcolor: "#dc2626" } }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {/* Report Descriptions Tab */}
        {activeTab === "report-desc" && (
          <Box sx={{ maxWidth: 780 }}>
            <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2.5 }}>
              Printed under each section heading on the sports report card (screen and PDF). Each line here prints as its own line. Leave a box empty to use the default.
            </Typography>

            <Stack spacing={2.25} sx={{ mb: 3 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Fitness Testing Results</Typography>
                <TextField
                  multiline
                  rows={2}
                  fullWidth
                  placeholder={"Fitness Category: Excellent / Good / Average / Needs Improvement\nA–D Grading: A – Excellent   B – Good   C – Satisfactory   D – Needs Improvement"}
                  value={reportDesc.fitness}
                  onChange={(e) => setReportDesc({ ...reportDesc, fitness: e.target.value })}
                />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Technical Ability</Typography>
                <TextField
                  multiline
                  rows={2}
                  fullWidth
                  placeholder="Grading System: 1–10 (1/2 – Poor, 3 – Requires Attention, 4 – Below Average, 5/6 – Average, 7 – Good, 8/9 – Very Good, 10 – Excellent)"
                  value={reportDesc.technical}
                  onChange={(e) => setReportDesc({ ...reportDesc, technical: e.target.value })}
                />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>General Attitude</Typography>
                <TextField
                  multiline
                  rows={2}
                  fullWidth
                  placeholder="A–D Grading: A – Excellent   B – Good   C – Satisfactory   D – Needs Improvement"
                  value={reportDesc.attitude}
                  onChange={(e) => setReportDesc({ ...reportDesc, attitude: e.target.value })}
                />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Special Activity</Typography>
                <TextField
                  multiline
                  rows={2}
                  fullWidth
                  placeholder="A–D Grading: A – Excellent   B – Good   C – Satisfactory   D – Needs Improvement"
                  value={reportDesc.special}
                  onChange={(e) => setReportDesc({ ...reportDesc, special: e.target.value })}
                />
              </Box>
            </Stack>

            <Button
              variant="contained"
              disabled={saving}
              onClick={handleSaveReportDesc}
              sx={{
                px: 3,
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f97316, #ea580c)",
              }}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </Box>
        )}
      </Paper>

      {/* Add / Edit Item Modal */}
      <Dialog open={modal.open} onClose={() => setModal({ open: false, category: "", editing: null, name: "", unit: "" })} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSaveModal}>
          <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800 }}>
            <span>{modalTitle()}</span>
            <IconButton size="small" onClick={() => setModal({ open: false, category: "", editing: null, name: "", unit: "" })}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <TextField
              autoFocus
              size="small"
              fullWidth
              placeholder="Name"
              value={modal.name}
              onChange={(e) => setModal((p) => ({ ...p, name: e.target.value }))}
              sx={{ mb: modal.category === "fitness" ? 2 : 0 }}
            />
            {modal.category === "fitness" && (
              <TextField
                size="small"
                fullWidth
                placeholder="Unit (e.g. Cms, Kg)"
                value={modal.unit}
                onChange={(e) => setModal((p) => ({ ...p, unit: e.target.value }))}
              />
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setModal({ open: false, category: "", editing: null, name: "", unit: "" })} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ fontWeight: 700, background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
              OK
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function SportsSetup() {
  return (
    <ProfileThemeProvider>
      <SportsSetupInner />
    </ProfileThemeProvider>
  );
}
