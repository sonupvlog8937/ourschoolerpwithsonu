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

const fadeUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;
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
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2, ...enter(0) }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#1e293b" }}>Hostel Dashboard</Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>Hostel occupancy, rooms, room types & fee assignments</Typography>
        </Box>
        <Button size="small" startIcon={<RefreshIcon />} onClick={load} disabled={loading}
          sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: "6px", color: "#0d9488", border: "1px solid #0d948840", "&:hover": { bgcolor: "#0d94880f" } }}>
          Refresh
        </Button>
      </Stack>

      {loading && !data ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>
      ) : (
        <>
          <Grid container spacing={1.2} sx={{ mb: 2.5 }}>
            <Grid item xs={6} sm={4} md={2}><KPI label="Hostels" value={num(stats.hostels)} icon={HotelIcon} color="#0d9488" delay={50} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Room Types" value={num(stats.roomTypes)} icon={CategoryIcon} color="#7c3aed" delay={80} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Total Rooms" value={num(stats.rooms)} icon={MeetingRoomIcon} color="#2563eb" delay={110} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Occupied" value={num(stats.occupied)} icon={HotelIcon} color="#e11d48" sub={`${occupancy}% occupancy`} delay={140} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Vacant" value={num(stats.vacancy)} icon={MeetingRoomIcon} color="#16a34a" delay={170} /></Grid>
            <Grid item xs={6} sm={4} md={2}><KPI label="Fee Assigned" value={num(stats.feeAssignments)} icon={PaymentsIcon} color="#f59e0b" sub={stats.capacity ? `${num(stats.capacity)} beds` : ""} delay={200} /></Grid>
          </Grid>

          {/* occupancy bar */}
          <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)", boxShadow: "0 6px 20px rgba(15,23,42,.05)", mb: 2.5, ...enter(230) }}>
            <CardContent sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b", mb: 1.5 }}>Overall Occupancy</Typography>
              <Box sx={{ height: 12, borderRadius: 6, bgcolor: "#e2e8f0", overflow: "hidden", mb: 1 }}>
                <Box sx={{ height: "100%", width: `${occupancy}%`, borderRadius: 6, background: "linear-gradient(90deg,#0d9488,#7c3aed)", transition: `width 1s ${EASE}` }} />
              </Box>
              <Stack direction="row" spacing={1}>
                <Chip size="small" label={`Occupied: ${stats.occupied}`} sx={{ fontSize: 10.5, bgcolor: "#fef2f2", color: "#dc2626" }} />
                <Chip size="small" label={`Vacant: ${stats.vacancy}`} sx={{ fontSize: 10.5, bgcolor: "#f0fdf4", color: "#16a34a" }} />
                <Chip size="small" label={`Total: ${stats.rooms}`} sx={{ fontSize: 10.5, bgcolor: "#eef2ff", color: "#4f46e5" }} />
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
                  <Card sx={{ borderRadius: "10px", border: `1px solid ${color}22`, boxShadow: `0 6px 20px ${color}0d`, height: "100%", ...enter(260 + idx * 60) }}>
                    <CardContent sx={{ p: 2 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box sx={{ width: 30, height: 30, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}><Icon sx={{ fontSize: 16 }} /></Box>
                          <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b" }}>{LABELS[r]}</Typography>
                          <Chip size="small" label={rows.length} sx={{ fontSize: 10, fontWeight: 700, bgcolor: `${color}12`, color }} />
                        </Stack>
                        <Button size="small" endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />} onClick={() => navigate(`/school/hostel/${r === "assign-fee" ? "assign-fee" : r === "room-type" ? "room-type" : r}`)}
                          sx={{ textTransform: "none", fontSize: 10.5, fontWeight: 600, color, minWidth: 0 }}>
                          Open
                        </Button>
                      </Stack>
                      {rows.length ? (
                        <Box sx={{ maxHeight: 260, overflow: "auto" }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ fontSize: 9.5, fontWeight: 700, color, textTransform: "uppercase" }}>#</TableCell>
                                {(cols.length ? cols : ["name"]).slice(0, 4).map((c) => (
                                  <TableCell key={c} sx={{ fontSize: 9.5, fontWeight: 700, color, textTransform: "uppercase" }}>{c}</TableCell>
                                ))}
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {rows.slice(0, 15).map((row, i) => (
                                <TableRow key={row._id || i} sx={{ "& td": { fontSize: 11, borderBottom: "1px solid #f1f5f9" } }}>
                                  <TableCell sx={{ color: "#94a3b8", width: 30 }}>{i + 1}</TableCell>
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
