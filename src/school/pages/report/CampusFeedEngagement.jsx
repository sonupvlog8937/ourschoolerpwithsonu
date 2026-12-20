import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from "@mui/material";
import {
  CalendarTodayOutlined,
  DownloadOutlined,
  InboxOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCampusFeedEngagementError,
  exportCampusFeedEngagementCsv,
  fetchCampusFeedEngagement,
} from "../../../state/campusFeedEngagementSlice";
import { keyframes } from "@mui/material/styles";

/* ---------- UI theme (colourful, compact, low-rounded) ---------- */
const fadeUp = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}`;
const fadeIn = keyframes`from{opacity:0}to{opacity:1}`;
const RAINBOW = "linear-gradient(90deg,#f26522,#f59f00,#37b24d,#1c7ed6,#7048e8,#d6336c)";
const HEAD_BG = "linear-gradient(90deg,#ede9fe 0%,#e0f2fe 35%,#dcfce7 65%,#ffedd5 100%)";
const tableSx = {
  border: "1px solid #e0e7ff",
  borderTop: "3px solid #7048e8",
  borderRadius: "2px",
  overflowX: "auto",
  "& .MuiTableHead-root .MuiTableCell-root": {
    background: HEAD_BG,
    color: "#312e81",
    fontSize: 11,
    fontWeight: 700,
    py: 0.9,
    borderBottom: "2px solid #c7d2fe",
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 11, py: 0.7, borderBottom: "1px solid #eef2ff" },
  "& .MuiTableBody-root .MuiTableRow-root": {
    animation: `${fadeIn} .35s ease both`,
    transition: "background-color .2s ease, box-shadow .2s ease",
  },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": { backgroundColor: "#faf9ff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fffaf5" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": {
    backgroundColor: "#eef2ff !important",
    boxShadow: "inset 3px 0 0 #7048e8",
  },
  "& .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": { color: "#7048e8" },
  "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": { color: "#7048e8 !important" },
};
const cardTopSx = {
  position: "relative",
  overflow: "hidden",
  animation: `${fadeUp} .45s ease both`,
  "&::before": { content: '""', position: "absolute", top: 0, left: 0, right: 0, height: 3, background: RAINBOW },
};
const softBtn = (c) => ({
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: "2px",
  color: c,
  borderColor: c,
  transition: "all .2s ease",
  "&:hover": { backgroundColor: c, color: "#fff", borderColor: c, transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.15)" },
  "&.Mui-disabled": { opacity: 0.5 },
});


const getDefaultRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 29);
  const toLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  return {
    startDate: toLocalDate(start),
    endDate: toLocalDate(end),
  };
};

const KPI_CARDS = [
  { key: "posts", label: "Posts", color: "#1677ff" },
  { key: "likes", label: "Likes", color: "#eb2f96" },
  { key: "comments", label: "Comments", color: "#722ed1" },
  { key: "activeUsers", label: "Active Users", color: "#52c41a" },
  { key: "contributors", label: "Contributors", color: "#fa8c16" },
  { key: "engagementPerPost", label: "Engagement / Post", color: "#13c2c2" },
];

function EmptyTableState({ colSpan }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} align="center" sx={{ py: 5, borderBottom: 0 }}>
        <Stack alignItems="center" spacing={0.75} sx={{ color: "#cbd5e1" }}>
          <InboxOutlined sx={{ fontSize: 38 }} />
          <Typography fontSize={11.5} color="#94a3b8">
            No Data
          </Typography>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

EmptyTableState.propTypes = {
  colSpan: PropTypes.number.isRequired,
};

const UI_ACCENT = "#f26522";
const UPGRADE_SX = {
  animation: "rptFadeUp .35s ease backwards",
  "@keyframes rptFadeUp": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  scrollBehavior: "smooth",
  "& .MuiButton-root": { borderRadius: "2px", fontSize: 11.5, fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-root:active": { transform: "scale(.97)" },
  "& .MuiButton-contained": {
    backgroundImage: `linear-gradient(135deg, ${UI_ACCENT}, #db2777)`,
    boxShadow: "0 2px 6px rgba(0,0,0,.15)",
    "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.22)", filter: "brightness(1.06)" },
    "&.Mui-disabled": { backgroundImage: "none", boxShadow: "none", transform: "none", filter: "none" },
  },
  "& .MuiButton-outlined:hover": { transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.1)" },
  "& .MuiPaper-root, & .MuiCard-root": { borderRadius: "2px", transition: "box-shadow .25s ease" },
  "& .MuiOutlinedInput-root": {
    borderRadius: "2px", fontSize: 11.5, transition: "box-shadow .2s ease, background-color .2s ease",
    "&:hover": { backgroundColor: "#faf5ff" },
    "&.Mui-focused": { backgroundColor: "#fff", boxShadow: `0 0 0 3px ${UI_ACCENT}26` },
  },
  "& .MuiInputBase-input, & .MuiMenuItem-root, & .MuiFormLabel-root": { fontSize: 11.5 },
  "& .MuiChip-root": { borderRadius: "2px", fontWeight: 600 },
  "& .MuiCheckbox-root": { transition: "transform .15s ease", "&:hover": { transform: "scale(1.12)" } },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease, box-shadow .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root:first-of-type": { boxShadow: `inset 3px 0 0 ${UI_ACCENT}` },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even):not(.Mui-selected)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover:not(.Mui-selected)": { backgroundColor: "#eef4ff" },
  "& .MuiTableHead-root .MuiTableCell-root": { position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function CampusFeedEngagement() {
  const dispatch = useDispatch();
  const {
    summary,
    contributorActivity,
    postsByAudience,
    postsByRole,
    dailyTrend,
    loading,
    exporting,
    error,
  } = useSelector((state) => state.campusFeedEngagement);

  const defaults = useMemo(() => getDefaultRange(), []);
  const [startDate, setStartDate] = useState(defaults.startDate);
  const [endDate, setEndDate] = useState(defaults.endDate);

  const [contribSort, setContribSort] = useState({ key: "posts", dir: "desc" });
  const [audienceSortDir, setAudienceSortDir] = useState("desc");
  const invalidDateRange = !startDate || !endDate || startDate > endDate;
  const dateRangeError = !startDate || !endDate
    ? "Choose both a start date and an end date."
    : "Start date must be on or before end date.";

  useEffect(() => {
    if (!startDate || !endDate || invalidDateRange) return;
    dispatch(fetchCampusFeedEngagement({ startDate, endDate }));
  }, [dispatch, startDate, endDate, invalidDateRange]);

  const sortedContributors = useMemo(() => {
    const list = [...(contributorActivity || [])];
    const { key, dir } = contribSort;
    list.sort((a, b) => {
      const av = Number(a[key] || 0);
      const bv = Number(b[key] || 0);
      return dir === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [contributorActivity, contribSort]);

  const sortedAudiences = useMemo(() => {
    const list = [...(postsByAudience || [])];
    list.sort((a, b) =>
      audienceSortDir === "asc" ? a.posts - b.posts : b.posts - a.posts
    );
    return list;
  }, [postsByAudience, audienceSortDir]);

  const handleContribSort = (key) => {
    setContribSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === "desc" ? "asc" : "desc",
    }));
  };

  const hasExportData =
    (summary?.posts || 0) > 0 || (contributorActivity?.length || 0) > 0;
  const handleStartDateChange = (value) => {
    setStartDate(value);
    if (endDate && value > endDate) setEndDate(value);
  };
  const handleEndDateChange = (value) => {
    setEndDate(value);
    if (startDate && value < startDate) setStartDate(value);
  };

  return (
    <Box
      sx={{ ...UPGRADE_SX,
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      <Card
        elevation={0}
        sx={{
          ...cardTopSx,
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            mb={2.5}
          >
            <Typography fontSize={14.5} fontWeight={700} sx={{ background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Campus Feed — Engagement &amp; Usage
            </Typography>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  height: 36,
                  px: 1.25,
                  border: "1px solid #d9d9d9",
                  borderRadius: "2px",
                  bgcolor: "#fff",
                  "&:hover": { borderColor: "#6d28d9" },
                }}
              >
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    fontSize: 11.5,
                    color: "#334155",
                    background: "transparent",
                  }}
                />
                <Typography sx={{ mx: 0.75, color: "#94a3b8", fontSize: 11.5 }}>
                  -
                </Typography>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    fontSize: 11.5,
                    color: "#334155",
                    background: "transparent",
                  }}
                />
                <CalendarTodayOutlined sx={{ fontSize: 14, color: "#94a3b8", ml: 0.75 }} />
              </Box>

              <Button
                variant="outlined"
                size="small"
                disabled={exporting || !hasExportData || invalidDateRange}
                startIcon={
                  exporting ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <DownloadOutlined sx={{ fontSize: 15 }} />
                  )
                }
                onClick={() =>
                  dispatch(exportCampusFeedEngagementCsv({ startDate, endDate }))
                }
                sx={{ ...softBtn("#2b8a3e"), height: 36, px: 1.75 }}
              >
                Export
              </Button>
            </Stack>
          </Stack>
          {invalidDateRange && (
            <Alert severity="warning" sx={{ mb: 2, py: 0 }}>
              {dateRangeError}
            </Alert>
          )}

          {/* KPI Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                lg: "repeat(6, 1fr)",
              },
              gap: 1.75,
              mb: 3,
            }}
          >
            {KPI_CARDS.map((card) => (
              <Box
                key={card.key}
                sx={{
                  border: `1px solid ${card.color}33`,
                  borderTop: `3px solid ${card.color}`,
                  borderRadius: "2px",
                  py: 1.75,
                  px: 1.5,
                  textAlign: "center",
                  background: `linear-gradient(180deg, ${card.color}14 0%, #fff 100%)`,
                  animation: `${fadeUp} .5s ease both`,
                  transition: "transform .2s ease, box-shadow .2s ease",
                  "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 14px ${card.color}33` },
                }}
              >
                {loading ? (
                  <CircularProgress size={20} sx={{ color: card.color, my: 0.75 }} />
                ) : (
                  <Typography
                    fontSize={19}
                    fontWeight={700}
                    sx={{ color: card.color, lineHeight: 1.25 }}
                  >
                    {summary?.[card.key] ?? 0}
                  </Typography>
                )}
                <Typography fontSize={11} color="#64748b" mt={0.5}>
                  {card.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Contributor Activity */}
          <Box mb={3}>
            <Typography fontSize={12} fontWeight={700} color="#312e81" mb={1.25}>
              Contributor Activity
            </Typography>
            <TableContainer sx={tableSx}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Username
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Name
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Role
                    </TableCell>
                    {[
                      { key: "posts", label: "Posts" },
                      { key: "likesRecd", label: "Likes Recd" },
                      { key: "commentsRecd", label: "Comments Recd" },
                      { key: "engagement", label: "Engagement" },
                    ].map((col) => (
                      <TableCell
                        key={col.key}
                        sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}
                      >
                        <TableSortLabel
                          active={contribSort.key === col.key}
                          direction={contribSort.key === col.key ? contribSort.dir : "desc"}
                          onClick={() => handleContribSort(col.key)}
                        >
                          {col.label}
                        </TableSortLabel>
                      </TableCell>
                    ))}
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Last Post
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedContributors.length === 0 ? (
                    <EmptyTableState colSpan={8} />
                  ) : (
                    sortedContributors.map((row) => (
                      <TableRow key={row.authorId || row.username} hover>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.username}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.name}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.role}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.posts}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.likesRecd}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.commentsRecd}</TableCell>
                        <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                          {row.engagement}
                        </TableCell>
                        <TableCell sx={{ fontSize: 11.5, color: "#64748b" }}>
                          {row.lastPost
                            ? new Date(row.lastPost).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* Posts by Grade / Audience & Posts by Role */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2.5,
              mb: 3,
            }}
          >
            {/* Left: Posts by Grade / Audience */}
            <Box>
              <Typography fontSize={12} fontWeight={700} color="#312e81" mb={1.25}>
                Posts by Grade / Audience
              </Typography>
              <TableContainer sx={tableSx}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                        Grade / Audience
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                        <TableSortLabel
                          active
                          direction={audienceSortDir}
                          onClick={() =>
                            setAudienceSortDir((d) => (d === "desc" ? "asc" : "desc"))
                          }
                        >
                          Posts
                        </TableSortLabel>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedAudiences.length === 0 ? (
                      <EmptyTableState colSpan={2} />
                    ) : (
                      sortedAudiences.map((row) => (
                        <TableRow key={row.audience} hover>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.audience}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                            {row.posts}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Right: Posts by Role */}
            <Box>
              <Typography fontSize={12} fontWeight={700} color="#312e81" mb={1.25}>
                Posts by Role
              </Typography>
              <TableContainer sx={tableSx}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                        Role
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                        Posts
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {postsByRole.length === 0 ? (
                      <EmptyTableState colSpan={2} />
                    ) : (
                      postsByRole.map((row) => (
                        <TableRow key={row.role} hover>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.role}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                            {row.posts}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>

          {/* Daily Trend */}
          <Box>
            <Typography fontSize={12} fontWeight={700} color="#312e81" mb={1.25}>
              Daily Trend
            </Typography>
            <TableContainer sx={tableSx}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Date
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Posts
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Likes
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 11, color: "#334155" }}>
                      Comments
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dailyTrend.length === 0 ? (
                    <EmptyTableState colSpan={4} />
                  ) : (
                    dailyTrend.map((row) => (
                      <TableRow key={row.date} hover>
                        <TableCell sx={{ fontSize: 11.5 }}>
                          {new Date(`${row.date}T00:00:00`).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.posts}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.likes}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{row.comments}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearCampusFeedEngagementError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearCampusFeedEngagementError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}