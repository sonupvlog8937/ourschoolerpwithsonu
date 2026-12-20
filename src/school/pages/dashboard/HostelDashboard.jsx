import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, Divider, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import HotelIcon from "@mui/icons-material/Hotel";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import CategoryIcon from "@mui/icons-material/Category";
import PaymentsIcon from "@mui/icons-material/Payments";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { baseUrl } from "../../../environment";

const R = "3px"; // single small radius used everywhere
const fadeUp = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, "@media (prefers-reduced-motion: reduce)": { animation: "none" } });
const smooth = `all .25s ${EASE}`;

const RESOURCES = ["room-type", "hostels", "rooms", "assign-fee"];
const LABELS = { "room-type": "Room Types", hostels: "Hostels", rooms: "Rooms", "assign-fee": "Fee Assignments" };
const ICONS = { "room-type": CategoryIcon, hostels: HotelIcon, rooms: MeetingRoomIcon, "assign-fee": PaymentsIcon };
const COLORS = { "room-type": "#7c3aed", hostels: "#0d9488", rooms: "#2563eb", "assign-fee": "#f59e0b" };

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } });
const val = (rec, keys) => {
  for (const k of keys) {
    const v = rec?.data?.[k] ?? rec?.[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return "-";
};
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

export default function HostelDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.all(
        RESOURCES.map((r) => axios.get(`${baseUrl}/hostel-resource/${r}`, auth()).then((res) => [r, res.data?.data?.records || res.data?.data || []]).catch(() => [r, []]))
      );
      setData(Object.fromEntries(results));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    if (!data) return {};
    const rooms = data.rooms || [];
    const occupied = rooms.filter((r) => /occup|full|booked/i.test(String(val(r, ["status", "occupancy", "isOccupied"])))).length;
    const capacity = rooms.reduce((sum, r) => sum + (Number(val(r, ["capacity", "totalBeds", "beds"])) || 0), 0);
    const feeTotal = (data["assign-fee"] || []).length;
    return {
      roomTypes: (data["room-type"] || []).length,
      hostels: (data.hostels || []).length,
      rooms: rooms.length,
      occupied,
      vacancy: Math.max(rooms.length - occupied, 0),
      capacity,
      feeAssignments: feeTotal,
    };
  }, [data]);

  const occupancy = stats.rooms ? Math.round((stats.occupied / stats.rooms) * 100) : 0;

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, background: "radial-gradient(900px 420px at 0% 0%, #0d94881f 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #7c3aed1f 0%, transparent 60%), #f8fafc" }}>
      {/* Hero header */}
      <Card sx={{ mb: 2, position: "relative", overflow: "hidden", borderRadius: R, color: "#fff", boxShadow: "0 8px 22px -12px rgba(13,148,136,.7)", background: "linear-gradient(110deg, #0d9488 0%, #2563eb 55%, #7c3aed 100%)", ...enter(0) }}>
        <Box sx={{ position: "absolute", right: -30, top: -40, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,.1)" }} />
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ position: "relative", px: { xs: 2, md: 2.5 }, py: 1.8 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ width: 36, height: 36, borderRadius: R, display: "grid", placeItems: "center", bgcolor: "rgba(255,255,255,.2)" }}><HotelIcon sx={{ fontSize: 20 }} /></Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 16 }}>Hostel Dashboard</Typography>
              <Typography sx={{ fontSize: 11, opacity: 0.9 }}>Hostel occupancy, rooms, room types & fee assignments</Typography>
            </Box>
          </Stack>
          <Button size="small" startIcon={<RefreshIcon sx={{ fontSize: 16 }} />} onClick={load} disabled={loading}
            sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, color: "#fff", border: "1px solid rgba(255,255,255,.6)", "&:hover": { bgcolor: "rgba(255,255,255,.18)", borderColor: "#fff" }, "&.Mui-disabled": { color: "rgba(255,255,255,.6)" } }}>
            Refresh
          </Button>
        </Stack>
      </Card>

      {loading && !data ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>
      ) : (
        <>
          <Grid container spacing={1.2} sx={{ mb: 2 }}>
            <Grid item xs={6} sm={4} md={2}><KPI label="Hostels" value={num(stats.hostels)} icon={HotelIcon} color="#0d9488" delay={50} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Room Types" value={num(stats.roomTypes)} icon={CategoryIcon} color="#7c3aed" delay={80} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Total Rooms" value={num(stats.rooms)} icon={MeetingRoomIcon} color="#2563eb" delay={110} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Occupied" value={num(stats.occupied)} icon={HotelIcon} color="#e11d48" sub={`${occupancy}% occupancy`} delay={140} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Vacant" value={num(stats.vacancy)} icon={MeetingRoomIcon} color="#16a34a" delay={170} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Fee Assigned" value={num(stats.feeAssignments)} icon={PaymentsIcon} color="#f59e0b" sub={stats.capacity ? `${num(stats.capacity)} beds` : ""} delay={200} /></Grid>
          </Grid>

          {/* occupancy bar */}
          <Card sx={{ borderRadius: R, border: "1px solid rgba(148,163,184,.25)", borderTop: "3px solid #7c3aed", boxShadow: "0 4px 14px rgba(15,23,42,.05)", mb: 2, ...enter(230) }}>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.2 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1e293b" }}>Overall Occupancy</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#7c3aed" }}>{occupancy}%</Typography>
              </Stack>
              <Box sx={{ height: 10, borderRadius: R, bgcolor: "#dcfce7", overflow: "hidden", mb: 1.2 }}>
                <Box sx={{ height: "100%", width: `${occupancy}%`, borderRadius: R, background: "linear-gradient(90deg,#0d9488,#7c3aed,#e11d48)", transition: `width 1s ${EASE}` }} />
              </Box>
              <Stack direction="row" spacing={1}>
                <Chip size="small" label={`Occupied: ${stats.occupied}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: R, bgcolor: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }} />
                <Chip size="small" label={`Vacant: ${stats.vacancy}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: R, bgcolor: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0" }} />
                <Chip size="small" label={`Total: ${stats.rooms}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: R, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe" }} />
              </Stack>
            </CardContent>
          </Card>

          {/* resource tables */}
          <Grid container spacing={1.5}>
            {RESOURCES.map((r, idx) => {
              const Icon = ICONS[r];
              const color = COLORS[r];
              const rows = data?.[r] || [];
              const cols = rows[0] ? Object.keys(rows[0].data || {}).filter((k) => !["createdAt", "updatedAt"].includes(k)).slice(0, 4) : [];
              return (
                <Grid item xs={12} md={6} key={r}>
                  <Card sx={{ borderRadius: R, border: `1px solid ${color}30`, borderTop: `3px solid ${color}`, boxShadow: `0 4px 14px ${color}10`, height: "100%", transition: smooth, "&:hover": { boxShadow: `0 10px 24px ${color}22` }, ...enter(260 + idx * 60) }}>
                    <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box sx={{ width: 28, height: 28, borderRadius: R, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}16`, color }}><Icon sx={{ fontSize: 16 }} /></Box>
                          <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1e293b" }}>{LABELS[r]}</Typography>
                          <Chip size="small" label={rows.length} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R, bgcolor: `${color}16`, color }} />
                        </Stack>
                        <Button size="small" endIcon={<ArrowForwardIcon sx={{ fontSize: 13 }} />} onClick={() => navigate(`/school/hostel/${r === "assign-fee" ? "assign-fee" : r === "room-type" ? "room-type" : r}`)}
                          sx={{ textTransform: "none", fontSize: 10.5, fontWeight: 600, color, minWidth: 0, borderRadius: R, "&:hover": { bgcolor: `${color}12` } }}>
                          Open
                        </Button>
                      </Stack>
                      {rows.length ? (
                        <Box sx={{ maxHeight: 260, overflow: "auto", border: `1px solid ${color}1f`, borderRadius: R }}>
                          <Table size="small" stickyHeader>
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ fontSize: 9.5, fontWeight: 700, color, bgcolor: `${color}10`, textTransform: "uppercase" }}>#</TableCell>
                                {(cols.length ? cols : ["name"]).slice(0, 4).map((c) => (
                                  <TableCell key={c} sx={{ fontSize: 9.5, fontWeight: 700, color, bgcolor: `${color}10`, textTransform: "uppercase" }}>{c}</TableCell>
                                ))}
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {rows.slice(0, 15).map((row, i) => (
                                <TableRow key={row._id || i} sx={{ transition: "background-color .15s", "&:hover": { bgcolor: `${color}0a` }, "& td": { fontSize: 11, borderBottom: "1px solid #f1f5f9" } }}>
                                  <TableCell sx={{ color, fontWeight: 700, width: 30 }}>{i + 1}</TableCell>
                                  {(cols.length ? cols : ["name"]).slice(0, 4).map((c) => (
                                    <TableCell key={c} sx={{ color: "#334155", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                      {String(val(row, [c]) ?? "-")}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      ) : (
                        <Typography sx={{ fontSize: 11, color: "#94a3b8", py: 3, textAlign: "center" }}>No records yet</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          <Divider sx={{ borderColor: "#e2e8f0", my: 2 }} />
          <Typography sx={{ fontSize: 10, color: "#94a3b8", textAlign: "center" }}>
            Hostel Dashboard · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </Typography>
        </>
      )}
    </Box>
  );
}