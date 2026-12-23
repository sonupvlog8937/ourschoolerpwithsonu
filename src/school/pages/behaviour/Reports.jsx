import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import LockOpenOutlinedIcon from "@mui/icons-material/LockOpenOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import {
  clearBehaviourNotice,
  fetchConductReport,
  fetchScoreReport,
} from "../../../state/behaviourSlice";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const C = {
  orange: "#ef5a29",
  amber: "#f59e0b",
  blue: "#2563eb",
  teal: "#0d9488",
  violet: "#7c3aed",
  green: "#16a34a",
  red: "#dc2626",
  ink: "#1f2937",
  muted: "#6b7280",
  line: "#e8ebf1",
};
const R = "4px"; // single small radius used everywhere

const initialScoreFilters = {
  classId: "",
  section: "",
  board: "",
  category: "",
  fromDate: "",
  toDate: "",
  minPositive: "",
  maxNegative: "",
  polarity: "Any",
};

const initialConductFilters = {
  classId: "",
  section: "",
  status: "",
  category: "",
  user: "",
  fromDate: "",
  toDate: "",
};

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "-");

const fieldSx = (accent = C.orange) => ({
  "& .MuiInputBase-root": {
    fontSize: 12.5,
    borderRadius: R,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease",
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: accent },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: accent,
    borderWidth: 1,
  },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${accent}22` },
});

const headCellSx = (accent) => ({
  fontWeight: 600,
  fontSize: 12,
  py: 1,
  whiteSpace: "nowrap",
  color: accent,
  bgcolor: `${accent}12`,
  borderBottom: `2px solid ${accent}55`,
});

const bodyCellSx = { fontSize: 12.5, py: 0.9, color: C.ink };

const rowSx = (accent) => ({
  transition: "background-color .15s ease",
  "&:nth-of-type(even)": { bgcolor: "#fafbfd" },
  "&:hover": { bgcolor: `${accent}0d` },
});

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "-").replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/* Small reusable pieces (kept inside this file)                       */
/* ------------------------------------------------------------------ */
function StatTile({ icon, label, value, color }) {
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
        transition: "transform .2s ease, box-shadow .2s ease",
        "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${color}22` },
      }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          display: "grid",
          placeItems: "center",
          borderRadius: R,
          bgcolor: color,
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: 11.5, color: C.muted, lineHeight: 1.2 }}>{label}</Typography>
        <Typography sx={{ fontSize: 17, fontWeight: 700, color, lineHeight: 1.25 }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function SoftChip({ label, bg, color }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 22,
        borderRadius: R,
        fontSize: 11.5,
        fontWeight: 600,
        bgcolor: bg,
        color,
      }}
    />
  );
}

function FilterSelect({ label, value, onChange, options, accent }) {
  return (
    <TextField
      select
      fullWidth
      size="small"
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      InputLabelProps={{ shrink: true }}
      SelectProps={{
        displayEmpty: true,
        MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } },
      }}
      sx={fieldSx(accent)}
    >
      <MenuItem value="" sx={{ fontSize: 12.5, color: "#9ca3af" }}>
        All
      </MenuItem>
      {options.map((o) => (
        <MenuItem key={o.value} value={o.value} sx={{ fontSize: 12.5 }}>
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

function FilterField({ label, accent, type, inputProps, ...props }) {
  const dateProps =
    type === "date"
      ? {
          onClick: (e) => {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              // ignore unsupported browser
            }
          },
          style: { cursor: "pointer" },
        }
      : {};
  return (
    <TextField
      fullWidth
      size="small"
      type={type}
      label={label}
      InputLabelProps={{ shrink: true }}
      inputProps={{ ...dateProps, ...inputProps }}
      sx={fieldSx(accent)}
      {...props}
    />
  );
}

function FilterPanel({ accent, activeCount, onReset, children }) {
  return (
    <Box
      sx={{
        mb: 2,
        p: 1.75,
        bgcolor: `${accent}08`,
        border: `1px solid ${accent}30`,
        borderTop: `3px solid ${accent}`,
        borderRadius: R,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.5 }}>
        <TuneIcon sx={{ fontSize: 16, color: accent }} />
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: accent }}>Filters</Typography>
        {activeCount > 0 && (
          <SoftChip label={`${activeCount} active`} bg={`${accent}1f`} color={accent} />
        )}
        <Box sx={{ flex: 1 }} />
        <Button
          size="small"
          startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
          onClick={onReset}
          disabled={activeCount === 0}
          sx={{ textTransform: "none", fontSize: 12, color: C.muted, borderRadius: R }}
        >
          Reset
        </Button>
      </Box>
      {children}
    </Box>
  );
}

function EmptyState({ generated, accent }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
      <InboxOutlinedIcon sx={{ fontSize: 38, color: `${accent}66` }} />
      <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.ink }}>
        {generated ? "No data found" : "Report abhi generate nahi hui"}
      </Typography>
      <Typography sx={{ fontSize: 12, color: "#9ca3af" }}>
        {generated
          ? "Filters change karke dobara Generate dabaiye"
          : "Upar se filters chuniye aur Generate dabaiye"}
      </Typography>
    </Box>
  );
}

const polarityStyles = {
  Any: C.muted,
  "Positive Only": C.green,
  "Negative Only": C.red,
  "Has Entries": C.blue,
};

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */
export default function Reports() {
  const dispatch = useDispatch();
  const { scoreReport, conductReport, reportsLoading, error } = useSelector(
    (state) => state.behaviour
  );

  const [activeTab, setActiveTab] = useState(0);
  const [scoreFilters, setScoreFilters] = useState(initialScoreFilters);
  const [conductFilters, setConductFilters] = useState(initialConductFilters);
  const [scoreGenerated, setScoreGenerated] = useState(false);
  const [conductGenerated, setConductGenerated] = useState(false);

  // Load dropdown options on mount
  useEffect(() => {
    dispatch(fetchScoreReport({}));
    dispatch(fetchConductReport({}));
  }, [dispatch]);

  const handleGenerateScore = () => {
    setScoreGenerated(true);
    dispatch(fetchScoreReport(scoreFilters));
  };

  const handleGenerateConduct = () => {
    setConductGenerated(true);
    dispatch(fetchConductReport(conductFilters));
  };

  const resetScore = () => {
    setScoreFilters(initialScoreFilters);
    setScoreGenerated(false);
  };

  const resetConduct = () => {
    setConductFilters(initialConductFilters);
    setConductGenerated(false);
  };

  const scoreRows = scoreGenerated ? scoreReport?.rows || [] : [];
  const scoreOptions = scoreReport?.options || {
    classes: [],
    sections: [],
    categories: [],
    boards: [],
  };

  const conductRows = conductGenerated ? conductReport?.rows || [] : [];
  const conductOptions = conductReport?.options || {
    classes: [],
    sections: [],
    categories: [],
    statuses: [],
    users: [],
  };

  const scoreActive = Object.entries(scoreFilters).filter(
    ([k, v]) => v !== "" && !(k === "polarity" && v === "Any")
  ).length;
  const conductActive = Object.values(conductFilters).filter((v) => v !== "").length;

  // Summary numbers
  const totalPositive = scoreRows.reduce((a, r) => a + (Number(r.positive) || 0), 0);
  const totalNegative = scoreRows.reduce((a, r) => a + (Number(r.negative) || 0), 0);
  const totalOverall = scoreRows.reduce((a, r) => a + (Number(r.overall) || 0), 0);
  const closedCount = conductRows.filter((r) => r.status === "Closed").length;
  const openCount = conductRows.length - closedCount;

  const handleExportScoreCsv = () => {
    if (!scoreRows.length) return;
    downloadCsv(
      "behaviour-score-report.csv",
      ["Roll", "Student", "Class", "Section", "Positive", "Negative", "Overall", "Entries"],
      scoreRows.map((r) => [
        r.roll || "-",
        r.student || "-",
        r.className || "-",
        r.section || "-",
        r.positive ?? 0,
        r.negative ?? 0,
        r.overall ?? 0,
        r.entries ?? 0,
      ])
    );
  };

  const handleExportConductCsv = () => {
    if (!conductRows.length) return;
    downloadCsv(
      "behaviour-conduct-report.csv",
      [
        "Ticket #",
        "Student",
        "Class",
        "Section",
        "Category",
        "Message",
        "Status",
        "Raised By",
        "Escalated To",
        "Created",
        "Closed By",
        "Closed On",
      ],
      conductRows.map((r) => [
        r.ticketNo,
        r.student,
        r.className,
        r.section,
        r.category,
        r.message,
        r.status,
        r.raisedBy,
        r.escalatedTo || "-",
        fmtDate(r.created),
        r.closedBy || "-",
        fmtDate(r.closedOn),
      ])
    );
  };

  const accent = activeTab === 0 ? C.orange : C.violet;

  const generateBtnSx = (color) => ({
    bgcolor: color,
    "&:hover": { bgcolor: color, filter: "brightness(0.92)" },
    textTransform: "none",
    fontSize: 12.5,
    fontWeight: 600,
    boxShadow: "none",
    borderRadius: R,
    px: 2,
    height: 34,
  });

  const exportBtnSx = (color) => ({
    textTransform: "none",
    fontSize: 12.5,
    fontWeight: 600,
    color,
    borderColor: `${color}77`,
    borderRadius: R,
    height: 34,
    "&:hover": { borderColor: color, bgcolor: `${color}0d` },
  });

  return (
    <Box sx={{ p: { xs: 1.25, sm: 2 }, bgcolor: "#f1f4f9", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          overflow: "hidden",
          border: `1px solid ${C.line}`,
          bgcolor: "#ffffff",
          boxShadow: "0 1px 6px rgba(15, 23, 42, 0.05)",
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            background: `linear-gradient(90deg, ${C.orange} 0%, ${C.amber} 100%)`,
            color: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <BarChartIcon sx={{ fontSize: 20 }} />
            <Typography sx={{ fontSize: 17, fontWeight: 700 }}>Behaviour Reports</Typography>
          </Box>
          <Typography sx={{ fontSize: 12, opacity: 0.95, mt: 0.25 }}>
            Score reports aur conduct (escalation ticket) reports — CSV / PDF export ke saath
          </Typography>
        </Box>

        <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {/* Tabs */}
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            sx={{
              borderBottom: `1px solid ${C.line}`,
              mb: 2,
              minHeight: 38,
              "& .MuiTabs-indicator": { backgroundColor: accent, height: 3 },
              "& .MuiTab-root": {
                textTransform: "none",
                fontSize: 13,
                fontWeight: 500,
                color: C.muted,
                minHeight: 38,
                px: 2,
                gap: 0.5,
                transition: "color .2s ease, background-color .2s ease",
                "&:hover": { bgcolor: "#f7f8fb" },
              },
              "& .MuiTab-root.Mui-selected": { fontWeight: 700 },
            }}
          >
            <Tab
              icon={<BarChartIcon sx={{ fontSize: 17 }} />}
              iconPosition="start"
              label="Score Report"
              sx={{ "&.Mui-selected": { color: C.orange } }}
            />
            <Tab
              icon={<GavelOutlinedIcon sx={{ fontSize: 17 }} />}
              iconPosition="start"
              label="Conduct Report"
              sx={{ "&.Mui-selected": { color: C.violet } }}
            />
          </Tabs>

          {/* ============ TAB 0: Score Report ============ */}
          {activeTab === 0 && (
            <Box>
              <FilterPanel accent={C.orange} activeCount={scoreActive} onReset={resetScore}>
                <Grid container spacing={1.25} sx={{ mb: 1.25 }}>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Class"
                      accent={C.blue}
                      value={scoreFilters.classId}
                      onChange={(v) => setScoreFilters((p) => ({ ...p, classId: v }))}
                      options={scoreOptions.classes.map((c) => ({
                        value: c._id,
                        label: c.class_text,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Section"
                      accent={C.violet}
                      value={scoreFilters.section}
                      onChange={(v) => setScoreFilters((p) => ({ ...p, section: v }))}
                      options={scoreOptions.sections.map((s) => ({
                        value: s.name,
                        label: s.name,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Board"
                      accent={C.teal}
                      value={scoreFilters.board}
                      onChange={(v) => setScoreFilters((p) => ({ ...p, board: v }))}
                      options={(scoreOptions.boards || []).map((b) => ({ value: b, label: b }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Category"
                      accent={C.amber}
                      value={scoreFilters.category}
                      onChange={(v) => setScoreFilters((p) => ({ ...p, category: v }))}
                      options={scoreOptions.categories.map((cat) => ({
                        value: cat.name,
                        label: cat.name,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterField
                      type="date"
                      label="From date"
                      accent={C.blue}
                      value={scoreFilters.fromDate}
                      onChange={(e) =>
                        setScoreFilters((p) => ({ ...p, fromDate: e.target.value }))
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterField
                      type="date"
                      label="To date"
                      accent={C.blue}
                      value={scoreFilters.toDate}
                      onChange={(e) =>
                        setScoreFilters((p) => ({ ...p, toDate: e.target.value }))
                      }
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={1.25} alignItems="flex-end">
                  <Grid item xs={6} sm={3} md={2}>
                    <FilterField
                      type="number"
                      label="Min positive"
                      accent={C.green}
                      placeholder="0"
                      value={scoreFilters.minPositive}
                      onChange={(e) =>
                        setScoreFilters((p) => ({ ...p, minPositive: e.target.value }))
                      }
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <FilterField
                      type="number"
                      label="Max negative"
                      accent={C.red}
                      placeholder="0"
                      value={scoreFilters.maxNegative}
                      onChange={(e) =>
                        setScoreFilters((p) => ({ ...p, maxNegative: e.target.value }))
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md="auto">
                    <ToggleButtonGroup
                      exclusive
                      size="small"
                      value={scoreFilters.polarity}
                      onChange={(_, v) => v && setScoreFilters((p) => ({ ...p, polarity: v }))}
                      sx={{ bgcolor: "#fff", height: 34 }}
                    >
                      {Object.entries(polarityStyles).map(([val, color]) => (
                        <ToggleButton
                          key={val}
                          value={val}
                          sx={{
                            textTransform: "none",
                            fontSize: 12,
                            px: 1.25,
                            borderRadius: R,
                            color: C.muted,
                            transition: "all .2s ease",
                            "&.Mui-selected": {
                              bgcolor: `${color}1a`,
                              color,
                              fontWeight: 700,
                              borderColor: `${color}66`,
                            },
                            "&.Mui-selected:hover": { bgcolor: `${color}26` },
                          }}
                        >
                          {val}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  </Grid>
                  <Grid item xs />
                  <Grid item xs={12} md="auto">
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="contained"
                        startIcon={<SearchIcon sx={{ fontSize: 17 }} />}
                        onClick={handleGenerateScore}
                        sx={generateBtnSx(C.orange)}
                      >
                        Generate
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />}
                        disabled={!scoreRows.length}
                        onClick={handleExportScoreCsv}
                        sx={exportBtnSx(C.teal)}
                      >
                        Export CSV
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </FilterPanel>

              {/* Summary tiles */}
              {scoreRows.length > 0 && !reportsLoading && (
                <Grid container spacing={1.25} sx={{ mb: 2 }}>
                  <Grid item xs={6} md={3}>
                    <StatTile
                      color={C.blue}
                      label="Students"
                      value={scoreRows.length}
                      icon={<PeopleAltOutlinedIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatTile
                      color={C.green}
                      label="Total positive"
                      value={totalPositive}
                      icon={<ThumbUpAltOutlinedIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatTile
                      color={C.red}
                      label="Total negative"
                      value={totalNegative}
                      icon={<ThumbDownAltOutlinedIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatTile
                      color={C.violet}
                      label="Net overall"
                      value={totalOverall}
                      icon={<ShowChartIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                </Grid>
              )}

              <TableContainer
                sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 520 }}
              >
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {["Roll", "Student", "Class", "Section", "Positive", "Negative", "Overall", "Entries", "Report"].map(
                        (h) => (
                          <TableCell key={h} sx={headCellSx(C.orange)}>
                            {h}
                          </TableCell>
                        )
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportsLoading ? (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                          <CircularProgress size={24} sx={{ color: C.orange }} />
                        </TableCell>
                      </TableRow>
                    ) : scoreRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                          <EmptyState generated={scoreGenerated} accent={C.orange} />
                        </TableCell>
                      </TableRow>
                    ) : (
                      scoreRows.map((row) => (
                        <TableRow key={row._id} hover sx={rowSx(C.orange)}>
                          <TableCell sx={bodyCellSx}>{row.roll || "-"}</TableCell>
                          <TableCell sx={{ ...bodyCellSx, fontWeight: 600 }}>
                            {row.student}
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.className || "-"} bg="#dbeafe" color="#1e40af" />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.section || "-"} bg="#ede9fe" color="#5b21b6" />
                          </TableCell>
                          <TableCell sx={{ ...bodyCellSx, color: C.green, fontWeight: 700 }}>
                            +{row.positive ?? 0}
                          </TableCell>
                          <TableCell sx={{ ...bodyCellSx, color: C.red, fontWeight: 700 }}>
                            {row.negative ?? 0}
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip
                              label={row.overall}
                              bg={row.overall < 0 ? "#fee2e2" : row.overall > 0 ? "#dcfce7" : "#f3f4f6"}
                              color={row.overall < 0 ? "#991b1b" : row.overall > 0 ? "#166534" : "#374151"}
                            />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.entries ?? 0} bg="#ccfbf1" color="#115e59" />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <Tooltip title="Print / Export PDF">
                              <IconButton
                                size="small"
                                onClick={() => window.print()}
                                sx={{
                                  color: C.orange,
                                  borderRadius: R,
                                  transition: "background-color .15s ease",
                                  "&:hover": { bgcolor: `${C.orange}18` },
                                }}
                              >
                                <PictureAsPdfOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* ============ TAB 1: Conduct Report ============ */}
          {activeTab === 1 && (
            <Box>
              <FilterPanel accent={C.violet} activeCount={conductActive} onReset={resetConduct}>
                <Grid container spacing={1.25} sx={{ mb: 1.25 }}>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Class"
                      accent={C.blue}
                      value={conductFilters.classId}
                      onChange={(v) => setConductFilters((p) => ({ ...p, classId: v }))}
                      options={conductOptions.classes.map((c) => ({
                        value: c._id,
                        label: c.class_text,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Section"
                      accent={C.violet}
                      value={conductFilters.section}
                      onChange={(v) => setConductFilters((p) => ({ ...p, section: v }))}
                      options={conductOptions.sections.map((s) => ({
                        value: s.name,
                        label: s.name,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Status"
                      accent={C.amber}
                      value={conductFilters.status}
                      onChange={(v) => setConductFilters((p) => ({ ...p, status: v }))}
                      options={(conductOptions.statuses || []).map((st) => ({
                        value: st,
                        label: st,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="Category"
                      accent={C.teal}
                      value={conductFilters.category}
                      onChange={(v) => setConductFilters((p) => ({ ...p, category: v }))}
                      options={conductOptions.categories.map((cat) => ({
                        value: cat.name,
                        label: cat.name,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterSelect
                      label="User"
                      accent={C.orange}
                      value={conductFilters.user}
                      onChange={(v) => setConductFilters((p) => ({ ...p, user: v }))}
                      options={conductOptions.users.map((u) => ({ value: u, label: u }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterField
                      type="date"
                      label="From date"
                      accent={C.blue}
                      value={conductFilters.fromDate}
                      onChange={(e) =>
                        setConductFilters((p) => ({ ...p, fromDate: e.target.value }))
                      }
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={1.25} alignItems="flex-end">
                  <Grid item xs={12} sm={6} md={2}>
                    <FilterField
                      type="date"
                      label="To date"
                      accent={C.blue}
                      value={conductFilters.toDate}
                      onChange={(e) =>
                        setConductFilters((p) => ({ ...p, toDate: e.target.value }))
                      }
                    />
                  </Grid>
                  <Grid item xs />
                  <Grid item xs={12} md="auto">
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="contained"
                        startIcon={<SearchIcon sx={{ fontSize: 17 }} />}
                        onClick={handleGenerateConduct}
                        sx={generateBtnSx(C.violet)}
                      >
                        Generate
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />}
                        disabled={!conductRows.length}
                        onClick={handleExportConductCsv}
                        sx={exportBtnSx(C.teal)}
                      >
                        Export CSV
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </FilterPanel>

              {/* Summary tiles */}
              {conductRows.length > 0 && !reportsLoading && (
                <Grid container spacing={1.25} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={4}>
                    <StatTile
                      color={C.violet}
                      label="Total tickets"
                      value={conductRows.length}
                      icon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <StatTile
                      color={C.amber}
                      label="Open"
                      value={openCount}
                      icon={<LockOpenOutlinedIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <StatTile
                      color={C.green}
                      label="Closed"
                      value={closedCount}
                      icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />}
                    />
                  </Grid>
                </Grid>
              )}

              <TableContainer
                sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 520 }}
              >
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {[
                        "Ticket #",
                        "Student",
                        "Class",
                        "Section",
                        "Category",
                        "Message",
                        "Status",
                        "Raised By",
                        "Escalated To",
                        "Created",
                        "Closed By",
                        "Closed On",
                      ].map((h) => (
                        <TableCell key={h} sx={headCellSx(C.violet)}>
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportsLoading ? (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                          <CircularProgress size={24} sx={{ color: C.violet }} />
                        </TableCell>
                      </TableRow>
                    ) : conductRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                          <EmptyState generated={conductGenerated} accent={C.violet} />
                        </TableCell>
                      </TableRow>
                    ) : (
                      conductRows.map((row) => (
                        <TableRow key={row._id} hover sx={rowSx(C.violet)}>
                          <TableCell sx={{ ...bodyCellSx, fontWeight: 700, color: C.violet }}>
                            {row.ticketNo}
                          </TableCell>
                          <TableCell sx={{ ...bodyCellSx, fontWeight: 600 }}>
                            {row.student}
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.className || "-"} bg="#dbeafe" color="#1e40af" />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.section || "-"} bg="#ede9fe" color="#5b21b6" />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip label={row.category || "-"} bg="#ccfbf1" color="#115e59" />
                          </TableCell>
                          <TableCell sx={{ ...bodyCellSx, maxWidth: 220 }}>{row.message}</TableCell>
                          <TableCell sx={bodyCellSx}>
                            <SoftChip
                              label={row.status}
                              bg={row.status === "Closed" ? "#dcfce7" : "#fef3c7"}
                              color={row.status === "Closed" ? "#166534" : "#92400e"}
                            />
                          </TableCell>
                          <TableCell sx={bodyCellSx}>{row.raisedBy}</TableCell>
                          <TableCell sx={bodyCellSx}>{row.escalatedTo || "-"}</TableCell>
                          <TableCell sx={bodyCellSx}>{fmtDate(row.created)}</TableCell>
                          <TableCell sx={bodyCellSx}>{row.closedBy || "-"}</TableCell>
                          <TableCell sx={bodyCellSx}>{fmtDate(row.closedOn)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      </Paper>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearBehaviourNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearBehaviourNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}