import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  Grid,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  AssignmentOutlined as ReportIcon,
  CalendarTodayOutlined as CalendarIcon,
  InboxOutlined as InboxIcon,
  RestartAlt as ResetIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  fetchCourseOptions,
  fetchOnlineClass,
} from "../../../state/onlineClassSlice";

const BRAND = "#4f46e5";
const BRAND_DARK = "#4338ca";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "lesson-report";

const TINTS = [
  { bg: "#eef2ff", fg: "#4338ca", bd: "#c7d2fe" },
  { bg: "#ecfdf5", fg: "#047857", bd: "#a7f3d0" },
  { bg: "#fffbeb", fg: "#b45309", bd: "#fde68a" },
  { bg: "#fff1f2", fg: "#be123c", bd: "#fecdd3" },
  { bg: "#f5f3ff", fg: "#6d28d9", bd: "#ddd6fe" },
  { bg: "#f0f9ff", fg: "#0369a1", bd: "#bae6fd" },
];

const tintFor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#ffffff",
    transition: "box-shadow .15s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(239, 90, 41, 0.12)" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BRAND },
  },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: RADIUS,
      mt: 0.5,
      boxShadow: "0 6px 20px rgba(15, 23, 42, 0.12)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const placeholder = (text) => (
  <Typography sx={{ color: "#94a3b8", fontSize: "12.5px" }}>{text}</Typography>
);

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

function Tag({ text, tint }) {
  if (!text) return <span>-</span>;
  const t = tint || tintFor(text);
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 0.9,
        py: 0.15,
        fontSize: "11.5px",
        fontWeight: 500,
        lineHeight: 1.6,
        borderRadius: RADIUS,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Box>
  );
}

function Initial({ name }) {
  const t = tintFor(name);
  return (
    <Box
      sx={{
        width: 22,
        height: 22,
        display: "grid",
        placeItems: "center",
        borderRadius: RADIUS,
        fontSize: "11px",
        fontWeight: 700,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        flexShrink: 0,
      }}
    >
      {String(name || "?").trim().charAt(0).toUpperCase()}
    </Box>
  );
}

function StatTile({ label, value, color, bg }) {
  return (
    <Box
      sx={{
        flex: "1 1 120px",
        minWidth: 110,
        px: 1.5,
        py: 1,
        borderRadius: RADIUS,
        backgroundColor: bg,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <Typography sx={{ fontSize: "11px", color: MUTED }}>{label}</Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.25 }}>{value}</Typography>
    </Box>
  );
}

function PageHeader({ icon, title, subtitle, color }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
      <Box
        sx={{
          width: 34,
          height: 34,
          display: "grid",
          placeItems: "center",
          color: "#ffffff",
          borderRadius: RADIUS,
          background: `linear-gradient(135deg, ${color}, ${color}cc)`,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: "15px", fontWeight: 700, color: INK, lineHeight: 1.25 }}>{title}</Typography>
        <Typography sx={{ fontSize: "11.5px", color: MUTED }}>{subtitle}</Typography>
      </Box>
    </Stack>
  );
}

export default function LessonReport() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], sections: [], coordinators: [] },
    loading = false,
    error = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = recordsByResource[RESOURCE] || [];
  const coordinators = options.coordinators || [];
  const classes = options.classes || [];
  const sections = options.sections || [];

  const emptyFilters = {
    startDate: "",
    endDate: "",
    coordinatorId: "",
    classId: "",
    sectionId: "",
  };
  const [filters, setFilters] = useState(emptyFilters);

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const stats = useMemo(() => {
    const uniq = (key) =>
      new Set(records.map((r) => (r.data || {})[key]).filter(Boolean)).size;
    return {
      total: records.length,
      coordinators: uniq("coordinatorName"),
      classes: uniq("className"),
      courses: uniq("courseName"),
    };
  }, [records]);

  const handleSearch = (e) => {
    if (e?.preventDefault) e.preventDefault();
    const params = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.coordinatorId) params.coordinatorId = filters.coordinatorId;
    if (filters.classId) params.classId = filters.classId;
    if (filters.sectionId) params.sectionId = filters.sectionId;
    dispatch(fetchOnlineClass({ resource: RESOURCE, params }));
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    dispatch(fetchOnlineClass(RESOURCE));
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const dateInputSx = (hasValue) => ({
    border: "none",
    outline: "none",
    fontSize: "12px",
    color: hasValue ? INK : "#94a3b8",
    width: "100%",
    background: "transparent",
    fontFamily: "inherit",
  });

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        {/* Colour stripe */}
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <PageHeader
            icon={<ReportIcon sx={{ fontSize: 19 }} />}
            title="Lesson report"
            subtitle="See which lessons were taught, by whom, and when"
            color="#4f46e5"
          />

          {/* Summary */}
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.25} sx={{ mb: 2 }}>
            <StatTile label="Lessons" value={stats.total} color="#4f46e5" bg="#eef2ff" />
            <StatTile label="Coordinators" value={stats.coordinators} color="#0d9488" bg="#f0fdfa" />
            <StatTile label="Classes" value={stats.classes} color="#d97706" bg="#fffbeb" />
            <StatTile label="Courses" value={stats.courses} color="#e11d48" bg="#fff1f2" />
          </Stack>

          {/* Filters */}
          <Box
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: RADIUS,
              backgroundColor: "#f8fafc",
              border: "1px solid #eef2f7",
            }}
          >
            <Grid container spacing={1.25} alignItems="center" component="form" onSubmit={handleSearch}>
              <Grid item xs={12} md={3.4}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.75}
                  sx={{
                    border: "1px solid #cbd5e1",
                    borderRadius: RADIUS,
                    px: 1.25,
                    height: 36,
                    backgroundColor: "#ffffff",
                    transition: "box-shadow .15s ease",
                    "&:hover": { borderColor: "#94a3b8" },
                    "&:focus-within": { borderColor: BRAND, boxShadow: "0 0 0 3px rgba(239, 90, 41, 0.12)" },
                  }}
                >
                  <Box
                    component="input"
                    type="date"
                    aria-label="Start date"
                    value={filters.startDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
                    sx={dateInputSx(filters.startDate)}
                  />
                  <Typography sx={{ color: "#94a3b8", fontSize: "12px" }}>to</Typography>
                  <Box
                    component="input"
                    type="date"
                    aria-label="End date"
                    value={filters.endDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
                    sx={dateInputSx(filters.endDate)}
                  />
                  <CalendarIcon sx={{ fontSize: 15, color: "#4f46e5", flexShrink: 0 }} />
                </Stack>
              </Grid>

              <Grid item xs={12} sm={6} md={2.4}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.coordinatorId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, coordinatorId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Coordinator");
                      return coordinators.find((c) => c._id === val)?.label || val;
                    }}
                  >
                    <MenuItem value="">All coordinators</MenuItem>
                    {coordinators.map((coord) => (
                      <MenuItem key={coord._id} value={coord._id}>
                        {coord.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.classId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Class");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    <MenuItem value="">All classes</MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.sectionId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, sectionId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Section");
                      return sections.find((s) => s._id === val)?.name || val;
                    }}
                  >
                    <MenuItem value="">All sections</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec._id} value={sec._id}>
                        {sec.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2.4}>
                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{
                      height: 36,
                      backgroundImage: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
                      "&:hover": { backgroundImage: "linear-gradient(135deg, #4338ca 0%, #0284c7 100%)", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(79,70,229,0.28)" },
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "12.5px",
                      borderRadius: RADIUS,
                      boxShadow: "none",
                      transition: "background-color .15s ease",
                    }}
                  >
                    Search
                  </Button>
                  <Button
                    onClick={handleReset}
                    disabled={loading || !hasFilters}
                    variant="outlined"
                    aria-label="Reset filters"
                    sx={{
                      height: 36,
                      minWidth: 40,
                      px: 0,
                      borderRadius: RADIUS,
                      borderColor: "#cbd5e1",
                      color: MUTED,
                      "&:hover": { borderColor: "#4f46e5", color: "#4f46e5", backgroundColor: "#eef2ff" },
                    }}
                  >
                    <ResetIcon sx={{ fontSize: 18 }} />
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: RADIUS,
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "#eef2ff",
                    "& th": {
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#3730a3",
                      py: 1.25,
                      borderBottom: "1px solid #c7d2fe",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 56 }}>S.no</TableCell>
                  <TableCell>Course coordinator</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Course name</TableCell>
                  <TableCell>Lesson name</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: BRAND }} />
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 40, color: "#c7d2fe" }} />
                        <Typography sx={{ color: INK, fontSize: "13px", fontWeight: 600 }}>
                          No lessons found
                        </Typography>
                        <Typography sx={{ color: MUTED, fontSize: "12px" }}>
                          Try a different date range or clear the filters.
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record, index) => {
                    const data = record.data || {};
                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color .12s ease",
                          "&:hover": { backgroundColor: "#fafbff" },
                          "& td": {
                            fontSize: "12.5px",
                            color: INK,
                            py: 1.1,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell sx={{ color: MUTED }}>{index + 1}</TableCell>
                        <TableCell>
                          {data.coordinatorName ? (
                            <Stack direction="row" alignItems="center" spacing={0.9}>
                              <Initial name={data.coordinatorName} />
                              <span>{data.coordinatorName}</span>
                            </Stack>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell sx={{ color: "#475569", whiteSpace: "nowrap" }}>
                          {formatDate(data.date || record.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Tag text={data.className} tint={TINTS[0]} />
                        </TableCell>
                        <TableCell>
                          <Tag text={data.subjectName} tint={TINTS[1]} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.courseName || "-"}</TableCell>
                        <TableCell sx={{ color: "#334155" }}>{data.lessonName || "-"}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}