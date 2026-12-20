import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box, Button, CircularProgress, Grid, LinearProgress, Stack, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ViewListIcon from "@mui/icons-material/ViewList";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { fetchLibraryDashboard } from "../../../state/libraryDashboardSlice";

/* ---------- Design tokens ---------- */
const R = "3px"; // poore page ka radius (kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#17233b";
const MUTED = "#64748b";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const grow = keyframes`
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
`;
const shift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
// "backwards" fill so hover transforms keep working after the entrance ends
const enter = (ms = 0) => ({ animation: `${fadeUp} .4s ${EASE} ${Math.min(ms, 400)}ms backwards`, ...NO_MOTION });

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const statCards = [
  { key: "totalBooks", label: "Total books", icon: MenuBookIcon, g: ["#34d399", "#059669"] },
  { key: "issuedBooks", label: "Books issued", icon: AssignmentReturnIcon, g: ["#60a5fa", "#4f46e5"] },
  { key: "returnedBooks", label: "Books returned", icon: AssignmentReturnIcon, g: ["#a78bfa", "#db2777"] },
  { key: "availableBooks", label: "Available books", icon: Inventory2Icon, g: ["#fb7185", "#f97316"] },
];

const overview = [
  ["totalBooks", "Total books in library", MenuBookIcon, "#16b981"],
  ["issuedBooks", "Currently issued", AssignmentReturnIcon, "#1597e5"],
  ["returnedBooks", "Total returned", AssignmentReturnIcon, "#7042bb"],
  ["availableBooks", "Available for issue", Inventory2Icon, "#f59e0b"],
];

/* ---------- Helpers ---------- */
// Number that counts up smoothly
function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    let raf;
    let start;
    const step = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / 800, 1);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{Math.round(n).toLocaleString("en-IN")}</>;
}

function StatCard({ label, value, icon: Icon, g, delay }) {
  return (
    <Box
      sx={{
        ...enter(delay),
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        borderRadius: R,
        p: 1.5,
        height: "100%",
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 18px ${g[1]}55` },
      }}
    >
      <Box sx={{ position: "absolute", top: -20, right: -14, width: 70, height: 70, bgcolor: "rgba(255,255,255,.14)", transform: "rotate(30deg)", borderRadius: "4px" }} />
      <Box sx={{ position: "absolute", bottom: -26, right: 30, width: 46, height: 46, bgcolor: "rgba(255,255,255,.09)", transform: "rotate(30deg)", borderRadius: R }} />
      <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.3 }}>
        <Box sx={{ width: 38, height: 38, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: R, bgcolor: "rgba(255,255,255,.22)" }}>
          <Icon sx={{ fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 11, opacity: 0.95, fontWeight: 600 }}>{label}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.01em" }}>
            <CountUp value={value} />
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function Panel({ icon: Icon, color, title, delay, children }) {
  return (
    <Box sx={{ ...enter(delay), height: "100%", overflow: "hidden", bgcolor: "#fff", border: `1px solid ${LINE}`, borderTop: `3px solid ${color}`, borderRadius: R }}>
      <Box sx={{ px: 1.8, py: 1.1, display: "flex", alignItems: "center", gap: 1, borderBottom: `1px solid ${LINE}`, background: `linear-gradient(90deg,${tint(color, 0.09)},transparent)` }}>
        <Box sx={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: R, bgcolor: tint(color, 0.16), color }}>
          <Icon sx={{ fontSize: 15 }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>{title}</Typography>
      </Box>
      <Box sx={{ p: 1.6 }}>{children}</Box>
    </Box>
  );
}

export default function LibraryDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state) => state.libraryDashboard);

  const load = () => dispatch(fetchLibraryDashboard());
  useEffect(() => { dispatch(fetchLibraryDashboard()); }, [dispatch]);

  const dashboard = data || {};
  const total = Number(dashboard.totalBooks) || 0;
  const actions = [
    ["Issue a book", "Student ya staff ko book issue karein", AddIcon, "#16a34a", "/school/library/issue-logs"],
    ["Issue log", "Issue aur return hui saari books dekhein", ViewListIcon, "#1597e5", "/school/library/issue-logs"],
    ["Book database", "Library ki saari books manage karein", MenuBookIcon, "#7042bb", "/school/library/book-list"],
    ["Library report", "Report banayein aur download karein", AssessmentIcon, "#f97316", "/school/library/book-list"],
  ];

  if (loading && !data) {
    return (
      <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} sx={{ color: "#16b981" }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.2 },
        fontSize: 12,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        background:
          "radial-gradient(800px 380px at 0% 0%, rgba(16,185,129,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(99,102,241,.12), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(249,115,22,.09), transparent 60%), #f4f6fb",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          mb: 1.8,
          borderRadius: R,
          color: "#fff",
          background: "linear-gradient(120deg,#10b981 0%,#0ea5e9 45%,#6366f1 80%,#a855f7 100%)",
          backgroundSize: "200% 200%",
          animation: `${fadeUp} .4s ${EASE} backwards, ${shift} 14s ease infinite`,
          ...NO_MOTION,
        }}
      >
        <Box sx={{ position: "absolute", top: -34, right: 140, width: 90, height: 90, bgcolor: "rgba(255,255,255,.12)", transform: "rotate(30deg)", borderRadius: "4px" }} />
        <Box sx={{ position: "absolute", bottom: -40, right: -14, width: 100, height: 100, bgcolor: "rgba(255,255,255,.10)", transform: "rotate(30deg)", borderRadius: "4px" }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          gap={1.5}
          sx={{ position: "relative", p: 1.8 }}
        >
          <Box>
            <Button
              startIcon={<ArrowBackIcon sx={{ fontSize: "14px !important" }} />}
              onClick={() => navigate("/school")}
              sx={{
                p: 0, mb: 0.6, minWidth: 0, color: "rgba(255,255,255,.9)", textTransform: "none", fontSize: 11.5,
                "& .MuiButton-startIcon": { transition: `transform .2s ${EASE}` },
                "&:hover": { bgcolor: "transparent", color: "#fff", "& .MuiButton-startIcon": { transform: "translateX(-3px)" } },
              }}
            >
              Back to dashboard
            </Button>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, letterSpacing: "-0.01em" }}>
              Library management
            </Typography>
            <Typography sx={{ mt: 0.2, fontSize: 11.5, opacity: 0.92 }}>Books, issue aur return ka overview</Typography>
          </Box>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button
              size="small"
              startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}
              onClick={load}
              disabled={loading}
              sx={{
                color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 11.5, borderRadius: R,
                bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)",
                transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "rgba(255,255,255,.3)", transform: "translateY(-1px)" },
                "&.Mui-disabled": { color: "rgba(255,255,255,.7)" },
              }}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              size="small"
              startIcon={<MenuBookIcon sx={{ fontSize: "15px !important" }} />}
              onClick={() => navigate("/school/library/book-list")}
              sx={{
                color: "#fff", textTransform: "none", fontWeight: 700, fontSize: 11.5, borderRadius: R,
                bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)",
                transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "rgba(255,255,255,.3)", transform: "translateY(-1px)" },
              }}
            >
              View books
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon sx={{ fontSize: "15px !important" }} />}
              onClick={() => navigate("/school/library/issue-logs")}
              sx={{
                bgcolor: "#fff", color: "#059669", textTransform: "none", fontWeight: 700, fontSize: 11.5, borderRadius: R, boxShadow: "none",
                transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "#ecfdf5", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.18)" },
              }}
            >
              Issue book
            </Button>
          </Stack>
        </Stack>
        {loading && <LinearProgress sx={{ height: 2, bgcolor: "rgba(255,255,255,.25)", "& .MuiLinearProgress-bar": { bgcolor: "#fff" } }} />}
      </Box>

      {error && (
        <Box sx={{ mb: 1.5, px: 1.5, py: 0.9, borderRadius: R, borderLeft: "3px solid #dc2626", bgcolor: "#ef44441A", color: "#dc2626", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
          <span>{error}</span>
          <Button size="small" onClick={load} sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700, color: "#dc2626", borderRadius: R, minHeight: 24 }}>
            Retry
          </Button>
        </Box>
      )}

      {/* Stat cards */}
      <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
        {statCards.map(({ key, ...rest }, i) => (
          <Grid item xs={6} md={3} key={key}>
            <StatCard {...rest} value={dashboard[key] || 0} delay={40 + i * 40} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={1.5}>
        {/* Overview */}
        <Grid item xs={12} md={8}>
          <Panel icon={AssessmentIcon} color="#6366f1" title="Library overview" delay={220}>
            {overview.map(([key, label, Icon, color], i) => {
              const value = Number(dashboard[key]) || 0;
              const pct = total > 0 ? Math.min((value / total) * 100, 100) : 0;
              return (
                <Box
                  key={key}
                  sx={{
                    display: "flex", alignItems: "center", gap: 1.3, p: 1.2, mb: 1, borderRadius: R,
                    bgcolor: tint(color, 0.05), border: `1px solid ${tint(color, 0.14)}`, borderLeft: `3px solid ${color}`,
                    transition: `background .2s ease, transform .2s ${EASE}`,
                    "&:hover": { bgcolor: tint(color, 0.1), transform: "translateX(2px)" },
                    "&:last-of-type": { mb: 0 },
                  }}
                >
                  <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: R, bgcolor: tint(color, 0.16), color, flexShrink: 0 }}>
                    <Icon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
                      <Typography sx={{ fontSize: 11.5, color: MUTED }}>{label}</Typography>
                      <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.8 }}>
                        {key !== "totalBooks" && (
                          <Typography sx={{ fontSize: 10, color: MUTED }}>{pct.toFixed(0)}%</Typography>
                        )}
                        <Typography sx={{ fontWeight: 800, fontSize: 13.5, color }}>
                          <CountUp value={value} />
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ height: 5, mt: 0.8, borderRadius: "1px", bgcolor: tint(color, 0.16), overflow: "hidden" }}>
                      <Box
                        sx={{
                          height: "100%", width: `${pct}%`, transformOrigin: "left",
                          background: `linear-gradient(90deg,${color},${tint(color, 0.6)})`,
                          animation: `${grow} .9s ${EASE} ${250 + i * 80}ms backwards`, ...NO_MOTION,
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Panel>
        </Grid>

        {/* Quick actions */}
        <Grid item xs={12} md={4}>
          <Panel icon={ViewListIcon} color="#f97316" title="Quick actions" delay={280}>
            {actions.map(([title, description, Icon, color, to]) => (
              <Button
                key={title}
                onClick={() => navigate(to)}
                fullWidth
                sx={{
                  justifyContent: "flex-start", textAlign: "left", p: 1, mb: 0.8, borderRadius: R, textTransform: "none",
                  color: TEXT, bgcolor: tint(color, 0.05), border: `1px solid ${tint(color, 0.2)}`, borderLeft: `3px solid ${color}`,
                  transition: `all .2s ${EASE}`,
                  "&:last-of-type": { mb: 0 },
                  "& .qa-icon": { transition: `all .2s ${EASE}` },
                  "& .qa-go": { ml: "auto", fontSize: 14, opacity: 0.5, transition: `all .2s ${EASE}` },
                  "&:hover": {
                    bgcolor: color, color: "#fff", transform: "translateY(-1px)", boxShadow: `0 6px 14px ${tint(color, 0.4)}`,
                    "& .qa-icon": { bgcolor: "rgba(255,255,255,.25)", color: "#fff" },
                    "& .qa-sub": { color: "rgba(255,255,255,.88)" },
                    "& .qa-go": { opacity: 1, transform: "translateX(2px)" },
                  },
                }}
              >
                <Box className="qa-icon" sx={{ width: 32, height: 32, mr: 1.2, display: "grid", placeItems: "center", borderRadius: R, bgcolor: tint(color, 0.16), color, flexShrink: 0 }}>
                  <Icon sx={{ fontSize: 17 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: "inherit" }}>{title}</Typography>
                  <Typography className="qa-sub" sx={{ fontSize: 10.5, color: "#718096", transition: "color .2s ease" }}>{description}</Typography>
                </Box>
                <ArrowForwardIcon className="qa-go" />
              </Button>
            ))}
          </Panel>
        </Grid>
      </Grid>
    </Box>
  );
}