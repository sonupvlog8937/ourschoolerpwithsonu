import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearBehaviourNotice, fetchClassRoster } from "../../../state/behaviourSlice";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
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
  Typography,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import SearchIcon from "@mui/icons-material/Search";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";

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

const scoreStyle = (n) =>
  Number(n) > 0 ? { fg: C.green, bg: C.greenBg } : Number(n) < 0 ? { fg: C.rose, bg: C.roseBg } : { fg: C.sub, bg: "#eef1f6" };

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

function Banner({ icon, title, subtitle, action }) {
  return (
    <Box>
      <Box sx={{ height: 3, background: RAINBOW }} />
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          background: BANNER_BG,
          color: "#ffffff",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {icon}
            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{title}</Typography>
          </Box>
          {subtitle && (
            <Typography sx={{ fontSize: "12px", opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>
          )}
        </Box>
        {action}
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

const getDefaultDates = () => {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  return { from, to };
};

const RosterStatTile = ({ color, bg, icon, value, label }) => (
  <Paper
    elevation={0}
    sx={{
      p: 1.5,
      borderRadius: R,
      bgcolor: bg,
      border: `1px solid ${color}26`,
      borderLeft: `3px solid ${color}`,
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      transition: EASE,
      "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(30,41,59,0.08)" },
    }}
  >
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: R_SM,
        bgcolor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: 18, fontWeight: 700, color, lineHeight: 1.15 }}>{value}</Typography>
      <Typography sx={{ fontSize: "11.5px", color: C.sub, mt: 0.25 }}>{label}</Typography>
    </Box>
  </Paper>
);

export default function ClassRoster() {
  const dispatch = useDispatch();
  const { classRoster, classRosterLoading, error } = useSelector((state) => state.behaviour);

  const defaults = getDefaultDates();
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [fromDate, setFromDate] = useState(defaults.from);
  const [toDate, setToDate] = useState(defaults.to);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    dispatch(fetchClassRoster({}));
  }, [dispatch]);

  const classes = classRoster?.options?.classes || [];
  const sections = classRoster?.options?.sections || [];
  const rows = classRoster?.rows || [];
  const summary = classRoster?.summary;

  const canSearch = Boolean(classId && section);

  const handleSearch = () => {
    if (!canSearch) return;
    setHasSearched(true);
    dispatch(fetchClassRoster({ classId, section, fromDate, toDate }));
  };

  return (
    <Box sx={pageSx}>
      <Paper elevation={0} sx={paperSx}>
        <Banner
          icon={<PeopleOutlineIcon sx={{ fontSize: 20 }} />}
          title="Class Roster"
          subtitle="View behaviour scores for an entire class"
        />

        <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          {/* Filter Bar */}
          <Grid container spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={4} md={2.2}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={classId}
                  MenuProps={menuProps}
                  onChange={(e) => setClassId(e.target.value)}
                  sx={{ color: classId ? C.ink : C.muted }}
                >
                  <MenuItem value="">Class</MenuItem>
                  {classes.map((c) => (
                    <MenuItem key={c._id} value={c._id}>
                      {c.class_text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4} md={2.2}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={section}
                  MenuProps={menuProps}
                  onChange={(e) => setSection(e.target.value)}
                  sx={{ color: section ? C.ink : C.muted }}
                >
                  <MenuItem value="">Section</MenuItem>
                  {sections.map((s) => (
                    <MenuItem key={s._id} value={s.name}>
                      {s.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={8} md={5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TextField
                  type="date"
                  size="small"
                  fullWidth
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  sx={fieldSx}
                  inputProps={{ "aria-label": "From date" }}
                />
                <Typography sx={{ color: C.muted, fontSize: "12px", fontWeight: 600 }}>to</Typography>
                <TextField
                  type="date"
                  size="small"
                  fullWidth
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  sx={fieldSx}
                  inputProps={{ "aria-label": "To date" }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={4} md={2.6}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<SearchIcon sx={{ fontSize: "17px !important" }} />}
                disabled={!canSearch || classRosterLoading}
                onClick={handleSearch}
                sx={primaryBtn}
              >
                Search
              </Button>
            </Grid>
          </Grid>

          {/* Summary KPI Cards (shown after search) */}
          {hasSearched && summary && (
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={3}>
                <RosterStatTile
                  color={C.blue}
                  bg={C.blueBg}
                  icon={<PeopleOutlineIcon sx={{ color: C.blue, fontSize: 19 }} />}
                  value={summary.studentsCount}
                  label="Students"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <RosterStatTile
                  color={C.violet}
                  bg={C.violetBg}
                  icon={<DescriptionOutlinedIcon sx={{ color: C.violet, fontSize: 19 }} />}
                  value={summary.totalEntries}
                  label="Total Entries"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <RosterStatTile
                  color={C.green}
                  bg={C.greenBg}
                  icon={<ThumbUpOutlinedIcon sx={{ color: C.green, fontSize: 19 }} />}
                  value={summary.bestScore}
                  label="Best Score"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <RosterStatTile
                  color={C.teal}
                  bg={C.tealBg}
                  icon={<SpeedOutlinedIcon sx={{ color: C.teal, fontSize: 19 }} />}
                  value={summary.avgNet}
                  label="Avg Net"
                />
              </Grid>
            </Grid>
          )}

          {/* Roster Table */}
          <TableContainer sx={tableWrapSx}>
            <Table size="small" sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow sx={headRowSx}>
                  <TableCell sx={{ width: 70 }}>#</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell align="center" sx={{ width: 110 }}>
                    Positive
                  </TableCell>
                  <TableCell align="center" sx={{ width: 110 }}>
                    Negative
                  </TableCell>
                  <TableCell align="center" sx={{ width: 100 }}>
                    Net
                  </TableCell>
                  <TableCell align="center" sx={{ width: 100 }}>
                    Entries
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {classRosterLoading ? (
                  <LoadingRow cols={6} />
                ) : !hasSearched ? (
                  <EmptyRow
                    cols={6}
                    icon={<PeopleOutlineIcon sx={{ fontSize: 26 }} />}
                    text="Select a class and section to view the roster"
                    hint="Pick both filters above, then press Search"
                  />
                ) : rows.length === 0 ? (
                  <EmptyRow cols={6} text="No students found for this class and section" />
                ) : (
                  rows.map((row) => {
                    const net = scoreStyle(row.net);
                    return (
                      <TableRow key={row._id} sx={rowSx(net.bg, net.fg)}>
                        <TableCell sx={{ color: C.sub }}>{row.serial}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{String(row.name || "").toUpperCase()}</TableCell>
                        <TableCell
                          align="center"
                          sx={{ color: row.positive > 0 ? C.green : C.muted, fontWeight: 600 }}
                        >
                          {row.positive}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ color: row.negative > 0 ? C.rose : C.muted, fontWeight: 600 }}
                        >
                          {row.negative}
                        </TableCell>
                        <TableCell align="center">
                          <Tag label={row.net} fg={net.fg} bg={net.bg} />
                        </TableCell>
                        <TableCell align="center" sx={{ color: C.sub }}>
                          {row.entries}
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

      <Notice error={error} onClose={() => dispatch(clearBehaviourNotice())} />
    </Box>
  );
}