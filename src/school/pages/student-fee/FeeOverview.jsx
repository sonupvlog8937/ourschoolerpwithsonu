import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Grid, Skeleton, Stack, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EventNoteIcon from "@mui/icons-material/EventNote";
import CategoryIcon from "@mui/icons-material/Category";
import LayersIcon from "@mui/icons-material/Layers";
import SellIcon from "@mui/icons-material/Sell";
import HistoryIcon from "@mui/icons-material/History";
import TuneIcon from "@mui/icons-material/Tune";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DescriptionIcon from "@mui/icons-material/Description";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PaymentsIcon from "@mui/icons-material/Payments";
import WalletIcon from "@mui/icons-material/Wallet";
import { baseUrl } from "../../../environment";
import { CountUp, inr as formatInr } from "./feeShared";

const RADIUS = "6px";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const fadeUp = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); }`;
const barGrow = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const spinOnce = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const REDUCED = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important", transition: "none !important" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .45s ${EASE} ${ms}ms backwards`, ...REDUCED });
const smooth = `all .22s ${EASE}`;
const tint = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
const num = (n) => (Number(n) || 0).toLocaleString("en-IN");

const KPI = ({ label, value, icon: Icon, color, sub, delay, money }) => (
  <Card elevation={0} sx={{
    position: "relative", overflow: "hidden", borderRadius: RADIUS, border: `1px solid ${tint(color, 22)}`,
    backgroundImage: `linear-gradient(135deg, ${tint(color, 11)}, transparent 70%)`, bgcolor: "#fff",
    transition: smooth, "&::before": { content: '""', position: "absolute", left: 0, top: 0, bottom: 0, width: 3, bgcolor: color },
    "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 24px ${tint(color, 22)}`, borderColor: tint(color, 50) }, ...enter(delay),
  }}>
    <CardContent sx={{ p: 1.4, pl: 1.7, "&:last-child": { pb: 1.4 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: RADIUS, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: tint(color, 15), color }}><Icon sx={{ fontSize: 18 }} /></Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", letterSpacing: 0.2 }}>{label}</Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color, lineHeight: 1.25 }}>
            <CountUp value={value} format={money ? formatInr : undefined} />
          </Typography>
          {sub && <Typography sx={{ fontSize: 9.5, color: "#94a3b8" }}>{sub}</Typography>}
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const MODULES = [
  ["Fee Schedule", "/school/fees/schedule-class-wise", "#2563eb", EventNoteIcon],
  ["Fee Terms", "/school/fees/term", "#0d9488", HistoryIcon],
  ["Fee Types", "/school/fees/type", "#7c3aed", CategoryIcon],
  ["Fee Groups", "/school/fees/group", "#0891b2", LayersIcon],
  ["Rebate Rules", "/school/fees/rebate-rules", "#16a34a", SellIcon],
  ["Multi-Group Assign", "/school/fees/multi-group-assign", "#db2777", GroupWorkIcon],
  ["Back Dues", "/school/fees/back-dues", "#dc2626", WarningAmberIcon],
  ["Adjustments", "/school/fees/adjustment-approvals", "#ea580c", TuneIcon],
  ["Reminders", "/school/fees/reminder", "#f59e0b", NotificationsActiveIcon],
  ["Demand Notice", "/school/fees/demand-notice", "#4f46e5", DescriptionIcon],
  ["Promote Structure", "/school/fees/promote-structure", "#0ea5e9", TrendingUpIcon],
  ["Fee Payment", "/school/fees/collect", "#65a30d", PaymentsIcon],
  ["Wallets", "/school/student-bank/wallets", "#9333ea", WalletIcon],
];

export default function FeeOverview() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [spin, setSpin] = useState(false);

  const load = async () => {
    setLoading(true);
    setSpin(true);
    setTimeout(() => setSpin(false), 650);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-fee/overview`, { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } });
      setData(res.data?.data || null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const d = data || {};
  const dues = d.dues || {};
  const col = d.collections || {};
  const firstLoad = loading && !data;

  const kpis = [
    { label: "Collected Today", value: col.today, money: true, icon: CurrencyRupeeIcon, color: "#16a34a", sub: `${num(col.todayCount)} payments` },
    { label: "This Month", value: col.month, money: true, icon: AccountBalanceWalletIcon, color: "#4f46e5", sub: `${num(col.monthCount)} payments` },
    { label: "Session Total", value: col.session, money: true, icon: ReceiptLongIcon, color: "#0d9488", sub: `${num(col.sessionCount)} payments` },
    { label: "Pending Dues", value: dues.pending, icon: WarningAmberIcon, color: "#dc2626", sub: `${num(dues.partial)} partial` },
    { label: "Paid Dues", value: dues.paid, icon: CheckCircleOutlineIcon, color: "#65a30d" },
    { label: "Back Dues", value: d.backDues, icon: HistoryIcon, color: "#ea580c" },
    { label: "Assignments", value: d.assignments, icon: GroupWorkIcon, color: "#7c3aed" },
    { label: "Pending Adjust.", value: d.adjustmentsPending, icon: TuneIcon, color: "#0891b2" },
    { label: "Demand Notices", value: d.demandsIssued, icon: DescriptionIcon, color: "#db2777" },
  ];

  return (
    <Box sx={{
      minHeight: "100vh", p: { xs: 1.25, md: 2.25 }, fontSize: 12,
      background: "radial-gradient(900px 420px at 0% 0%, #f59e0b1f 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #4f46e51f 0%, transparent 60%), radial-gradient(800px 420px at 50% 100%, #ec48991a 0%, transparent 60%), #f8fafc",
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75, ...enter(0) }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 17, color: "#1e293b" }}>Fee Overview</Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>Dues, collections, assignments & pending actions — ek nazar mein</Typography>
          <Box sx={{ mt: 0.7, height: 3, width: 86, borderRadius: 2, transformOrigin: "left", backgroundImage: "linear-gradient(90deg,#4f46e5,#f59e0b,#ec4899,#06b6d4)", animation: `${barGrow} .8s ${EASE} .15s backwards`, ...REDUCED }} />
        </Box>
        <Button size="small" onClick={load} disabled={loading}
          startIcon={<RefreshIcon sx={{ fontSize: 16, animation: spin ? `${spinOnce} .65s ${EASE}` : "none", ...REDUCED }} />}
          sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: RADIUS, color: "#d97706", border: "1px solid #d9770644", bgcolor: "#d977060d", transition: smooth, "&:hover": { bgcolor: "#d9770620", borderColor: "#d97706", transform: "translateY(-1px)" } }}>
          Refresh
        </Button>
      </Stack>

      <Grid container spacing={1.2} sx={{ mb: 2.25 }}>
        {kpis.map((k, i) => (
          <Grid item xs={6} sm={4} md={2} key={k.label}>
            {firstLoad
              ? <Skeleton animation="wave" variant="rounded" height={72} sx={{ borderRadius: RADIUS }} />
              : <KPI {...k} delay={50 + i * 40} />}
          </Grid>
        ))}
      </Grid>

      <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#334155", mb: 1, ...enter(320) }}>Fee Modules</Typography>
      <Grid container spacing={1} sx={{ mb: 2 }}>
        {MODULES.map(([label, link, color, Icon], i) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={link}>
            <Card elevation={0} onClick={() => navigate(link)}
              sx={{
                borderRadius: RADIUS, border: `1px solid ${tint(color, 22)}`, cursor: "pointer", bgcolor: "#fff", transition: smooth,
                "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${tint(color, 24)}`, borderColor: tint(color, 60), backgroundImage: `linear-gradient(135deg, ${tint(color, 9)}, transparent)` },
                "&:hover .arrow": { transform: "translateX(3px)", color },
                "&:hover .ico": { bgcolor: color, color: "#fff" },
                "&:active": { transform: "translateY(0)" },
                ...enter(340 + i * 25),
              }}>
              <CardContent sx={{ p: 1.1, "&:last-child": { pb: 1.1 } }}>
                <Stack direction="row" alignItems="center" spacing={0.9}>
                  <Box className="ico" sx={{ width: 26, height: 26, borderRadius: RADIUS, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: tint(color, 14), color, transition: smooth }}>
                    <Icon sx={{ fontSize: 15 }} />
                  </Box>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#1e293b", flex: 1 }}>{label}</Typography>
                  <ArrowForwardIcon className="arrow" sx={{ fontSize: 13, color: "#94a3b8", transition: smooth }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1, ...enter(700) }}>
        <Chip size="small" label={`Collection records: ${num((dues.paid || 0) + (dues.pending || 0) + (dues.partial || 0))}`} sx={{ fontSize: 11, fontWeight: 600, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }} />
        <Chip size="small" label={`Outstanding dues: ${num((dues.pending || 0) + (dues.partial || 0))}`} sx={{ fontSize: 11, fontWeight: 600, borderRadius: "4px", bgcolor: "#fef2f2", color: "#dc2626" }} />
      </Stack>
      <Typography sx={{ fontSize: 10, color: "#94a3b8", textAlign: "center", py: 1 }}>
        Fee Overview · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </Typography>
    </Box>
  );
}
