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
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

const fadeUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, "@media (prefers-reduced-motion: reduce)": { animation: "none" } });
const smooth = `all .25s ${EASE}`;
const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const num = (n) => (Number(n) || 0).toLocaleString("en-IN");

const KPI = ({ label, value, icon: Icon, color, sub, delay }) => (
  <Card sx={{ borderRadius: "10px", border: `1px solid ${color}26`, boxShadow: `0 4px 16px ${color}14`, transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 24px ${color}26` }, ...enter(delay) }}>
    <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.6 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ width: 34, height: 34, borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}><Icon sx={{ fontSize: 18 }} /></Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</Typography>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#1e293b" }}>{value}</Typography>
          {sub && <Typography sx={{ fontSize: 9.5, color: "#94a3b8" }}>{sub}</Typography>}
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

export default function CommonDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading } = useSelector((state) => state.schoolDashboards.common || {});

  useEffect(() => { dispatch(fetchSchoolDashboard({ type: "common" })); }, [dispatch]);
  const refresh = () => dispatch(fetchSchoolDashboard({ type: "common" }));

  const get = (path) => path.split(".").reduce((o, k) => o?.[k], data) ?? 0;
  const today = data?.today || {};
  const pending = data?.pending || {};

  if (loading && !data) return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, background: "radial-gradient(900px 420px at 0% 0%, #16a34a1c 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #0ea5e91c 0%, transparent 60%), #f8fafc" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2, ...enter(0) }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#1e293b" }}>Common Dashboard</Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
            {today.date ? new Date(today.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Today"} — aaj ka snapshot & pending actions
          </Typography>
        </Box>
        <Button size="small" startIcon={<RefreshIcon />} onClick={refresh} disabled={loading}
          sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: "6px", color: "#16a34a", border: "1px solid #16a34a40", "&:hover": { bgcolor: "#16a34a0f" } }}>
          Refresh
        </Button>
      </Stack>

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
          <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)", boxShadow: "0 6px 20px rgba(15,23,42,.05)", height: "100%", ...enter(230) }}>
            <CardContent sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b", mb: 1.5 }}>Pending Actions</Typography>
              <Grid container spacing={1}>
                {ACTIONS.map(([label, key, link, Icon, color], i) => (
                  <Grid item xs={6} sm={4} key={label}>
                    <Card onClick={() => navigate(link)} sx={{ borderRadius: "8px", border: `1px solid ${color}22`, cursor: "pointer", transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 18px ${color}26` }, ...enter(240 + i * 30) }}>
                      <CardContent sx={{ p: 1.2, "&:last-child": { pb: 1.2 }, textAlign: "center" }}>
                        <Icon sx={{ fontSize: 20, color, mb: 0.3 }} />
                        <Typography sx={{ fontSize: 16, fontWeight: 800, color }}>{num(get(key))}</Typography>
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
          <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)", boxShadow: "0 6px 20px rgba(15,23,42,.05)", height: "100%", ...enter(260) }}>
            <CardContent sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b", mb: 1 }}>Today's Info</Typography>
              <Stack spacing={1}>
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
      <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#16a34a", letterSpacing: 0.5, textTransform: "uppercase", mb: 1, ...enter(290) }}>Quick Actions</Typography>
      <Grid container spacing={1} sx={{ mb: 1 }}>
        {QUICK.map(([label, link, Icon, color], i) => (
          <Grid item xs={6} sm={4} md={2} key={link}>
            <Card onClick={() => navigate(link)} sx={{ borderRadius: "8px", border: `1px solid ${color}22`, cursor: "pointer", transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${color}26` }, ...enter(300 + i * 25) }}>
              <CardContent sx={{ p: 1.2, "&:last-child": { pb: 1.2 } }}>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <Box sx={{ width: 26, height: 26, borderRadius: "7px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}><Icon sx={{ fontSize: 14 }} /></Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#1e293b", flex: 1 }}>{label}</Typography>
                  <ArrowForwardIcon sx={{ fontSize: 12, color: "#94a3b8" }} />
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

const InfoRow = ({ icon: Icon, color, label, children, empty, count }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start", py: 0.6, borderBottom: "1px solid #f1f5f9" }}>
    <Box sx={{ width: 26, height: 26, borderRadius: "7px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color, flexShrink: 0, mt: 0.2 }}>
      <Icon sx={{ fontSize: 14 }} />
    </Box>
    <Box sx={{ flex: 1 }}>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{label}</Typography>
      {count !== undefined ? (
        <Chip size="small" label={`${count} new`} sx={{ fontSize: 10.5, height: 20, bgcolor: `${color}12`, color, fontWeight: 700 }} />
      ) : children?.length ? children : (
        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>{empty}</Typography>
      )}
    </Box>
  </Box>
);
