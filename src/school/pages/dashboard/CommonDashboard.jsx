import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, Divider, Grid, Stack, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PeopleIcon from "@mui/icons-material/People";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import CakeIcon from "@mui/icons-material/Cake";
import EventIcon from "@mui/icons-material/Event";
import CampaignIcon from "@mui/icons-material/Campaign";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import ContactMailIcon from "@mui/icons-material/ContactMail";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import RateReviewIcon from "@mui/icons-material/RateReview";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

const R = "3px"; // single small radius used everywhere
const fadeUp = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, "@media (prefers-reduced-motion: reduce)": { animation: "none" } });
const smooth = `all .25s ${EASE}`;
const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const num = (n) => (Number(n) || 0).toLocaleString("en-IN");

const KPI = ({ label, value, icon: Icon, color, sub, delay }) => (
  <Card sx={{ borderRadius: R, border: `1px solid ${color}30`, borderTop: `3px solid ${color}`, background: `linear-gradient(180deg, ${color}12 0%, #fff 75%)`, boxShadow: `0 2px 10px ${color}14`, transition: smooth, "&:hover": { transform: "translateY(-3px)", boxShadow: `0 12px 24px ${color}2e` }, ...enter(delay) }}>
    <CardContent sx={{ p: 1.4, "&:last-child": { pb: 1.4 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ width: 32, height: 32, borderRadius: R, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", background: `linear-gradient(135deg, ${color}, ${color}bb)` }}><Icon sx={{ fontSize: 17 }} /></Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#1e293b", lineHeight: 1.2 }}>{value}</Typography>
          {sub && <Typography sx={{ fontSize: 9.5, color }}>{sub}</Typography>}
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const ACTIONS = [
  ["Staff Leaves", "pending.leaves", "/school/leave/staff-requests", BeachAccessIcon, "#65a30d"],
  ["Admission Enquiries", "pending.enquiries", "/school/front-office/admission-enquiry", ContactMailIcon, "#db2777"],
  ["Open Complaints", "pending.complaints", "/school/activity/complaint-books", WarningAmberIcon, "#e11d48"],
  ["Fee Dues", "pending.feeStudents", "/school/fees/search-due", CurrencyRupeeIcon, "#dc2626"],
  ["Active Homework", "pending.homework", "/school/communicate/homework", MenuBookIcon, "#7c3aed"],
  ["Pending Exams", "pending.exams", "/school/exam/marks", RateReviewIcon, "#0891b2"],
];

const QUICK = [
  ["Mark Attendance", "/school/attendance", EventAvailableIcon, "#16a34a"],
  ["Collect Fee", "/school/fee-collection", CurrencyRupeeIcon, "#f59e0b"],
  ["New Notice", "/school/communicate/circular", CampaignIcon, "#0891b2"],
  ["Add Visitor", "/school/activity/visitors-books", PeopleIcon, "#0ea5e9"],
  ["Student Leave", "/school/leave/apply", BeachAccessIcon, "#65a30d"],
  ["Transport", "/school/transport/routes", DirectionsBusIcon, "#0369a1"],
];

const InfoRow = ({ icon: Icon, color, label, children, empty, count }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start", p: 0.8, borderRadius: R, borderLeft: `3px solid ${color}`, bgcolor: `${color}0a`, transition: smooth, "&:hover": { bgcolor: `${color}14`, transform: "translateX(2px)" } }}>
    <Box sx={{ width: 26, height: 26, borderRadius: R, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}18`, color, flexShrink: 0, mt: 0.2 }}>
      <Icon sx={{ fontSize: 14 }} />
    </Box>
    <Box sx={{ flex: 1 }}>
      <Typography sx={{ fontSize: 10, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</Typography>
      {count !== undefined ? (
        <Chip size="small" label={`${count} new`} sx={{ fontSize: 10.5, height: 19, borderRadius: R, bgcolor: `${color}16`, color, fontWeight: 700 }} />
      ) : children?.length ? children : (
        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>{empty}</Typography>
      )}
    </Box>
  </Box>
);

export default function CommonDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading } = useSelector((state) => state.schoolDashboards.common || {});

  useEffect(() => { dispatch(fetchSchoolDashboard({ type: "common" })); }, [dispatch]);
  const refresh = () => dispatch(fetchSchoolDashboard({ type: "common" }));

  const get = (path) => path.split(".").reduce((o, k) => o?.[k], data) ?? 0;
  const today = data?.today || {};

  if (loading && !data) return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, background: "radial-gradient(900px 420px at 0% 0%, #16a34a1c 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #0ea5e91c 0%, transparent 60%), #f8fafc" }}>
      {/* Hero header */}
      <Card sx={{ mb: 2, position: "relative", overflow: "hidden", borderRadius: R, color: "#fff", boxShadow: "0 8px 22px -12px rgba(22,163,74,.7)", background: "linear-gradient(110deg, #16a34a 0%, #0d9488 50%, #0ea5e9 100%)", ...enter(0) }}>
        <Box sx={{ position: "absolute", right: -30, top: -40, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,.1)" }} />
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ position: "relative", px: { xs: 2, md: 2.5 }, py: 1.8 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ width: 36, height: 36, borderRadius: R, display: "grid", placeItems: "center", bgcolor: "rgba(255,255,255,.2)" }}><DashboardIcon sx={{ fontSize: 20 }} /></Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 16 }}>Common Dashboard</Typography>
              <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
                {today.date ? new Date(today.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Today"} — aaj ka snapshot & pending actions
              </Typography>
            </Box>
          </Stack>
          <Button size="small" startIcon={<RefreshIcon sx={{ fontSize: 16 }} />} onClick={refresh} disabled={loading}
            sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, color: "#fff", border: "1px solid rgba(255,255,255,.6)", "&:hover": { bgcolor: "rgba(255,255,255,.18)", borderColor: "#fff" }, "&.Mui-disabled": { color: "rgba(255,255,255,.6)" } }}>
            Refresh
          </Button>
        </Stack>
      </Card>

      {/* today KPIs */}
      <Grid container spacing={1.2} sx={{ mb: 2 }}>
        <Grid item xs={6} sm={4} md={2}><KPI label="Students Present" value={`${num(today.studentsPresent)}/${num(today.studentsTotal)}`} icon={EventAvailableIcon} color="#16a34a" sub={`${today.attendanceRate || 0}% attendance`} delay={50} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Absent" value={num(today.studentsAbsent)} icon={WarningAmberIcon} color="#e11d48" delay={80} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Staff Present" value={num(today.staffPresent)} icon={PeopleIcon} color="#0d9488" delay={110} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Fee Collected" value={inr(today.feeCollected)} icon={CurrencyRupeeIcon} color="#f59e0b" sub={`${num(today.feeCollections)} payments`} delay={140} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Visitors Inside" value={num(today.visitorsInside)} icon={PeopleIcon} color="#0ea5e9" sub={`${num(today.visitorsToday)} today`} delay={170} /></Grid>
        <Grid item xs={6} sm={4} md={2}><KPI label="Transport Students" value={num(data?.transportStudents)} icon={DirectionsBusIcon} color="#0369a1" delay={200} /></Grid>
      </Grid>

      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {/* pending actions */}
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: R, border: "1px solid rgba(148,163,184,.25)", borderTop: "3px solid #e11d48", boxShadow: "0 4px 14px rgba(15,23,42,.05)", height: "100%", ...enter(230) }}>
            <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
              <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1e293b", mb: 1.2 }}>Pending Actions</Typography>
              <Grid container spacing={1}>
                {ACTIONS.map(([label, key, link, Icon, color], i) => (
                  <Grid item xs={6} sm={4} key={label}>
                    <Card onClick={() => navigate(link)} sx={{ borderRadius: R, border: `1px solid ${color}30`, background: `linear-gradient(160deg, ${color}12, #fff)`, cursor: "pointer", transition: smooth, "&:hover": { transform: "translateY(-3px)", boxShadow: `0 8px 18px ${color}30`, borderColor: color }, ...enter(240 + i * 30) }}>
                      <CardContent sx={{ p: 1.2, "&:last-child": { pb: 1.2 }, textAlign: "center" }}>
                        <Icon sx={{ fontSize: 19, color, mb: 0.3 }} />
                        <Typography sx={{ fontSize: 15, fontWeight: 800, color }}>{num(get(key))}</Typography>
                        <Typography sx={{ fontSize: 9.5, color: "#64748b", fontWeight: 600 }}>{label}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* today info */}
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: R, border: "1px solid rgba(148,163,184,.25)", borderTop: "3px solid #db2777", boxShadow: "0 4px 14px rgba(15,23,42,.05)", height: "100%", ...enter(260) }}>
            <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
              <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1e293b", mb: 1.2 }}>Today&apos;s Info</Typography>
              <Stack spacing={0.9}>
                <InfoRow icon={CakeIcon} color="#db2777" label="Birthdays" empty="No birthdays today">
                  {(today.birthdays || []).map((s, i) => (
                    <Typography key={i} sx={{ fontSize: 11.5, color: "#334155" }}>
                      {s.name || `${s.firstName || ""} ${s.lastName || ""}`.trim() || "Student"}
                    </Typography>
                  ))}
                </InfoRow>
                <InfoRow icon={EventIcon} color="#ea580c" label="Events Today" empty="No events today">
                  {(today.eventsToday || []).map((e, i) => (
                    <Typography key={i} sx={{ fontSize: 11.5, color: "#334155" }}>
                      {e.title}{e.time ? ` · ${e.time}` : ""}
                    </Typography>
                  ))}
                </InfoRow>
                <InfoRow icon={CampaignIcon} color="#0891b2" label="New Notices" count={today.noticesToday} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* quick actions */}
      <Stack direction="row" alignItems="center" spacing={0.8} sx={{ mb: 1, ...enter(290) }}>
        <Box sx={{ width: 3, height: 13, bgcolor: "#16a34a", borderRadius: "1px" }} />
        <Typography sx={{ fontWeight: 800, fontSize: 11.5, color: "#16a34a", letterSpacing: 0.5, textTransform: "uppercase" }}>Quick Actions</Typography>
      </Stack>
      <Grid container spacing={1} sx={{ mb: 1 }}>
        {QUICK.map(([label, link, Icon, color], i) => (
          <Grid item xs={6} sm={4} md={2} key={link}>
            <Card onClick={() => navigate(link)} sx={{ borderRadius: R, border: `1px solid ${color}30`, borderLeft: `3px solid ${color}`, cursor: "pointer", transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${color}2e`, bgcolor: `${color}0a` }, ...enter(300 + i * 25) }}>
              <CardContent sx={{ p: 1.1, "&:last-child": { pb: 1.1 } }}>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <Box sx={{ width: 26, height: 26, borderRadius: R, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}16`, color }}><Icon sx={{ fontSize: 14 }} /></Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#1e293b", flex: 1 }}>{label}</Typography>
                  <ArrowForwardIcon sx={{ fontSize: 12, color }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ borderColor: "#e2e8f0", mt: 2 }} />
      <Typography sx={{ fontSize: 10, color: "#94a3b8", textAlign: "center", py: 1.5 }}>
        Common Dashboard · {new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
      </Typography>
    </Box>
  );
}