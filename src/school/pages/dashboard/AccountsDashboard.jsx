import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Grid,
  Typography,
  CircularProgress,
  Button,
  LinearProgress,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Receipt,
  BarChart,
  Warning,
  CheckCircle,
  Percent,
  Refresh,
  ArrowForward,
  Payments,
  AccountBalanceWallet,
} from "@mui/icons-material";

// Redux actions
import {
  fetchAccountsDashboard,
  fetchFeeCollectionTrends,
  fetchRecentTransactions,
  fetchBankBalances,
  fetchIncomeExpenseData,
} from "../../../state/accountsDashboardSlice";

/* ---------- Design tokens ---------- */
const R = "3px"; // poore page ka radius (kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#1e293b";
const MUTED = "#64748b";

const GRADIENTS = [
  ["#34d399", "#059669"],
  ["#60a5fa", "#4f46e5"],
  ["#a78bfa", "#db2777"],
  ["#fb7185", "#f97316"],
  ["#fbbf24", "#f59e0b"],
  ["#22d3ee", "#0284c7"],
];

const EASE = "cubic-bezier(.22,1,.36,1)";
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const grow = keyframes`
  from { transform: scaleY(0); }
  to   { transform: scaleY(1); }
`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };

// staggered entrance (chhota delay, taaki page bhaari na lage)
const reveal = (i = 0) => ({
  animation: `${fadeUp} .4s ${EASE} both`,
  animationDelay: `${Math.min(i * 45, 400)}ms`,
  ...NO_MOTION,
});

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const panelSx = (color = "#4f46e5") => ({
  bgcolor: "#fff",
  border: `1px solid ${LINE}`,
  borderTop: `3px solid ${color}`,
  borderRadius: R,
  p: 1.8,
});

const PERIODS = [
  ["Today", "today"],
  ["Last 7 Days", "last7Days"],
  ["This Month", "thisMonth"],
  ["Last 6 Months", "last6Months"],
  ["This Session", "thisSession"],
];

/* ---------- Helpers ---------- */
const formatCurrency = (amount) => {
  const n = Number(amount) || 0;
  const a = Math.abs(n);
  if (a >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (a >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (a >= 1000) return `₹${(n / 1000).toFixed(1)} K`;
  return `₹${Math.round(n)}`;
};

// Number that counts up smoothly
function AnimatedValue({ value }) {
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
  return <>{formatCurrency(n)}</>;
}

/**
 * Accounts Dashboard Component
 * Shows financial overview and fee management
 */
export default function AccountsDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state
  const {
    todayCollection,
    thisWeekCollection,
    thisMonthCollection,
    totalPending,
    collectionSummary,
    bankBalances,
    feeCollectionTrends,
    recentTransactions,
    income,
    expense,
    balance,
    loading,
    trendsLoading,
    transactionsLoading,
    bankBalancesLoading,
    incomeExpenseLoading,
  } = useSelector((state) => state.accountsDashboard);

  const loadAll = useCallback(() => {
    dispatch(fetchAccountsDashboard());
    dispatch(fetchFeeCollectionTrends(12));
    dispatch(fetchRecentTransactions(5));
    dispatch(fetchBankBalances());
    dispatch(fetchIncomeExpenseData());
  }, [dispatch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const anyLoading = loading || trendsLoading || transactionsLoading || bankBalancesLoading || incomeExpenseLoading;

  const stats = [
    { icon: <CheckCircle />, label: "Today's collection", value: todayCollection, g: GRADIENTS[0] },
    { icon: <TrendingUp />, label: "This week", value: thisWeekCollection, g: GRADIENTS[1] },
    { icon: <BarChart />, label: "This month", value: thisMonthCollection, g: GRADIENTS[2] },
    { icon: <Warning />, label: "Total pending", value: totalPending, g: GRADIENTS[3] },
  ];

  const flows = [
    { title: "Income", icon: <TrendingUp />, data: income, color: "#10b981", bg: "linear-gradient(160deg,#ecfdf5,#fff 70%)" },
    { title: "Expense", icon: <TrendingDown />, data: expense, color: "#ef4444", bg: "linear-gradient(160deg,#fef2f2,#fff 70%)" },
    { title: "Balance", icon: <AccountBalance />, data: balance, color: "#f59e0b", bg: "linear-gradient(160deg,#fffbeb,#fff 70%)" },
  ];

  const quickActions = [
    { label: "Collect fee", color: "#10b981", icon: <Receipt />, onClick: () => navigate("/school/fee-collection") },
    { label: "Fee rebate report", color: "#ef4444", icon: <Percent />, onClick: () => navigate("/school/reports/fee-rebate") },
    { label: "Balance report", color: "#f59e0b", icon: <AccountBalance />, onClick: () => navigate("/school/reports/fee-balance") },
    { label: "Term-wise report", color: "#3b82f6", icon: <BarChart />, onClick: () => navigate("/school/reports/termwise-fee-collected") },
    { label: "Top dues", color: "#f43f5e", icon: <Warning />, onClick: () => navigate("/school/reports/student-more-balance") },
    { label: "Class-wise fee", color: "#8b5cf6", icon: <TrendingUp />, onClick: () => navigate("/school/reports/classwise-balance-summary") },
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.2 },
        fontSize: 12,
        background:
          "radial-gradient(800px 380px at 0% 0%, rgba(99,102,241,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(244,81,44,.10), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(16,185,129,.09), transparent 60%), #f4f6fb",
      }}
    >
      {/* Header */}
      <Box sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderRadius: R, overflow: "hidden", mb: 1.8, ...reveal(0) }}>
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#f4512c,#f59e0b,#10b981,#4f46e5,#db2777)" }} />
        {anyLoading && <LinearProgress sx={{ height: 2 }} />}
        <Box sx={{ p: 1.5, display: "flex", flexWrap: "wrap", gap: 1.2, justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography
              sx={{
                fontSize: { xs: 16, md: 18 },
                fontWeight: 800,
                letterSpacing: "-0.01em",
                background: "linear-gradient(90deg,#4f46e5,#db2777,#f97316)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                width: "fit-content",
              }}
            >
              Accounts &amp; finance
            </Typography>
            <Typography sx={{ fontSize: 11, color: MUTED }}>Fee collection, income-expense aur bank balance ek jagah</Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              size="small"
              startIcon={<Refresh sx={{ fontSize: "15px !important" }} />}
              onClick={loadAll}
              disabled={anyLoading}
              sx={{
                textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: R, px: 1.4,
                color: "#4f46e5", bgcolor: tint("#4f46e5", 0.1), "&:hover": { bgcolor: tint("#4f46e5", 0.2) },
              }}
            >
              {anyLoading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<BarChart sx={{ fontSize: "15px !important" }} />}
              onClick={() => navigate("/school/reports/fee-collected")}
              sx={{
                borderColor: "#f43f5e", color: "#f43f5e", textTransform: "none", fontSize: 11.5, fontWeight: 700,
                borderRadius: R, px: 1.4, transition: `all .2s ${EASE}`,
                "&:hover": { borderColor: "#e11d48", bgcolor: "#fff1f2" },
              }}
            >
              View reports
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Receipt sx={{ fontSize: "15px !important" }} />}
              onClick={() => navigate("/school/fee-collection")}
              sx={{
                background: "linear-gradient(135deg,#10b981,#0d9488)",
                boxShadow: "none", textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: R, px: 1.6,
                transition: `all .2s ${EASE}`,
                "&:hover": { boxShadow: "0 4px 12px rgba(16,185,129,.4)", transform: "translateY(-1px)" },
              }}
            >
              Collect fee
            </Button>
          </Box>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
          <CircularProgress size={28} sx={{ color: "#6366f1" }} />
        </Box>
      ) : (
        <>
          {/* Overview Stats */}
          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            {stats.map((s, i) => (
              <Grid item xs={6} md={3} key={s.label} sx={reveal(i + 1)}>
                <StatCard {...s} />
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={1.5}>
            {/* Left Column */}
            <Grid item xs={12} md={8}>
              {/* Income / Expense / Balance */}
              <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
                {flows.map((f, i) => (
                  <Grid item xs={12} sm={4} key={f.title} sx={reveal(i + 5)}>
                    <Box sx={{ ...panelSx(f.color), background: f.bg, height: "100%" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.4 }}>
                        <Box
                          sx={{
                            width: 24, height: 24, borderRadius: R, bgcolor: f.color, color: "#fff",
                            display: "grid", placeItems: "center", "& svg": { fontSize: 15 },
                          }}
                        >
                          {f.icon}
                        </Box>
                        <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: f.color }}>{f.title}</Typography>
                      </Box>

                      {incomeExpenseLoading ? (
                        <CircularProgress size={20} sx={{ color: f.color }} />
                      ) : (
                        PERIODS.map(([label, key]) => (
                          <IncomeExpenseRow
                            key={key}
                            label={label}
                            cashAmount={f.data?.[key]?.cash}
                            bankAmount={f.data?.[key]?.bank}
                            total={f.data?.[key]?.total}
                          />
                        ))
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {/* Bank Balances */}
              <Box sx={{ ...panelSx("#6366f1"), mb: 1.5, ...reveal(8) }}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "space-between", alignItems: "center", mb: 1.4 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>Balance by bank head</Typography>
                  <Box
                    sx={{
                      px: 1.2, py: 0.4, borderRadius: R, color: "#fff", fontSize: 11, fontWeight: 700,
                      background: "linear-gradient(135deg,#6366f1,#ec4899)",
                    }}
                  >
                    Total balance: {formatCurrency(bankBalances?.totalBalance)}
                  </Box>
                </Box>

                {bankBalancesLoading ? (
                  <CircularProgress size={22} sx={{ color: "#6366f1" }} />
                ) : (
                  <>
                    {bankBalances?.pettyCash?.map((cash, idx) => (
                      <BalanceRow key={`c${idx}`} icon={<Payments />} title={cash.name} sub="Cash in hand" amount={cash.balance} g={GRADIENTS[idx % 6]} />
                    ))}

                    {bankBalances?.pettyCash?.length > 0 && bankBalances?.banks?.length > 0 && (
                      <Box sx={{ borderTop: `1px dashed ${LINE}`, my: 0.8 }} />
                    )}

                    {bankBalances?.banks?.map((bank, idx) => (
                      <BalanceRow key={`b${idx}`} icon={<AccountBalanceWallet />} title={bank.name} sub={bank.accountNumber} amount={bank.balance} g={GRADIENTS[(idx + 1) % 6]} />
                    ))}
                    <Button
                      size="small"
                      endIcon={<ArrowForward sx={{ fontSize: "13px !important" }} />}
                      onClick={() => navigate("/school/accounts/account-head")}
                      sx={{ mt: 1, textTransform: "none", color: "#6366f1", fontSize: 11, fontWeight: 700, borderRadius: R }}
                    >
                      Manage bank accounts
                    </Button>
                  </>
                )}
              </Box>

              {/* Fee Collection Trend */}
              <Box sx={{ ...panelSx("#db2777"), ...reveal(9) }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, mb: 1.4, color: TEXT }}>Fee collection trend</Typography>
                {trendsLoading ? (
                  <CircularProgress size={22} sx={{ color: "#6366f1" }} />
                ) : Array.isArray(feeCollectionTrends) && feeCollectionTrends.length > 0 ? (
                  <TrendChart data={feeCollectionTrends} />
                ) : (
                  <Box sx={{ textAlign: "center", py: 4, color: "#94a3b8" }}>
                    <BarChart sx={{ fontSize: 30, mb: 0.5, opacity: 0.6 }} />
                    <Typography sx={{ fontSize: 11.5 }}>Abhi koi trend data nahi hai</Typography>
                  </Box>
                )}
              </Box>
            </Grid>

            {/* Right Column */}
            <Grid item xs={12} md={4}>
              {/* Collection Summary */}
              <Box sx={{ ...panelSx("#8b5cf6"), mb: 1.5, ...reveal(6) }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, mb: 1.5, color: TEXT }}>Collection summary</Typography>

                <SummaryItem icon={<CheckCircle />} label="Quarterly collection" value={formatCurrency(collectionSummary?.quarterlyCollection)} color="#10b981" />
                <SummaryItem icon={<AccountBalance />} label="Yearly collection" value={formatCurrency(collectionSummary?.yearlyCollection)} color="#3b82f6" />
                <SummaryItem icon={<Warning />} label="Pending fees" value={`${collectionSummary?.pendingStudents ?? 0} students`} color="#f59e0b" />
                <SummaryItem icon={<Percent />} label="Collection rate" value={`${collectionSummary?.collectionRate ?? 0}%`} color="#8b5cf6" />

                <LinearProgress
                  variant="determinate"
                  value={Math.min(Number(collectionSummary?.collectionRate) || 0, 100)}
                  sx={{
                    mt: 0.5,
                    height: 7,
                    borderRadius: "2px",
                    bgcolor: "#ede9fe",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: "2px",
                      background: "linear-gradient(90deg,#8b5cf6,#ec4899,#f97316)",
                      transition: `transform 1s ${EASE}`,
                    },
                  }}
                />
              </Box>

              {/* Recent Transactions */}
              <Box sx={{ ...panelSx("#10b981"), mb: 1.5, ...reveal(7) }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.2 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>Recent transactions</Typography>
                  <Button
                    size="small"
                    endIcon={<ArrowForward sx={{ fontSize: "12px !important" }} />}
                    onClick={() => navigate("/school/reports/fee-collected")}
                    sx={{ textTransform: "none", color: "#f43f5e", fontSize: 11, fontWeight: 700, borderRadius: R, minHeight: 24 }}
                  >
                    View all
                  </Button>
                </Box>

                {transactionsLoading ? (
                  <CircularProgress size={22} sx={{ color: "#6366f1" }} />
                ) : recentTransactions?.length > 0 ? (
                  recentTransactions.map((txn, idx) => {
                    const g = GRADIENTS[idx % 6];
                    return (
                      <Box
                        key={idx}
                        sx={{
                          display: "flex", alignItems: "center", gap: 1, p: 0.8, mb: 0.5,
                          borderLeft: `3px solid ${g[1]}`, borderRadius: "2px", bgcolor: tint(g[1], 0.04),
                          transition: `background .2s ${EASE}`,
                          "&:hover": { bgcolor: tint(g[1], 0.1) },
                        }}
                      >
                        <Box
                          sx={{
                            width: 28, height: 28, borderRadius: R, color: "#fff", fontWeight: 700, fontSize: 12,
                            display: "grid", placeItems: "center", flexShrink: 0,
                            background: `linear-gradient(135deg,${g[0]},${g[1]})`,
                          }}
                        >
                          {(txn.studentName || "?").charAt(0).toUpperCase()}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 700, fontSize: 12, color: TEXT }}>{txn.studentName}</Typography>
                          <Typography noWrap sx={{ fontSize: 10.5, color: MUTED }}>
                            {txn.feeType} • {new Date(txn.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 800, fontSize: 12, color: "#10b981" }}>
                          +₹{Number(txn.amount || 0).toLocaleString("en-IN")}
                        </Typography>
                      </Box>
                    );
                  })
                ) : (
                  <Typography sx={{ fontSize: 11.5, color: "#94a3b8", textAlign: "center", py: 3 }}>
                    Abhi koi recent transaction nahi hai
                  </Typography>
                )}
              </Box>

              {/* Quick Actions */}
              <Box sx={{ ...panelSx("#f59e0b"), ...reveal(8) }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, mb: 1.2, color: TEXT }}>Quick actions</Typography>
                <Grid container spacing={1}>
                  {quickActions.map((a) => (
                    <Grid item xs={6} key={a.label}>
                      <QuickActionButton {...a} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}

/* ---------- Helper Components ---------- */
function StatCard({ icon, label, value, g }) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        borderRadius: R,
        p: 1.5,
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 18px ${g[1]}55` },
        ...NO_MOTION,
      }}
    >
      {/* decorative diagonal shapes (circle ki jagah) */}
      <Box sx={{ position: "absolute", top: -20, right: -14, width: 70, height: 70, bgcolor: "rgba(255,255,255,.14)", transform: "rotate(30deg)", borderRadius: "4px" }} />
      <Box sx={{ position: "absolute", bottom: -26, right: 30, width: 46, height: 46, bgcolor: "rgba(255,255,255,.09)", transform: "rotate(30deg)", borderRadius: "3px" }} />
      <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.2 }}>
        <Box
          sx={{
            width: 32, height: 32, borderRadius: R, bgcolor: "rgba(255,255,255,.22)",
            display: "grid", placeItems: "center", flexShrink: 0, "& svg": { fontSize: 18 },
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 600, opacity: 0.92 }} noWrap>{label}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.01em", lineHeight: 1.15 }}>
            <AnimatedValue value={value} />
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function SummaryItem({ icon, label, value, color }) {
  return (
    <Box
      sx={{
        display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.1, p: 0.7,
        borderLeft: `3px solid ${color}`, bgcolor: tint(color, 0.05), borderRadius: "2px",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 24, height: 24, borderRadius: R, display: "grid", placeItems: "center",
            color, bgcolor: tint(color, 0.16), "& svg": { fontSize: 15 },
          }}
        >
          {icon}
        </Box>
        <Typography sx={{ fontSize: 11.5, color: MUTED, fontWeight: 500 }}>{label}</Typography>
      </Box>
      <Typography sx={{ fontSize: 12, fontWeight: 800, color }}>{value}</Typography>
    </Box>
  );
}

function QuickActionButton({ label, color, icon, onClick }) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      sx={{
        p: 1.1,
        textAlign: "center",
        borderRadius: R,
        cursor: "pointer",
        color,
        background: tint(color, 0.1),
        border: `1px solid ${tint(color, 0.22)}`,
        transition: `all .2s ${EASE}`,
        "& svg": { fontSize: 18, mb: 0.3 },
        "&:hover, &:focus-visible": {
          outline: "none",
          transform: "translateY(-2px)",
          color: "#fff",
          background: color,
          boxShadow: `0 6px 14px ${tint(color, 0.4)}`,
        },
        "&:active": { transform: "scale(.97)" },
        ...NO_MOTION,
      }}
    >
      {icon}
      <Typography sx={{ fontSize: 11, fontWeight: 700, color: "inherit", lineHeight: 1.3 }}>{label}</Typography>
    </Box>
  );
}

function IncomeExpenseRow({ label, cashAmount, bankAmount, total }) {
  return (
    <Box sx={{ mb: 1, pb: 1, borderBottom: `1px dashed ${LINE}`, "&:last-of-type": { borderBottom: "none", mb: 0, pb: 0 } }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography sx={{ fontSize: 10.5, color: MUTED, fontWeight: 500 }}>{label}</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: TEXT }}>{formatCurrency(total)}</Typography>
      </Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.6, mt: 0.3 }}>
        <Box sx={{ px: 0.7, borderRadius: "2px", bgcolor: "#10b9811A", color: "#059669", fontSize: 9.5, fontWeight: 700 }}>
          Cash {formatCurrency(cashAmount)}
        </Box>
        <Box sx={{ px: 0.7, borderRadius: "2px", bgcolor: "#3b82f61A", color: "#2563eb", fontSize: 9.5, fontWeight: 700 }}>
          Bank {formatCurrency(bankAmount)}
        </Box>
      </Box>
    </Box>
  );
}

function BalanceRow({ icon, title, sub, amount, g }) {
  return (
    <Box
      sx={{
        display: "flex", alignItems: "center", gap: 1.2, p: 0.8, mb: 0.5,
        borderLeft: `3px solid ${g[1]}`, borderRadius: "2px", bgcolor: tint(g[1], 0.04),
        transition: `background .2s ${EASE}`,
        "&:hover": { bgcolor: tint(g[1], 0.1) },
      }}
    >
      <Box
        sx={{
          width: 30, height: 30, borderRadius: R, display: "grid", placeItems: "center", color: g[1],
          background: `linear-gradient(135deg,${g[0]}33,${g[1]}33)`, "& svg": { fontSize: 17 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ fontWeight: 700, fontSize: 12, color: TEXT }}>{title}</Typography>
        <Typography noWrap sx={{ fontSize: 10.5, color: MUTED }}>{sub}</Typography>
      </Box>
      <Typography sx={{ fontWeight: 800, fontSize: 13, color: TEXT }}>{formatCurrency(amount)}</Typography>
    </Box>
  );
}

// Simple animated bar chart (no extra library needed)
function TrendChart({ data }) {
  const items = data.map((t) => ({
    label: t.month ?? t.label ?? t.name ?? "",
    value: Number(t.amount ?? t.total ?? t.collected ?? t.collection ?? t.value ?? 0),
  }));
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <Box sx={{ position: "relative", height: 190, pb: 0 }}>
      {/* guide lines */}
      {[0, 25, 50, 75].map((p) => (
        <Box key={p} sx={{ position: "absolute", left: 0, right: 0, bottom: `calc(${p}% * 0.7 + 18px)`, borderTop: `1px dashed ${LINE}` }} />
      ))}
      <Box sx={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 0.8, height: "100%" }}>
        {items.map((it, i) => {
          const [a, b] = GRADIENTS[i % GRADIENTS.length];
          return (
            <Box
              key={i}
              title={`${it.label}: ₹${it.value.toLocaleString("en-IN")}`}
              sx={{ flex: 1, minWidth: 0, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}
            >
              <Typography sx={{ fontSize: 9, color: MUTED, mb: 0.4 }}>{formatCurrency(it.value)}</Typography>
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 28,
                  height: `${Math.max((it.value / max) * 70, 3)}%`,
                  borderRadius: "2px 2px 1px 1px",
                  background: `linear-gradient(180deg,${a},${b})`,
                  transformOrigin: "bottom",
                  animation: `${grow} .7s ${EASE} both`,
                  animationDelay: `${i * 40}ms`,
                  transition: "filter .2s ease",
                  "&:hover": { filter: "brightness(1.12) saturate(1.1)" },
                  ...NO_MOTION,
                }}
              />
              <Typography noWrap sx={{ fontSize: 9, color: "#94a3b8", mt: 0.5, maxWidth: "100%", height: 12 }}>{it.label}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}