import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import {
  People as PeopleIcon,
  School as SchoolIcon,
  Class as ClassIcon,
  AccountBalance as AccountIcon,
  EventAvailable as AttendanceIcon,
  CurrencyRupee as RupeeIcon,
  WarningAmber as WarningIcon,
  SupportAgent as ComplaintIcon,
  DirectionsBus as BusIcon,
  LocalLibrary as LibraryIcon,
  Inventory2 as InventoryIcon,
  Hotel as HostelIcon,
  CardMembership as IdIcon,
  Campaign as CampaignIcon,
  Assessment as ReportIcon,
  Refresh as RefreshIcon,
  ArrowForward as ArrowIcon,
  Cake as CakeIcon,
  Event as EventIcon,
  RateReview as RateIcon,
  MenuBook as HomeworkIcon,
  NotificationsActive as NoticeIcon,
  BeachAccess as LeaveIcon,
  ContactMail as EnquiryIcon,
  Male as MaleIcon,
  Search as SearchIcon,
  InboxOutlined as EmptyIcon,
} from "@mui/icons-material";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);
ChartJS.defaults.font.size = 10;
ChartJS.defaults.color = "#64748b";

/* ---------- design tokens ---------- */
const R = "3px"; // poore page ka radius (kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#1e293b";
const MUTED = "#64748b";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .4s ${EASE} ${Math.min(ms, 450)}ms backwards`, ...NO_MOTION });
const smooth = `all .2s ${EASE}`;

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const num = (n) => (Number(n) || 0).toLocaleString("en-IN");

const BAR_COLORS = ["#4f46e5", "#0ea5e9", "#0d9488", "#f59e0b", "#f4512c", "#db2777"];
const LEGEND = { position: "bottom", labels: { boxWidth: 8, boxHeight: 8, font: { size: 10 } } };

const QUICK_MODULES = [
  ["Students", "/school/students/current", PeopleIcon, "#4f46e5"],
  ["Staff", "/school/teachers", IdIcon, "#0d9488"],
  ["Classes", "/school/academics/classes", ClassIcon, "#2563eb"],
  ["Attendance", "/school/attendance", AttendanceIcon, "#16a34a"],
  ["Fee Collection", "/school/fee-collection", RupeeIcon, "#f59e0b"],
  ["Fee Types", "/school/fees/type", AccountIcon, "#d97706"],
  ["Exams", "/school/exam/system", RateIcon, "#dc2626"],
  ["Homework", "/school/communicate/homework", HomeworkIcon, "#7c3aed"],
  ["Notices", "/school/communicate/circular", NoticeIcon, "#0891b2"],
  ["Events", "/school/communicate/events", EventIcon, "#ea580c"],
  ["Complaints", "/school/activity/complaint-books", ComplaintIcon, "#e11d48"],
  ["Visitors", "/school/activity/visitors-books", ReportIcon, "#0ea5e9"],
  ["Library", "/school/library/book-list", LibraryIcon, "#b45309"],
  ["Inventory", "/school/inventory/add-item", InventoryIcon, "#475569"],
  ["Hostel", "/school/hostel/hostels", HostelIcon, "#9333ea"],
  ["Transport", "/school/transport/routes", BusIcon, "#0369a1"],
  ["Leave", "/school/leave/apply-staff", LeaveIcon, "#65a30d"],
  ["Enquiries", "/school/front-office/admission-enquiry", EnquiryIcon, "#db2777"],
  ["Reports", "/school/reports/downloads", ReportIcon, "#4f46e5"],
  ["Communicate", "/school/communicate/group-message", CampaignIcon, "#f97316"],
];

/* ---------- small components ---------- */
const KPI = ({ label, value, icon: Icon, color, sub, delay }) => (
  <Box
    sx={{
      height: "100%",
      bgcolor: "#fff",
      background: `linear-gradient(135deg, ${tint(color, 0.07)} 0%, #fff 70%)`,
      border: `1px solid ${LINE}`,
      borderLeft: `3px solid ${color}`,
      borderRadius: R,
      p: 1.2,
      transition: smooth,
      "&:hover": { transform: "translateY(-1px)", borderColor: tint(color, 0.5), boxShadow: `0 4px 12px ${tint(color, 0.16)}` },
      ...enter(delay),
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box sx={{ width: 30, height: 30, borderRadius: R, display: "grid", placeItems: "center", bgcolor: tint(color, 0.14), color, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ fontSize: 10.5, fontWeight: 600, color: MUTED }}>{label}</Typography>
        <Typography sx={{ fontSize: 16, fontWeight: 800, color: TEXT, lineHeight: 1.25 }}>{value}</Typography>
        {sub && <Typography noWrap sx={{ fontSize: 9.5, color }}>{sub}</Typography>}
      </Box>
    </Stack>
  </Box>
);

const SectionTitle = ({ children, color, delay }) => (
  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1, ...enter(delay) }}>
    <Box sx={{ width: 4, height: 14, bgcolor: color, borderRadius: "1px" }} />
    <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>{children}</Typography>
    <Box sx={{ flex: 1, height: "1px", bgcolor: LINE }} />
  </Stack>
);

const Panel = ({ title, children, delay = 0, color = "#4f46e5" }) => (
  <Box
    sx={{
      height: "100%",
      bgcolor: "#fff",
      border: `1px solid ${LINE}`,
      borderTop: `3px solid ${color}`,
      borderRadius: R,
      p: 1.6,
      ...enter(delay),
    }}
  >
    <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT, mb: 1.2 }}>{title}</Typography>
    {children}
  </Box>
);

const ChartBox = ({ height = 220, children }) => <Box sx={{ position: "relative", height }}>{children}</Box>;

const Empty = ({ text = "No data yet" }) => (
  <Stack alignItems="center" justifyContent="center" spacing={0.5} sx={{ height: 190, color: "#94a3b8" }}>
    <EmptyIcon sx={{ fontSize: 26 }} />
    <Typography sx={{ fontSize: 11.5 }}>{text}</Typography>
  </Stack>
);

/* ---------- page ---------- */
export default function AnalyticsDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading } = useSelector((state) => state.schoolDashboards.analytics || {});
  const [moduleSearch, setModuleSearch] = useState("");

  useEffect(() => {
    dispatch(fetchSchoolDashboard({ type: "analytics" }));
  }, [dispatch]);

  const refresh = () => dispatch(fetchSchoolDashboard({ type: "analytics" }));

  const feeTrend = useMemo(() => {
    const rows = data?.fees?.monthlyTrend || [];
    return {
      labels: rows.map((m) => m._id),
      datasets: [{
        label: "Fee Collection",
        data: rows.map((m) => m.total),
        backgroundColor: rows.map((_, i) => BAR_COLORS[i % BAR_COLORS.length]),
        borderRadius: 2,
        maxBarThickness: 38,
      }],
    };
  }, [data]);

  const attendanceTrend = useMemo(() => ({
    labels: (data?.attendance?.weekly || []).map((d) => d._id.slice(5)),
    datasets: [
      { label: "Present", data: (data?.attendance?.weekly || []).map((d) => d.present), borderColor: "#16a34a", backgroundColor: "rgba(22,163,74,.14)", fill: true, tension: 0.35, pointRadius: 3, borderWidth: 2 },
      { label: "Absent", data: (data?.attendance?.weekly || []).map((d) => d.absent), borderColor: "#e11d48", backgroundColor: "rgba(225,29,72,.10)", fill: true, tension: 0.35, pointRadius: 3, borderWidth: 2 },
    ],
  }), [data]);

  const genderData = useMemo(() => ({
    labels: ["Male", "Female", "Other"],
    datasets: [{
      data: [data?.academics?.maleStudents || 0, data?.academics?.femaleStudents || 0, Math.max((data?.academics?.totalStudents || 0) - (data?.academics?.maleStudents || 0) - (data?.academics?.femaleStudents || 0), 0)],
      backgroundColor: ["#3b82f6", "#ec4899", "#94a3b8"],
      borderWidth: 2,
      borderColor: "#fff",
    }],
  }), [data]);

  const examTypeData = useMemo(() => ({
    labels: (data?.examinations?.byType || []).map((e) => e._id || "Other"),
    datasets: [{
      data: (data?.examinations?.byType || []).map((e) => e.count),
      backgroundColor: ["#4f46e5", "#0ea5e9", "#f59e0b", "#10b981", "#e11d48", "#8b5cf6"],
      borderWidth: 2,
      borderColor: "#fff",
    }],
  }), [data]);

  const visibleModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    return q ? QUICK_MODULES.filter(([label]) => label.toLowerCase().includes(q)) : QUICK_MODULES;
  }, [moduleSearch]);

  if (loading && !data) {
    return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress size={28} /></Box>;
  }

  const a = data?.academics || {};
  const at = data?.attendance || {};
  const f = data?.fees || {};
  const ex = data?.examinations || {};
  const op = data?.operations || {};

  const kpiGrid = (items) => (
    <Grid container spacing={1} sx={{ mb: 2.2 }}>
      {items.map((p) => (
        <Grid item xs={6} sm={4} md={2.4} lg={2} key={p.label}>
          <KPI {...p} />
        </Grid>
      ))}
    </Grid>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.2 },
        fontSize: 12,
        background: "radial-gradient(800px 380px at 0% 0%, #4f46e51c 0%, transparent 60%), radial-gradient(700px 380px at 100% 0%, #f4512c18 0%, transparent 60%), #f4f6fb",
      }}
    >
      {/* header */}
      <Box sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderRadius: R, overflow: "hidden", mb: 1.8, ...enter(0) }}>
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#f4512c,#f59e0b,#0d9488,#4f46e5,#db2777)" }} />
        {loading && <LinearProgress sx={{ height: 2 }} />}
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ p: 1.4 }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: TEXT }}>Analytics dashboard</Typography>
            <Typography sx={{ fontSize: 11, color: MUTED }}>
              Students, attendance, fees, exams aur operations ek hi jagah
              {" · "}
              {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}
            onClick={refresh}
            disabled={loading}
            sx={{
              textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: R, px: 1.5,
              color: "#4f46e5", bgcolor: tint("#4f46e5", 0.1), "&:hover": { bgcolor: tint("#4f46e5", 0.2) },
            }}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </Stack>
      </Box>

      {/* academics */}
      <SectionTitle color="#4f46e5" delay={40}>Academics</SectionTitle>
      {kpiGrid([
        { label: "Total students", value: num(a.totalStudents), icon: PeopleIcon, color: "#4f46e5", sub: `${num(a.newAdmissions)} new (30d)`, delay: 50 },
        { label: "Teachers", value: num(a.totalTeachers), icon: IdIcon, color: "#0d9488", delay: 70 },
        { label: "Classes", value: num(a.totalClasses), icon: ClassIcon, color: "#2563eb", delay: 90 },
        { label: "Sections", value: num(a.totalSections), icon: SchoolIcon, color: "#0891b2", delay: 110 },
        { label: "Boys / Girls", value: `${num(a.maleStudents)} / ${num(a.femaleStudents)}`, icon: MaleIcon, color: "#3b82f6", delay: 130 },
        { label: "Birthdays today", value: num(a.birthdaysToday), icon: CakeIcon, color: "#db2777", delay: 150 },
      ])}

      {/* attendance + fees */}
      <SectionTitle color="#16a34a" delay={170}>Attendance and fees</SectionTitle>
      {kpiGrid([
        { label: "Present today", value: num(at.todayPresent), icon: AttendanceIcon, color: "#16a34a", sub: `of ${num(at.todayTotal)}`, delay: 180 },
        { label: "Absent today", value: num(at.todayAbsent), icon: WarningIcon, color: "#e11d48", delay: 200 },
        { label: "Attendance rate", value: `${at.rate || 0}%`, icon: RateIcon, color: "#0ea5e9", delay: 220 },
        { label: "Fee today", value: inr(f.today), icon: RupeeIcon, color: "#f59e0b", delay: 240 },
        { label: "Fee this month", value: inr(f.month), icon: AccountIcon, color: "#d97706", delay: 260 },
        { label: "Pending dues", value: inr(f.pendingAmount), icon: WarningIcon, color: "#dc2626", sub: `${num(f.pendingStudents)} students`, delay: 280 },
      ])}

      {/* operations */}
      <SectionTitle color="#0891b2" delay={300}>Operations</SectionTitle>
      {kpiGrid([
        { label: "Open complaints", value: num(op.complaintsOpen), icon: ComplaintIcon, color: "#e11d48", sub: `${num(op.complaintsTotal)} total`, delay: 310 },
        { label: "Visitors today", value: num(op.visitorsToday), icon: ReportIcon, color: "#0ea5e9", sub: `${num(op.visitorsInside)} inside`, delay: 325 },
        { label: "Books issued", value: num(op.booksIssued), icon: LibraryIcon, color: "#b45309", sub: `${num(op.libraryBooks)} titles`, delay: 340 },
        { label: "Inventory items", value: num(op.inventoryItems), icon: InventoryIcon, color: "#475569", sub: `${num(op.lowStockItems)} low stock`, delay: 355 },
        { label: "Transport routes", value: num(op.transportRoutes), icon: BusIcon, color: "#0369a1", sub: `${num(op.transportStudents)} students`, delay: 370 },
        { label: "Pending actions", value: num((op.pendingLeaves || 0) + (op.pendingEnquiries || 0)), icon: EnquiryIcon, color: "#db2777", sub: `${num(op.pendingLeaves)} leaves · ${num(op.pendingEnquiries)} enquiries`, delay: 385 },
        { label: "Active homework", value: num(op.activeHomework), icon: HomeworkIcon, color: "#7c3aed", delay: 400 },
        { label: "Notices", value: num(op.recentNotices), icon: NoticeIcon, color: "#0891b2", delay: 410 },
        { label: "Upcoming events", value: num(ex.upcomingEvents), icon: EventIcon, color: "#ea580c", delay: 420 },
        { label: "Exams", value: num(ex.total), icon: RateIcon, color: "#dc2626", delay: 430 },
      ])}

      {/* charts */}
      <SectionTitle color="#f59e0b" delay={440}>Trends and breakdown</SectionTitle>
      <Grid container spacing={1.2} sx={{ mb: 2.2 }}>
        <Grid item xs={12} lg={7}>
          <Panel title="Fee collection, last 6 months" color="#4f46e5" delay={450}>
            {f.monthlyTrend?.length ? (
              <ChartBox>
                <Bar
                  data={feeTrend}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.y)}` } } },
                    scales: {
                      x: { grid: { display: false } },
                      y: { beginAtZero: true, grid: { color: "#eef1f6" }, ticks: { callback: (v) => `₹${(v / 1000).toFixed(0)}k` } },
                    },
                  }}
                />
              </ChartBox>
            ) : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Panel title="Attendance, last 7 days" color="#16a34a" delay={460}>
            {at.weekly?.length ? (
              <ChartBox>
                <Line
                  data={attendanceTrend}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: "index", intersect: false },
                    plugins: { legend: LEGEND },
                    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: "#eef1f6" }, ticks: { precision: 0 } } },
                  }}
                />
              </ChartBox>
            ) : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Panel title="Gender distribution" color="#ec4899" delay={470}>
            <ChartBox height={190}>
              <Doughnut data={genderData} options={{ responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: LEGEND } }} />
            </ChartBox>
          </Panel>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Panel title="Exams by type" color="#f59e0b" delay={480}>
            {ex.byType?.length ? (
              <ChartBox height={190}>
                <Doughnut data={examTypeData} options={{ responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: LEGEND } }} />
              </ChartBox>
            ) : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Panel title="Collection rate" color="#0d9488" delay={490}>
            <Stack spacing={1.5} sx={{ pt: 0.5 }}>
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
                  <Typography sx={{ fontSize: 11, color: MUTED }}>Collected (session)</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#0d9488" }}>{f.collectionRate || 0}%</Typography>
                </Stack>
                <Box sx={{ height: 9, borderRadius: "2px", bgcolor: "#e8ecf4", overflow: "hidden" }}>
                  <Box sx={{ height: "100%", width: `${Math.min(f.collectionRate || 0, 100)}%`, background: "linear-gradient(90deg,#16a34a,#0d9488,#4f46e5)", transition: `width 1s ${EASE}` }} />
                </Box>
              </Box>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={`Session: ${inr(f.session)}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4f46e5" }} />
                <Chip size="small" label={`Pending: ${inr(f.pendingAmount)}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: "2px", bgcolor: "#fef2f2", color: "#dc2626" }} />
                <Chip size="small" label={`${num(f.pendingStudents)} students due`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: "2px", bgcolor: "#fff7ed", color: "#ea580c" }} />
              </Stack>
            </Stack>
          </Panel>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Panel title="Upcoming events" color="#ea580c" delay={500}>
            {ex.eventsList?.length ? (
              <Stack>
                {ex.eventsList.map((ev, i) => {
                  const c = BAR_COLORS[i % BAR_COLORS.length];
                  return (
                    <Stack
                      key={i}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{ py: 0.7, px: 0.8, borderLeft: `3px solid ${c}`, mb: 0.6, bgcolor: tint(c, 0.05), borderRadius: "2px", transition: smooth, "&:hover": { bgcolor: tint(c, 0.11) } }}
                    >
                      <EventIcon sx={{ fontSize: 14, color: c }} />
                      <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: TEXT, flex: 1 }}>{ev.title}</Typography>
                      <Chip
                        size="small"
                        label={ev.date ? new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "-"}
                        sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: "2px", color: c, bgcolor: tint(c, 0.14) }}
                      />
                    </Stack>
                  );
                })}
              </Stack>
            ) : <Empty text="No upcoming events" />}
          </Panel>
        </Grid>
      </Grid>

      {/* quick module access */}
      <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
        <SectionTitle color="#f4512c" delay={510}>Quick module access</SectionTitle>
        <TextField
          size="small"
          placeholder="Module search karein"
          value={moduleSearch}
          onChange={(e) => setModuleSearch(e.target.value)}
          sx={{
            minWidth: 220,
            mb: 1,
            "& .MuiInputBase-root": { fontSize: 12, borderRadius: R, bgcolor: "#fff", height: 30 },
            "& .MuiOutlinedInput-notchedOutline": { borderColor: LINE },
            "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#4f46e5" },
          }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: MUTED }} /></InputAdornment> }}
        />
      </Stack>
      <Grid container spacing={1} sx={{ mb: 2 }}>
        {visibleModules.map(([label, link, Icon, color], i) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={link}>
            <Box
              role="button"
              tabIndex={0}
              onClick={() => navigate(link)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && navigate(link)}
              sx={{
                bgcolor: "#fff",
                border: `1px solid ${LINE}`,
                borderBottom: `2px solid ${color}`,
                borderRadius: R,
                p: 1,
                cursor: "pointer",
                transition: smooth,
                outline: "none",
                "&:hover, &:focus-visible": { transform: "translateY(-1px)", bgcolor: tint(color, 0.06), borderColor: tint(color, 0.5), boxShadow: `0 4px 12px ${tint(color, 0.18)}` },
                "&:hover .go, &:focus-visible .go": { transform: "translateX(2px)", color },
                ...enter(520 + i * 10),
              }}
            >
              <Stack direction="row" alignItems="center" spacing={0.8}>
                <Box sx={{ width: 24, height: 24, borderRadius: "2px", display: "grid", placeItems: "center", bgcolor: tint(color, 0.14), color }}>
                  <Icon sx={{ fontSize: 14 }} />
                </Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: TEXT, flex: 1 }}>{label}</Typography>
                <ArrowIcon className="go" sx={{ fontSize: 12, color: "#94a3b8", transition: smooth }} />
              </Stack>
            </Box>
          </Grid>
        ))}
        {visibleModules.length === 0 && (
          <Grid item xs={12}><Typography sx={{ fontSize: 12, color: MUTED, py: 1 }}>Koi module match nahi hua.</Typography></Grid>
        )}
      </Grid>

      <Typography sx={{ fontSize: 10, color: "#94a3b8", textAlign: "center", py: 1, borderTop: `1px solid ${LINE}` }}>
        Data sirf Refresh dabane par update hota hai
      </Typography>
    </Box>
  );
}