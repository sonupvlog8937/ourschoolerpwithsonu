import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Card, CardContent, Chip, CircularProgress, Divider, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import VerifiedIcon from "@mui/icons-material/Verified";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import { fetchMyProfileEntries } from "../../../state/studentProfileSlice";

const statusColor = { Verified: "success", Submitted: "warning", "Sent Back": "info", Rejected: "error", Active: "success", Pending: "warning" };
const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);

export default function MyProfile() {
  const dispatch = useDispatch();
  const entries = useSelector((s) => s.studentProfile.byResource["entry:mine"] || []);
  const events = useSelector((s) => s.studentProfile.byResource["event-master:mine"] || []);
  const loading = useSelector((s) => s.studentProfile.loading);

  useEffect(() => {
    dispatch(fetchMyProfileEntries("entry"));
    dispatch(fetchMyProfileEntries("event-master"));
  }, [dispatch]);

  const stats = useMemo(() => ({
    total: entries.length,
    verified: entries.filter((e) => e.status === "Verified").length,
    pending: entries.filter((e) => ["Submitted", "Sent Back", "Pending"].includes(e.status || "Submitted")).length,
    events: events.length,
  }), [entries, events]);

  if (loading["entry"] && !entries.length) return <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#1e293b", mb: 0.5 }}>My Profile</Typography>
      <Typography sx={{ fontSize: 12.5, color: "#64748b", mb: 2 }}>Aapki profile entries, events aur verification status</Typography>

      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {[
          ["Total Entries", stats.total, EmojiEventsIcon, "#4f46e5"],
          ["Verified", stats.verified, VerifiedIcon, "#16a34a"],
          ["Pending Review", stats.pending, HourglassTopIcon, "#f59e0b"],
          ["Events", stats.events, EmojiEventsIcon, "#0ea5e9"],
        ].map(([label, value, Icon, color], i) => (
          <Grid item xs={6} sm={3} key={label}>
            <Card sx={{ borderRadius: "10px", border: `1px solid ${color}22`, ...{ animation: `fadeUp .4s ${i * 60}ms backwards` } }}>
              <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.6 } }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 32, height: 32, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: `${color}14`, color }}><Icon sx={{ fontSize: 17 }} /></Box>
                  <Box>
                    <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{label}</Typography>
                    <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#1e293b" }}>{value}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)" }}>
        <CardContent sx={{ p: 2 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b", mb: 1.5 }}>My Entries</Typography>
          {entries.length ? (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {["Event / Activity", "Pillar", "Date", "Status", "Remark"].map((h) => (
                      <TableCell key={h} sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {entries.map((r) => {
                    const d = r.data || {};
                    const status = r.status || "Submitted";
                    return (
                      <TableRow key={r._id} sx={{ "& td": { fontSize: 11.5, borderBottom: "1px solid #f1f5f9" } }}>
                        <TableCell sx={{ fontWeight: 600, color: "#1e293b" }}>{d.eventName || d.title || d.activity || "-"}</TableCell>
                        <TableCell>{d.pillar || d.category || "-"}</TableCell>
                        <TableCell>{d.date ? new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : (r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN") : "-")}</TableCell>
                        <TableCell><Chip size="small" label={cap(status)} color={statusColor[status] || "default"} sx={{ fontSize: 10, height: 20, fontWeight: 700 }} /></TableCell>
                        <TableCell sx={{ color: "#64748b", maxWidth: 200 }}>{d.reviewRemark || "-"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <Typography sx={{ fontSize: 12, color: "#94a3b8", py: 3, textAlign: "center" }}>Abhi koi entry nahi hai</Typography>
          )}
        </CardContent>
      </Card>

      {events.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Card sx={{ borderRadius: "10px", border: "1px solid rgba(148,163,184,.18)" }}>
            <CardContent sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#1e293b", mb: 1.5 }}>My Events</Typography>
              <Stack spacing={0.8}>
                {events.map((e) => {
                  const d = e.data || {};
                  return (
                    <Stack key={e._id} direction="row" alignItems="center" spacing={1} sx={{ py: 0.5, borderBottom: "1px solid #f1f5f9" }}>
                      <EmojiEventsIcon sx={{ fontSize: 16, color: "#0ea5e9" }} />
                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1e293b", flex: 1 }}>{d.title || d.eventName || "Event"}</Typography>
                      <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>{d.date ? new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}</Typography>
                      <Chip size="small" label={cap(e.status || "Active")} color={statusColor[e.status] || "default"} sx={{ fontSize: 10, height: 18 }} />
                    </Stack>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}
