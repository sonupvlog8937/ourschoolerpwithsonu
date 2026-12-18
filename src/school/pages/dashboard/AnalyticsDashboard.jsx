import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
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
  Female as FemaleIcon,
} from "@mui/icons-material";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

/* ---------- animations ---------- */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });
const smooth = `all .25s ${EASE}`;

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const num = (n) => (Number(n) || 0).toLocaleString("en-IN");

const SECTION_TITLES = {
  academics: "Academics",
  attendance: "Attendance",
  fees: "Fees",
  examinations: "Examinations & Events",
  operations: "Operations",
};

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

const KPI = ({ label, value, icon: Icon, color, sub, delay }) => (
  <Card sx={{ borderRadius: "10px", border: `1px solid ${color}26`, boxShadow: `0 4px 16px ${color}14`, transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 24px ${color}26` }, ...enter(delay) }}>
    <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.6 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ width: 34, height: 34, borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}>
          <Icon sx={{ fontSize: 18 }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</Typography>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#1e293b", lineHeight: 1.2 }}>{value}</Typography>
          {sub && <Typography sx={{ fontSize: 9.5, color: "#94a3b8" }}>{sub}</Typography>}
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const Panel = ({ title, children, delay = 0, action }) => (
  <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)", boxShadow: "0 6px 20px rgba(15,23,42,.05)", height: "100%", ...enter(delay) }}>
    <CardContent sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b" }}>{title}</Typography>
        {action}
      </Stack>
      {children}
    </CardContent>
  </Card>
);

export default function AnalyticsDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading } = useSelector((state) => state.schoolDashboards.analytics || {});

  useEffect(() => {
    dispatch(fetchSchoolDashboard({ type: "analytics" }));
  }, [dispatch]);

  const refresh = () => dispatch(fetchSchoolDashboard({ type: "analytics" }));

  const feeTrend = useMemo(() => ({
    labels: (data?.fees?.monthlyTrend || []).map((m) => m._id),
    datasets: [{
      label: "Fee Collection",
      data: (data?.fees?.monthlyTrend || []).map((m) => m.total),
      backgroundColor: "rgba(79,70,229,.75)",
      borderRadius: 6,
    }],
  }), [data]);

  const attendanceTrend = useMemo(() => ({
    labels: (data?.attendance?.weekly || []).map((d) => d._id.slice(5)),
    datasets: [
      { label: "Present", data: (data?.attendance?.weekly || []).map((d) => d.present), borderColor: "#16a34a", backgroundColor: "rgba(22,163,74,.12)", fill: true, tension: 0.35, pointRadius: 3 },
      { label: "Absent", data: (data?.attendance?.weekly || []).map((d) => d.absent), borderColor: "#e11d48", backgroundColor: "rgba(225,29,72,.08)", fill: true, tension: 0.35, pointRadius: 3 },
    ],
  }), [data]);

  const genderData = useMemo(() => ({
    labels: ["Male", "Female", "Other"],
    datasets: [{
      data: [data?.academics?.maleStudents || 0, data?.academics?.femaleStudents || 0, Math.max((data?.academics?.totalStudents || 0) - (data?.academics?.maleStudents || 0) - (data?.academics?.femaleStudents || 0), 0)],
      backgroundColor: ["#3b82f6", "#ec4899", "#94a3b8"],
      borderWidth: 0,
    }],
  }), [data]);

  const examTypeData = useMemo(() => ({
    labels: (data?.examinations?.byType || []).map((e) => e._id || "Other"),
    datasets: [{
      data: (data?.examinations?.byType || []).map((e) => e.count),
      backgroundColor: ["#4f46e5", "#0ea5e9", "#f59e0b", "#10b981", "#e11d48", "#8b5cf6"],
      borderWidth: 0,
    }],
  }), [data]);

  if (loading && !data) {
    return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>;
  }

  const a = data?.academics || {};
  const at = data?.attendance || {};
  const f = data?.fees || {};
  const ex = data?.examinations || {};
  const op = data?.operations || {};

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, background: "radial-gradient(900px 420px at 0% 0%, #4f46e51f 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #ec48991f 0%, transparent 60%), #f8fafc" }}>
      {/* header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2, ...enter(0) }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#1e293b" }}>Analytics Dashboard</Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>Saare modules ka ek nazar — students, attendance, fees, exams & operations</Typography>
        </Box>
        <Button size="small" startIcon={<RefreshIcon />} onClick={refresh} disabled={loading}
          sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: "6px", color: "#4f46e5", border: "1px solid #4f46e540", "&:hover": { bgcolor: "#4f46e50f" } }}>
          Refresh
        </Button>
      </Stack>

      {/* ── ACADEMICS KPIs ── */}
      <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#4f46e5", letterSpacing: 0.5, textTransform: "uppercase", mb: 1, ...enter(40) }}>{SECTION_TITLES.academics}</Typography>
      <Grid container spacing={1.2} sx={{ mb: 2.5 }}>
        <Grid item xs={6} sm={4} md={2}><KPI label="Total Students" value={num(a.totalStudents)} icon={PeopleIcon} color="#4f46e5" sub={`${num(a.newAdmissions)} new (30d)`} delay={50} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Teachers" value={num(a.totalTeachers)} icon={IdIcon} color="#0d9488" delay={80} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Classes" value={num(a.totalClasses)} icon={ClassIcon} color="#2563eb" delay={110} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Sections" value={num(a.totalSections)} icon={SchoolIcon} color="#0891b2" delay={140} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Boys / Girls" value={`${num(a.maleStudents)} / ${num(a.femaleStudents)}`} icon={MaleIcon} color="#3b82f6" delay={170} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Birthdays Today" value={num(a.birthdaysToday)} icon={CakeIcon} color="#db2777" delay={200} /></Grid>
      </Grid>

      {/* ── ATTENDANCE + FEES KPIs ── */}
      <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#16a34a", letterSpacing: 0.5, textTransform: "uppercase", mb: 1, ...enter(220) }}>{SECTION_TITLES.attendance} & {SECTION_TITLES.fees}</Typography>
      <Grid container spacing={1.2} sx={{ mb: 2.5 }}>
        <Grid item xs={6} sm={4} md={2}><KPI label="Present Today" value={num(at.todayPresent)} icon={AttendanceIcon} color="#16a34a" sub={`of ${num(at.todayTotal)}`} delay={230} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Absent Today" value={num(at.todayAbsent)} icon={WarningIcon} color="#e11d48" delay={255} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Attendance Rate" value={`${at.rate || 0}%`} icon={RateIcon} color="#0ea5e9" delay={280} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Fee Today" value={inr(f.today)} icon={RupeeIcon} color="#f59e0b" delay={305} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Fee This Month" value={inr(f.month)} icon={AccountIcon} color="#d97706" delay={330} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Pending Dues" value={inr(f.pendingAmount)} icon={WarningIcon} color="#dc2626" sub={`${num(f.pendingStudents)} students`} delay={355} /></Grid>
      </Grid>

      {/* ── OPERATIONS KPIs ── */}
      <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#0891b2", letterSpacing: 0.5, textTransform: "uppercase", mb: 1, ...enter(380) }}>{SECTION_TITLES.operations}</Typography>
      <Grid container spacing={1.2} sx={{ mb: 2.5 }}>
        <Grid item xs={6} sm={4} md={2}><KPI label="Open Complaints" value={num(op.complaintsOpen)} icon={ComplaintIcon} color="#e11d48" sub={`${num(op.complaintsTotal)} total`} delay={390} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Visitors Today" value={num(op.visitorsToday)} icon={ReportIcon} color="#0ea5e9" sub={`${num(op.visitorsInside)} inside`} delay={410} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Books Issued" value={num(op.booksIssued)} icon={LibraryIcon} color="#b45309" sub={`${num(op.libraryBooks)} titles`} delay={430} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Inventory Items" value={num(op.inventoryItems)} icon={InventoryIcon} color="#475569" sub={`${num(op.lowStockItems)} low stock`} delay={450} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Transport" value={num(op.transportRoutes)} icon={BusIcon} color="#0369a1" sub={`${num(op.transportStudents)} students`} delay={470} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Pending Actions" value={num((op.pendingLeaves || 0) + (op.pendingEnquiries || 0))} icon={EnquiryIcon} color="#db2777" sub={`${num(op.pendingLeaves)} leaves · ${num(op.pendingEnquiries)} enquiries`} delay={490} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Active Homework" value={num(op.activeHomework)} icon={HomeworkIcon} color="#7c3aed" delay={510} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Notices" value={num(op.recentNotices)} icon={NoticeIcon} color="#0891b2" delay={530} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Upcoming Events" value={num(ex.upcomingEvents)} icon={EventIcon} color="#ea580c" delay={550} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Exams" value={num(ex.total)} icon={RateIcon} color="#dc2626" delay={570} /></Grid>
      </Grid>

      {/* ── CHARTS ── */}
      <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} lg={7}>
          <Panel title="Fee Collection — Last 6 Months" delay={590}>
            {f.monthlyTrend?.length ? <Bar data={feeTrend} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: (v) => `₹${(v / 1000).toFixed(0)}k` } } } }} height={220} /> : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Panel title="Attendance — Last 7 Days" delay={620}>
            {at.weekly?.length ? <Line data={attendanceTrend} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} height={220} /> : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Panel title="Gender Distribution" delay={650}>
            <Doughnut data={genderData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } } }} height={190} />
          </Panel>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Panel title="Exams by Type" delay={680}>
            {ex.byType?.length ? <Doughnut data={examTypeData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } } }} height={190} /> : <Empty />}
          </Panel>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Panel title="Collection Rate" delay={710}>
            <Stack spacing={1.5} sx={{ pt: 1 }}>
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography sx={{ fontSize: 11, color: "#64748b" }}>Collected (Session)</Typography>
                  <Typography sx={{ fontSize: 11, fontWeight: 700 }}>{f.collectionRate || 0}%</Typography>
                </Stack>
                <Box sx={{ height: 10, borderRadius: 5, bgcolor: "#e2e8f0", overflow: "hidden" }}>
                  <Box sx={{ height: "100%", width: `${f.collectionRate || 0}%`, borderRadius: 5, background: "linear-gradient(90deg,#16a34a,#4f46e5)", transition: `width 1s ${EASE}` }} />
                </Box>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={`Session: ${inr(f.session)}`} sx={{ fontSize: 10.5, bgcolor: "#eef2ff", color: "#4f46e5" }} />
                <Chip size="small" label={`Pending: ${inr(f.pendingAmount)}`} sx={{ fontSize: 10.5, bgcolor: "#fef2f2", color: "#dc2626" }} />
                <Chip size="small" label={`${num(f.pendingStudents)} students due`} sx={{ fontSize: 10.5, bgcolor: "#fff7ed", color: "#ea580c" }} />
              </Stack>
            </Stack>
          </Panel>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Panel title="Upcoming Events" delay={740}>
            {ex.eventsList?.length ? (
              <Stack spacing={0.8}>
                {ex.eventsList.map((ev, i) => (
                  <Stack key={i} direction="row" alignItems="center" spacing={1} sx={{ py: 0.4, borderBottom: i < ex.eventsList.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                    <EventIcon sx={{ fontSize: 15, color: "#ea580c" }} />
                    <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#1e293b", flex: 1 }}>{ev.title}</Typography>
                    <Typography sx={{ fontSize: 10, color: "#64748b" }}>{ev.date ? new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}</Typography>
                  </Stack>
                ))}
              </Stack>
            ) : <Empty text="No upcoming events" />}
          </Panel>
        </Grid>
      </Grid>

      {/* ── QUICK MODULE ACCESS ── */}
      <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#4f46e5", letterSpacing: 0.5, textTransform: "uppercase", mb: 1, ...enter(770) }}>Quick Module Access</Typography>
      <Grid container spacing={1} sx={{ mb: 2 }}>
        {QUICK_MODULES.map(([label, link, Icon, color], i) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={link}>
            <Card
              onClick={() => navigate(link)}
              sx={{ borderRadius: "8px", border: `1px solid ${color}22`, cursor: "pointer", transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${color}26`, borderColor: `${color}55` }, ...enter(780 + i * 20) }}
            >
              <CardContent sx={{ p: 1.2, "&:last-child": { pb: 1.2 } }}>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <Box sx={{ width: 26, height: 26, borderRadius: "7px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}>
                    <Icon sx={{ fontSize: 14 }} />
                  </Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#1e293b", flex: 1 }}>{label}</Typography>
                  <ArrowIcon sx={{ fontSize: 12, color: "#94a3b8" }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ borderColor: "#e2e8f0" }} />
      <Typography sx={{ fontSize: 10, color: "#94a3b8", textAlign: "center", py: 1.5 }}>
        Analytics Dashboard · Data refreshes on demand · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </Typography>
    </Box>
  );
}

const Empty = ({ text = "No data yet" }) => (
  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 190, color: "#94a3b8", fontSize: 11.5 }}>{text}</Box>
);
