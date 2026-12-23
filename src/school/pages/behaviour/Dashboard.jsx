import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Avatar, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, LinearProgress, MenuItem, Pagination, Snackbar, Tab, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Tabs, TextField, Typography,
} from "@mui/material";
import {
  clearBehaviourNotice,
  fetchBehaviourDashboard,
  fetchBehaviourDashboardStudents,
} from "../../../state/behaviourSlice";

const PERIODS = [
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "term", label: "This Term" },
];
const STATUSES = ["Needs Attention", "Escalated", "Top Performers"];
const TABS = [
  ["School Overview", "#7c3aed"], ["Escalations", "#d97706"], ["Student Profiles", "#2563eb"],
  ["Category Analysis", "#db2777"], ["Trends & Patterns", "#0891b2"],
];
const C = { purple: "#7c3aed", green: "#16a34a", red: "#dc2626", amber: "#d97706", blue: "#2563eb", pink: "#db2777", teal: "#0891b2" };
const EMPTY_FILTERS = { classId: "", section: "", rollNo: "", admissionNo: "", search: "", behaviourStatus: "" };
const COLUMNS = [
  ["S.No"], ["Photo"], ["Name", "name"], ["Class", "class"], ["Section"], ["Roll No"],
  ["Admission No."], ["Entries", "entries"], ["Positive"], ["Negative"],
  ["Net Score", "netScore"], ["Escalation", "escalation"],
];

const signed = (n) => (n > 0 ? `+${n}` : n);
const grid = (min) => ({ display: "grid", gap: 1.5, gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))` });
const panel = { bgcolor: "#fff", border: "1px solid #e5e7eb", borderRadius: "4px" };
const btn = { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, boxShadow: "none" };

const Card = ({ title, color, note, children }) => (
  <Box sx={{ ...panel, borderTop: `3px solid ${color}`, minWidth: 0 }}>
    <Box sx={{ display: "flex", justifyContent: "space-between", px: 1.5, py: 0.8, bgcolor: `${color}0f` }}>
      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color }}>{title}</Typography>
      <Typography sx={{ fontSize: 11, color: "#6b7280" }}>{note}</Typography>
    </Box>
    <Box sx={{ p: 1.5 }}>{children}</Box>
  </Box>
);

const Empty = ({ text = "No data for this period" }) => (
  <Typography sx={{ py: 3, textAlign: "center", fontSize: 11.5, color: "#9ca3af" }}>{text}</Typography>
);

const Tag = ({ color, label }) => (
  <Chip size="small" label={label}
    sx={{ borderRadius: "3px", height: 21, fontSize: 11, fontWeight: 600, color, bgcolor: `${color}17` }} />
);

const Row = ({ title, sub, right }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, py: 0.7,
    borderBottom: "1px solid #f3f4f6" }}>
    <Box>
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1f2937" }}>{title}</Typography>
      {sub && <Typography sx={{ fontSize: 10.5, color: "#6b7280" }}>{sub}</Typography>}
    </Box>
    {right}
  </Box>
);

const List = ({ items, render }) => (items.length ? items.map(render) : <Empty />);

const LineChart = ({ data, lines }) => {
  const max = Math.max(1, ...data.flatMap((d) => lines.map(([k]) => d[k] || 0)));
  const x = (i) => 24 + (data.length > 1 ? (i * 512) / (data.length - 1) : 0);
  const y = (v) => 78 - ((v || 0) / max) * 60;
  return (
    <Box sx={{ maxWidth: 560, mx: "auto" }}>
      <svg viewBox="0 0 560 100" style={{ width: "100%", height: "auto" }}>
        {lines.map(([key, color]) => (
          <g key={key}>
            <polyline fill="none" stroke={color} strokeWidth="2"
              points={data.map((d, i) => `${x(i)},${y(d[key])}`).join(" ")} />
            {data.map((d, i) => (
              <g key={d.label}>
                <circle cx={x(i)} cy={y(d[key])} r="3" fill={color}>
                  <title>{`${d.label}: ${d[key] || 0}`}</title>
                </circle>
                {lines.length === 1 && (
                  <text x={x(i)} y={y(d[key]) - 6} textAnchor="middle" fontSize="9.5" fill="#4b5563">{d[key] || 0}</text>
                )}
              </g>
            ))}
          </g>
        ))}
        {data.map((d, i) => (
          <text key={d.label} x={x(i)} y={96} textAnchor="middle" fontSize="10" fill="#6b7280">{d.label}</text>
        ))}
      </svg>
    </Box>
  );
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const { dashboard, dashboardLoading, dashboardStudents, studentsLoading, error } =
    useSelector((state) => state.behaviour);

  const [period, setPeriod] = useState("week");
  const [tab, setTab] = useState(0);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const periodLabel = PERIODS.find((p) => p.key === period).label;
  const caption = periodLabel.toLowerCase();
  const color = TABS[tab][1];

  useEffect(() => {
    dispatch(fetchBehaviourDashboard(period));
  }, [dispatch, period]);

  const loadStudents = (overrides = {}) =>
    dispatch(fetchBehaviourDashboardStudents({
      period, ...filters, sortBy, sortDir, page, limit: 20, ...overrides,
    }));

  useEffect(() => {
    if (tab === 2) loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, period, sortBy, sortDir, page]);

  const search = () => {
    setPage(1);
    loadStudents({ page: 1 });
  };
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
    loadStudents({ ...EMPTY_FILTERS, page: 1 });
  };
  const sort = (key) => {
    if (sortBy === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const overview = dashboard?.overview || {
    totalEntries: 0, positiveFlags: 0, positivePct: 0, negativeFlags: 0, negativePct: 0,
    escalationsActive: 0, studentsLogged: 0, totalEnrolled: 0,
    categoryBreakdown: [], topPerformingStudents: [], needsAttention: [], classHeatmap: [],
  };
  const esc = dashboard?.escalations || { resolvedCount: 0, activeCount: 0, levels: [] };
  const cats = dashboard?.categoryAnalysis || {
    positiveTags: [], negativeTags: [], teacherLoggingPatterns: [], tagFrequency: [],
  };
  const trends = dashboard?.trends || {
    volumeSeries: [], teacherLoggingActivity: [], peakLoggingDays: [], escalationTrendTerm: [],
  };

  const zeros = (names, extra) => names.split(" ").map((label) => ({ label, ...extra }));
  const volume = trends.volumeSeries.length ? trends.volumeSeries
    : zeros("Mon Tue Wed Thu Fri", { positive: 0, negative: 0 });
  const termData = trends.escalationTrendTerm.length ? trends.escalationTrendTerm
    : zeros("Apr May Jun Jul Aug Sep Oct Nov Dec", { count: 0 });
  const days = trends.peakLoggingDays.length ? trends.peakLoggingDays
    : "Mon Tue Wed Thu Fri Sat Sun".split(" ").map((day) => ({ day, count: 0 }));
  const maxDay = Math.max(1, ...days.map((d) => d.count || 0));
  const maxTeacher = Math.max(1, ...trends.teacherLoggingActivity.map((t) => t.total));

  const kpis = [
    ["Total entries", overview.totalEntries, C.purple],
    ["Positive flags", overview.positiveFlags, C.green, `${overview.positivePct}% of entries`],
    ["Negative flags", overview.negativeFlags, C.red, `${overview.negativePct}% of entries`],
    ["Active escalations", overview.escalationsActive, C.amber, "View details", 1],
    ["Students logged", overview.studentsLogged, C.blue, `of ${overview.totalEnrolled} enrolled`, 2],
  ];

  const filterField = (key, label, options) => (
    <TextField key={key} size="small" select={Boolean(options)} value={filters[key]}
      placeholder={label}
      SelectProps={{ displayEmpty: true }}
      inputProps={{ "aria-label": label }}
      onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
      onKeyDown={options ? undefined : (e) => e.key === "Enter" && search()}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 } }}>
      {options && [["", label], ...options].map(([value, text]) => (
        <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{text}</MenuItem>
      ))}
    </TextField>
  );

  const studentList = (items, tagColor, tagText) => (
    <List items={items} render={(s) => (
      <Row key={s._id} title={s.name} sub={`${s.className} ${s.section}, ${s.admissionNo}`}
        right={<Tag color={tagColor} label={tagText(s)} />} />
    )} />
  );

  return (
    <Box sx={{ p: { xs: 1.25, md: 2 }, bgcolor: "#f6f5fb", minHeight: "100%",
      "@media print": { "& .no-print": { display: "none" } } }}>
      <Box sx={{ p: 2, mb: 1.5, borderRadius: "4px", color: "#fff", display: "flex", flexWrap: "wrap",
        justifyContent: "space-between", alignItems: "center", gap: 1.5,
        background: "linear-gradient(100deg, #6d28d9, #2563eb 60%, #0891b2)",
        printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: 16, fontWeight: 700 }}>Behaviour Dashboard</Typography>
          <Typography sx={{ fontSize: 11.5 }}>School-wide behaviour, escalations and trends for leadership</Typography>
        </Box>
        <Box className="no-print" sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
          {PERIODS.map((p) => (
            <Button key={p.key} size="small" aria-pressed={period === p.key}
              onClick={() => { setPeriod(p.key); setPage(1); }}
              sx={{ ...btn, color: period === p.key ? "#4c1d95" : "#fff",
                bgcolor: period === p.key ? "#fde047" : "rgba(255,255,255,0.16)",
                "&:hover": { bgcolor: period === p.key ? "#facc15" : "rgba(255,255,255,0.28)" } }}>
              {p.label}
            </Button>
          ))}
          <Button size="small" onClick={() => window.print()}
            sx={{ ...btn, bgcolor: "#fff", color: C.purple, "&:hover": { bgcolor: "#f5f3ff" } }}>
            Export PDF
          </Button>
        </Box>
      </Box>

      <Box className="no-print" sx={{ ...panel, mb: 1.5 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto"
          TabIndicatorProps={{ style: { backgroundColor: color, height: 3 } }} sx={{ minHeight: 38 }}>
          {TABS.map(([label, c]) => (
            <Tab key={label} label={label} sx={{ minHeight: 38, textTransform: "none", fontSize: 12,
              fontWeight: 600, color: c, "&.Mui-selected": { color: c, bgcolor: `${c}14` } }} />
          ))}
        </Tabs>
      </Box>

      {dashboardLoading && tab !== 2 ? (
        <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress size={28} sx={{ color }} /></Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {tab === 0 && (
            <>
              <Box sx={grid(160)}>
                {kpis.map(([label, value, c, sub, goTo]) => (
                  <Box key={label} component={goTo ? "button" : "div"}
                    onClick={goTo ? () => setTab(goTo) : undefined}
                    sx={{ ...panel, p: 1.5, textAlign: "left", font: "inherit", borderLeft: `4px solid ${c}`,
                      bgcolor: `${c}0d`, cursor: goTo ? "pointer" : "default",
                      "&:hover": goTo ? { bgcolor: `${c}1f` } : {} }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#4b5563" }}>{label}</Typography>
                    <Typography sx={{ fontSize: 22, fontWeight: 700, color: c }}>{value}</Typography>
                    <Typography sx={{ fontSize: 10.5, color: "#6b7280", minHeight: 16 }}>{sub}</Typography>
                  </Box>
                ))}
              </Box>
              <Box sx={grid(380)}>
                <Card title="Category Breakdown" color={C.purple} note="net score">
                  <List items={overview.categoryBreakdown} render={(c) => (
                    <Row key={c.name} title={`${c.name} (${c.count})`}
                      right={<Tag color={c.netScore >= 0 ? C.green : C.red} label={signed(c.netScore)} />} />
                  )} />
                </Card>
                <Card title="Top Performing Students" color={C.green} note="net score">
                  {studentList(overview.topPerformingStudents, C.green, (s) => signed(s.netScore))}
                </Card>
                <Card title="Needs Attention" color={C.red} note="most negative flags">
                  {studentList(overview.needsAttention, C.red, (s) => `${s.negative} flags`)}
                </Card>
                <Card title="Class Heatmap" color={C.blue} note="net score by section">
                  <Box sx={grid(90)}>
                    <List items={overview.classHeatmap} render={(cell) => {
                      const c = cell.netScore >= 0 ? C.green : C.red;
                      return (
                        <Box key={cell.label} sx={{ px: 1, py: 0.7, borderRadius: "3px", bgcolor: `${c}14`, border: `1px solid ${c}40` }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 600 }}>{cell.label}</Typography>
                          <Typography sx={{ fontSize: 13, fontWeight: 700, color: c }}>{signed(cell.netScore)}</Typography>
                        </Box>
                      );
                    }} />
                  </Box>
                </Card>
              </Box>
            </>
          )}

          {tab === 1 && (
            <>
              <Card title="Resolved" color={C.green} note={caption}>
                <Typography sx={{ fontSize: 24, fontWeight: 700, color: C.green }}>{esc.resolvedCount}</Typography>
              </Card>
              <Card title="Escalation levels" color={C.amber}>
                {esc.levels.length === 0 ? <Empty text="No escalation levels configured" /> : (
                  <Box sx={grid(240)}>
                    {esc.levels.map((l) => (
                      <Box key={l._id} sx={{ p: 1.5, borderRadius: "3px", bgcolor: "#fffbeb", border: "1px solid #fde68a" }}>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{l.level}</Typography>
                        <Typography sx={{ fontSize: 11, color: "#6b7280", mb: 1 }}>{l.description}</Typography>
                        <Box sx={{ display: "flex", gap: 0.75 }}>
                          <Tag color={C.amber} label={`Active: ${l.activeCount}`} />
                          <Tag color={C.green} label={`Resolved: ${l.resolvedCount}`} />
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Card>
            </>
          )}

          {tab === 2 && (
            <Card title="Student list" color={C.blue} note={`Behaviour ${caption}`}>
              <Box className="no-print" sx={{ ...grid(150), mb: 1 }}>
                {filterField("classId", "Class", (dashboard?.filters?.classes || []).map((c) => [c._id, c.class_text]))}
                {filterField("section", "Section", (dashboard?.filters?.sections || []).map((s) => [s.name, s.name]))}
                {filterField("rollNo", "Roll No.")}
                {filterField("admissionNo", "Admission No.")}
                {filterField("search", "Search")}
                {filterField("behaviourStatus", "Behaviour Status", STATUSES.map((s) => [s, s]))}
              </Box>
              <Box className="no-print" sx={{ display: "flex", gap: 1, mb: 1.5 }}>
                <Button variant="contained" onClick={search} sx={{ ...btn, px: 3, bgcolor: C.blue }}>Search</Button>
                <Button variant="outlined" onClick={reset} sx={{ ...btn, px: 3, color: C.pink, borderColor: C.pink }}>Reset</Button>
              </Box>

              <TableContainer sx={{ maxHeight: 520, border: "1px solid #e5e7eb", borderRadius: "3px",
                "& .MuiTableCell-root": { fontSize: 11.5, whiteSpace: "nowrap" },
                "@media print": { maxHeight: "none" } }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {COLUMNS.map(([label, key]) => (
                        <TableCell key={label} sx={{ fontWeight: 700, color: "#fff", bgcolor: C.blue }}>
                          {key ? (
                            <TableSortLabel active={sortBy === key} direction={sortBy === key ? sortDir : "asc"}
                              onClick={() => sort(key)}
                              sx={{ "&, &:hover, &.Mui-active, & .MuiTableSortLabel-icon": { color: "#fff !important" } }}>
                              {label}
                            </TableSortLabel>
                          ) : label}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studentsLoading || !dashboardStudents.students.length ? (
                      <TableRow>
                        <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5 }}>
                          {studentsLoading ? <CircularProgress size={24} /> : "No students found"}
                        </TableCell>
                      </TableRow>
                    ) : dashboardStudents.students.map((s, i) => (
                      <TableRow key={s._id} hover onClick={() => setSelected(s)}
                        sx={{ cursor: "pointer", "&:nth-of-type(even)": { bgcolor: "#eff6ff" } }}>
                        <TableCell>{(dashboardStudents.page - 1) * dashboardStudents.limit + i + 1}</TableCell>
                        <TableCell>
                          <Avatar src={s.photo || undefined} alt={s.name} variant="rounded"
                            sx={{ width: 28, height: 28, borderRadius: "3px", fontSize: 12, bgcolor: "#c4b5fd" }} />
                        </TableCell>
                        <TableCell>
                          <Button onClick={() => setSelected(s)} sx={{ ...btn, p: 0, minWidth: 0, color: C.purple }}>{s.name}</Button>
                        </TableCell>
                        <TableCell>{s.className}</TableCell>
                        <TableCell>{s.section}</TableCell>
                        <TableCell>{s.rollNumber}</TableCell>
                        <TableCell>{s.admissionNo}</TableCell>
                        <TableCell>{s.entries}</TableCell>
                        <TableCell><Tag color={C.green} label={s.positive} /></TableCell>
                        <TableCell><Tag color={C.red} label={s.negative} /></TableCell>
                        <TableCell><Tag color={s.netScore < 0 ? C.red : C.green} label={signed(s.netScore)} /></TableCell>
                        <TableCell>{s.escalation}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
                <Typography sx={{ fontSize: 11.5, color: "#6b7280" }}>Total {dashboardStudents.total} students</Typography>
                <Pagination className="no-print" size="small" shape="rounded" color="primary"
                  count={dashboardStudents.totalPages} page={dashboardStudents.page}
                  onChange={(_, v) => setPage(v)} />
              </Box>
            </Card>
          )}

          {tab === 3 && (
            <>
              <Box sx={grid(380)}>
                {[["Most Logged Positive Tags", C.green, cats.positiveTags],
                  ["Most Logged Negative Tags", C.red, cats.negativeTags]].map(([title, c, items]) => (
                  <Card key={title} title={title} color={c}>
                    <List items={items} render={(t) => <Row key={t.tag} title={t.tag} right={<Tag color={c} label={t.count} />} />} />
                  </Card>
                ))}
              </Box>
              <Card title="Teacher Logging Patterns" color={C.pink} note="% of their entries per category">
                <List items={cats.teacherLoggingPatterns} render={(t) => (
                  <Row key={t.name} title={`${t.name} (${t.total} entries)`} right={
                    <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 0.5 }}>
                      {t.breakdown.map((b) => <Tag key={b.category} color={C.pink} label={`${b.category}: ${b.percentage}%`} />)}
                    </Box>
                  } />
                )} />
              </Card>
              <Card title="Tag Frequency" color={C.purple} note={caption}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  <List items={cats.tagFrequency} render={(t) => <Tag key={t.tag} color={C.purple} label={`${t.tag} (${t.count})`} />} />
                </Box>
              </Card>
            </>
          )}

          {tab === 4 && (
            <>
              <Card title="Volume: positive (green) and negative (red)" color={C.teal} note={caption}>
                <LineChart data={volume} lines={[["positive", C.green], ["negative", C.red]]} />
              </Card>
              <Box sx={grid(380)}>
                <Card title="Teacher Logging Activity" color={C.purple} note={caption}>
                  <List items={trends.teacherLoggingActivity} render={(t) => (
                    <Box key={t.name} sx={{ mb: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, mb: 0.3 }}>
                        <span>{t.name}</span><span>{t.total} entries</span>
                      </Box>
                      <LinearProgress variant="determinate" value={(t.total / maxTeacher) * 100}
                        sx={{ height: 6, borderRadius: "2px", bgcolor: "#ede9fe", "& .MuiLinearProgress-bar": { bgcolor: C.purple } }} />
                    </Box>
                  )} />
                </Card>
                <Card title="Peak Logging Days" color={C.pink}>
                  <Box sx={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", pt: 1 }}>
                    {days.map((d, i) => (
                      <Box key={d.day} sx={{ textAlign: "center", fontSize: 11, color: "#6b7280" }}>
                        <div>{d.count || 0}</div>
                        <Box sx={{ width: 22, mx: "auto", borderRadius: "2px", bgcolor: Object.values(C)[i % 7],
                          height: Math.max(2, Math.round(((d.count || 0) / maxDay) * 60)) }} />
                        <div>{d.day}</div>
                      </Box>
                    ))}
                  </Box>
                </Card>
              </Box>
              <Card title="Escalation Trend This Term" color={C.amber}>
                <LineChart data={termData} lines={[["count", C.amber]]} />
              </Card>
            </>
          )}
        </Box>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: "4px", borderTop: `4px solid ${C.purple}` } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: C.purple }}>{selected?.name}</DialogTitle>
        <DialogContent dividers>
          {selected && [
            ["Class", `${selected.className} (${selected.section})`],
            ["Admission No", selected.admissionNo],
            ["Roll No", selected.rollNumber],
            [`Entries (${periodLabel})`, selected.entries],
            ["Positive", selected.positive],
            ["Negative", selected.negative],
            ["Net Score", signed(selected.netScore)],
            ["Escalation", selected.escalation],
          ].map(([k, v]) => <Row key={k} title={k} right={<Typography sx={{ fontSize: 12 }}>{v}</Typography>} />)}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)} sx={btn}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error)} autoHideDuration={4000}
        onClose={() => dispatch(clearBehaviourNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}>
        <Alert severity="error" variant="filled" onClose={() => dispatch(clearBehaviourNotice())}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}