import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  DescriptionOutlined as DocEmptyIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Sensors as LiveIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearOnlineClassNotice, fetchOnlineClass } from "../../../state/onlineClassSlice";

const BRAND = "#059669";
const BRAND_DARK = "#047857";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "live-dashboard";

const TINTS = [
  { bg: "#eef2ff", fg: "#4338ca", bd: "#c7d2fe", solid: "#4f46e5" },
  { bg: "#ecfdf5", fg: "#047857", bd: "#a7f3d0", solid: "#0d9488" },
  { bg: "#fffbeb", fg: "#b45309", bd: "#fde68a", solid: "#f59e0b" },
  { bg: "#fff1f2", fg: "#be123c", bd: "#fecdd3", solid: "#e11d48" },
  { bg: "#f5f3ff", fg: "#6d28d9", bd: "#ddd6fe", solid: "#7c3aed" },
  { bg: "#f0f9ff", fg: "#0369a1", bd: "#bae6fd", solid: "#0284c7" },
];

const tintFor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
};

const formatUpdatedTime = (isoString) => {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toLocaleTimeString("en-US");
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const formatTimeShort = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
};

function Tag({ text, tint }) {
  if (!text) return null;
  const t = tint || tintFor(text);
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 0.9,
        py: 0.15,
        fontSize: "11.5px",
        fontWeight: 500,
        lineHeight: 1.6,
        borderRadius: RADIUS,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Box>
  );
}

function StatTile({ label, value, color, bg }) {
  return (
    <Box
      sx={{
        flex: "1 1 120px",
        minWidth: 110,
        px: 1.5,
        py: 1,
        borderRadius: RADIUS,
        backgroundColor: bg,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <Typography sx={{ fontSize: "11px", color: MUTED }}>{label}</Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.25 }}>{value}</Typography>
    </Box>
  );
}

const pulseSx = {
  width: 7,
  height: 7,
  borderRadius: "50%",
  backgroundColor: "#16a34a",
  animation: "livePulse 1.6s ease-out infinite",
  "@keyframes livePulse": {
    "0%": { boxShadow: "0 0 0 0 rgba(22, 163, 74, 0.55)" },
    "100%": { boxShadow: "0 0 0 7px rgba(22, 163, 74, 0)" },
  },
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
};

export default function LiveDashboard() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    summaryByResource = {},
    loading = false,
    error = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = recordsByResource[RESOURCE] || [];
  const summary = summaryByResource[RESOURCE] || {};

  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    const timer = setInterval(() => {
      dispatch(fetchOnlineClass(RESOURCE));
    }, 30000);
    return () => clearInterval(timer);
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((record) => {
      const d = record.data || {};
      return (
        String(d.className || "").toLowerCase().includes(q) ||
        String(d.subjectName || "").toLowerCase().includes(q) ||
        String(d.meetingName || "").toLowerCase().includes(q)
      );
    });
  }, [records, search]);

  const liveCount = summary.liveCount ?? filteredRecords.length;
  const activeNowCount = summary.activeNowCount ?? filteredRecords.length;
  const updatedLabel = formatUpdatedTime(summary.updatedAt);

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.25}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  display: "grid",
                  placeItems: "center",
                  color: "#ffffff",
                  borderRadius: RADIUS,
                  background: "linear-gradient(135deg, #16a34a, #16a34acc)",
                }}
              >
                <LiveIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 700, color: INK, lineHeight: 1.25 }}>
                  Live classes
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: MUTED }}>
                  Classes running right now. Refreshes every 30 seconds.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={0.75}>
              <Typography sx={{ fontSize: "11.5px", color: "#94a3b8" }}>
                {`Updated ${updatedLabel}`}
              </Typography>
              <Tooltip title="Refresh now">
                <span>
                  <IconButton
                    size="small"
                    onClick={() => dispatch(fetchOnlineClass(RESOURCE))}
                    disabled={loading}
                    aria-label="Refresh"
                    sx={{
                      borderRadius: RADIUS,
                      border: "1px solid #e2e8f0",
                      color: MUTED,
                      "&:hover": { color: "#4f46e5", backgroundColor: "#eef2ff", borderColor: "#c7d2fe" },
                    }}
                  >
                    <RefreshIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Summary */}
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.25} sx={{ mb: 2 }}>
            <StatTile label="Live" value={liveCount} color="#16a34a" bg="#f0fdf4" />
            <StatTile label="Active now" value={activeNowCount} color="#0284c7" bg="#f0f9ff" />
            <StatTile label="Showing" value={filteredRecords.length} color="#7c3aed" bg="#f5f3ff" />
          </Stack>

          {/* Search Bar */}
          <TextField
            size="small"
            placeholder="Search by class, subject or meeting name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              width: { xs: "100%", sm: 320 },
              mb: 2.5,
              "& .MuiOutlinedInput-root": {
                borderRadius: RADIUS,
                fontSize: "12.5px",
                backgroundColor: "#ffffff",
                transition: "box-shadow .15s ease",
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(239, 90, 41, 0.12)" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BRAND },
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                </InputAdornment>
              ),
            }}
          />

          {/* Body */}
          {loading && records.length === 0 ? (
            <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
              <CircularProgress size={26} sx={{ color: BRAND }} />
            </Box>
          ) : filteredRecords.length === 0 ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <Stack alignItems="center" spacing={0.75}>
                <DocEmptyIcon sx={{ fontSize: 44, color: "#c7d2fe" }} />
                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: INK }}>
                  {search.trim() ? "No class matches your search" : "No class is running right now"}
                </Typography>
                <Typography sx={{ fontSize: "12px", color: MUTED }}>
                  {search.trim()
                    ? "Try a different class, subject or meeting name."
                    : "Live classes will show up here as soon as they start."}
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Grid container spacing={1.5}>
              {filteredRecords.map((record) => {
                const d = record.data || {};
                const tint = tintFor(d.className || d.meetingName);
                const coordinatorText =
                  Array.isArray(d.coordinatorNames) && d.coordinatorNames.length
                    ? d.coordinatorNames.join(", ")
                    : "-";
                const sectionText =
                  Array.isArray(d.sectionNames) && d.sectionNames.length
                    ? d.sectionNames.join(", ")
                    : "";

                return (
                  <Grid item xs={12} sm={6} md={4} key={record._id}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: "4px",
                        borderColor: "#e2e8f0",
                        borderTop: `3px solid ${tint.solid}`,
                        transition: "box-shadow .18s ease, transform .18s ease",
                        "&:hover": {
                          boxShadow: "0 6px 18px rgba(15, 23, 42, 0.09)",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      <CardContent
                        sx={{ p: 1.75, flex: 1, display: "flex", flexDirection: "column", "&:last-child": { pb: 1.75 } }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.75}
                            sx={{
                              px: 0.9,
                              py: 0.2,
                              borderRadius: RADIUS,
                              backgroundColor: "#f0fdf4",
                              border: "1px solid #bbf7d0",
                            }}
                          >
                            <Box sx={pulseSx} />
                            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#15803d", lineHeight: 1.6 }}>
                              Live
                            </Typography>
                          </Stack>
                          <Typography sx={{ fontSize: "11.5px", color: MUTED }}>
                            {`${formatTimeShort(d.startDateTime)} - ${formatTimeShort(d.endDateTime)}`}
                          </Typography>
                        </Stack>

                        <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: INK, mb: 0.75 }}>
                          {d.meetingName || "-"}
                        </Typography>

                        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.6} sx={{ mb: 1 }}>
                          <Tag text={d.className} tint={TINTS[0]} />
                          {sectionText && <Tag text={`Sec ${sectionText}`} tint={TINTS[2]} />}
                          <Tag text={d.subjectName} tint={TINTS[1]} />
                        </Stack>

                        <Typography sx={{ fontSize: "12px", color: MUTED, mb: 1.5, flex: 1 }}>
                          {`Coordinator: ${coordinatorText}`}
                        </Typography>

                        {d.meetingLink && (
                          <Button
                            fullWidth
                            variant="contained"
                            size="small"
                            endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                            component="a"
                            href={d.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              backgroundImage: "linear-gradient(135deg, #059669 0%, #0284c7 100%)",
                              "&:hover": { backgroundImage: "linear-gradient(135deg, #047857 0%, #0369a1 100%)", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(5,150,105,0.28)" },
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: "12.5px",
                              borderRadius: RADIUS,
                              boxShadow: "none",
                              transition: "background-color .15s ease",
                            }}
                          >
                            Join class
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}