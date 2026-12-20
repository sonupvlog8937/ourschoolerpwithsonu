import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Grid,
  Button,
  LinearProgress
} from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  Inventory as InventoryIcon,
  AttachMoney as MoneyIcon,
  ShoppingCart as CartIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  FileDownload as DownloadIcon
} from '@mui/icons-material';
import {
  getInventoryDashboard,
  getLowStockItems,
  getRecentTransactions
} from '../../../state/inventoryDashboardSlice';

/* ---------- Design tokens ---------- */
const R = '3px'; // poore page ka radius (kam rounded)
const LINE = '#e3e8f2';
const TEXT = '#1e293b';
const MUTED = '#64748b';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-6px); }
  to   { opacity: 1; transform: translateX(0); }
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
const NO_MOTION = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
// "backwards" fill so hover transforms keep working after the entrance ends
const enter = (ms = 0) => ({ animation: `${fadeUp} .4s ${EASE} ${Math.min(ms, 400)}ms backwards`, ...NO_MOTION });

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const GRADS = {
  green: ['#34d399', '#059669'],
  blue: ['#60a5fa', '#4f46e5'],
  violet: ['#a78bfa', '#db2777'],
  rose: ['#fb7185', '#f97316'],
  amber: ['#fbbf24', '#f59e0b'],
  red: ['#fb7185', '#e11d48'],
};

const formatCurrency = (amount) => `₹${(Number(amount) || 0).toLocaleString('en-IN')}`;

const AMOUNT_SECTIONS = [
  {
    title: 'Sell amount', icon: TrendingUpIcon, color: '#f59e0b', g: [GRADS.amber[0], '#f97316'], key: 'sellAmount',
    rows: [["Today's sell", 'today'], ['Last week sell', 'lastWeek'], ['Current month sell', 'currentMonth'], ['Last 6 month sell', 'last6Months'], ['Current session sell', 'currentSession']],
  },
  {
    title: 'Received amount', icon: MoneyIcon, color: '#10b981', g: GRADS.green, key: 'receivedAmount',
    rows: [["Today's received", 'today'], ['Last week received', 'lastWeek'], ['Current month received', 'currentMonth'], ['Last 6 month received', 'last6Months'], ['Current session received', 'currentSession']],
  },
  {
    title: 'Purchased amount', icon: CartIcon, color: '#ef4444', g: GRADS.red, key: 'purchaseAmount',
    rows: [["Today's purchase", 'today'], ['Last week purchase', 'lastWeek'], ['Current month purchase', 'currentMonth'], ['Last 6 month purchase', 'last6Months'], ['Current session purchase', 'currentSession']],
  },
];

// label ke saath route bhi yahin rakha hai, taaki click handler simple rahe
const QUICK_ACTIONS = [
  ['New Sale', AddIcon, '#10b981', () => ['/school/inventory/sell']],
  ['New Purchase', AddIcon, '#ef4444', () => ['/school/inventory/purchase', { state: { openCreate: true } }]],
  ['Sell Report', DownloadIcon, '#f59e0b', () => ['/school/reports/sell-summary']],
  ['Purchase Report', DownloadIcon, '#8b5cf6', () => ['/school/reports/purchase-summary']],
  ['Stock Report', DownloadIcon, '#3b82f6', () => ['/school/reports/inventory-stock']],
  ['All Items', InventoryIcon, '#0ea5e9', () => ['/school/inventory/item-category']],
];

/* ---------- Small components (outside main so they don't remount/re-animate) ---------- */

// Number that counts up smoothly
function CountUp({ value, format = (n) => Math.round(n).toLocaleString('en-IN') }) {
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
  return <>{format(n)}</>;
}

function StatCard({ title, value, format, subtitle, icon: Icon, g, delay = 0 }) {
  return (
    <Box
      sx={{
        ...enter(delay),
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        borderRadius: R,
        p: 1.5,
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 18px ${g[1]}55` },
      }}
    >
      <Box sx={{ position: 'absolute', top: -20, right: -14, width: 70, height: 70, bgcolor: 'rgba(255,255,255,.14)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
      <Box sx={{ position: 'absolute', bottom: -26, right: 30, width: 46, height: 46, bgcolor: 'rgba(255,255,255,.09)', transform: 'rotate(30deg)', borderRadius: R }} />
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.2 }}>
        <Box sx={{ width: 34, height: 34, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: R, bgcolor: 'rgba(255,255,255,.22)' }}>
          <Icon sx={{ fontSize: 19 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 11, fontWeight: 600, opacity: 0.95 }}>{title}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.01em' }}>
            <CountUp value={value} format={format} />
          </Typography>
          {subtitle && <Typography noWrap sx={{ fontSize: 10, opacity: 0.85 }}>{subtitle}</Typography>}
        </Box>
      </Box>
    </Box>
  );
}

function AmountRow({ label, value, max, color, index }) {
  const num = Number(value) || 0;
  const pct = max > 0 ? Math.max(0, Math.min((num / max) * 100, 100)) : 0;
  return (
    <Box
      sx={{
        py: 0.9,
        px: 0.8,
        mb: 0.5,
        borderLeft: `3px solid ${color}`,
        bgcolor: tint(color, 0.04),
        borderRadius: '2px',
        animation: `${rowIn} .3s ${EASE} ${index * 45}ms backwards`,
        transition: `background .2s ease`,
        '&:hover': { bgcolor: tint(color, 0.1) },
        ...NO_MOTION,
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography sx={{ fontSize: 11.5, color: MUTED }}>{label}</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: TEXT }}>{formatCurrency(value)}</Typography>
      </Box>
      <Box sx={{ height: 4, mt: 0.7, borderRadius: '1px', bgcolor: tint(color, 0.14), overflow: 'hidden' }}>
        <Box
          sx={{
            height: '100%',
            width: `${pct}%`,
            transformOrigin: 'left',
            background: `linear-gradient(90deg,${color},${tint(color, 0.6)})`,
            animation: `${grow} .9s ${EASE} ${200 + index * 70}ms backwards`,
            ...NO_MOTION,
          }}
        />
      </Box>
    </Box>
  );
}

function AmountCard({ section, data, delay }) {
  const { title, icon: Icon, color, g, rows } = section;
  const values = rows.map(([, k]) => Number(data?.[k]) || 0);
  const max = Math.max(...values, 1);
  return (
    <Box sx={{ ...enter(delay), height: '100%', overflow: 'hidden', bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: R }}>
      <Box
        sx={{
          px: 1.8,
          py: 1.1,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: '#fff',
          background: `linear-gradient(120deg,${g[0]},${g[1]})`,
        }}
      >
        <Box sx={{ width: 26, height: 26, display: 'grid', placeItems: 'center', borderRadius: R, bgcolor: 'rgba(255,255,255,.22)' }}>
          <Icon sx={{ fontSize: 16 }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: 12.5 }}>{title}</Typography>
      </Box>
      <Box sx={{ p: 1.4 }}>
        {rows.map(([label, k], i) => (
          <AmountRow key={k} label={label} value={data?.[k]} max={max} color={color} index={i} />
        ))}
      </Box>
    </Box>
  );
}

const InventoryDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    dashboard,
    lowStockItems,
    recentTransactions,
    loading,
    lowStockLoading,
    transactionsLoading
  } = useSelector((state) => state.inventoryDashboard);

  const { user } = useSelector((state) => state.login);
  let storedSchoolId = null;
  try {
    const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    storedSchoolId = storedUser?.school?._id || storedUser?.schoolId || storedUser?.school || null;
  } catch {}
  const schoolId =
    user?.school?._id ||
    user?.schoolId ||
    user?.school_id ||
    user?.school?.id ||
    (typeof user?.school === 'string' ? user.school : null) ||
    storedSchoolId;

  useEffect(() => {
    if (schoolId) {
      fetchAll();
    }
  }, [schoolId]);

  const fetchAll = () => {
    dispatch(getInventoryDashboard(schoolId));
    dispatch(getLowStockItems({ schoolId, limit: 10 }));
    dispatch(getRecentTransactions({ schoolId, type: 'all', limit: 10 }));
  };

  const d = dashboard || {};

  const headerBtn = (bg, color, hoverBg) => ({
    bgcolor: bg,
    color,
    fontSize: 11.5,
    fontWeight: 700,
    textTransform: 'none',
    borderRadius: R,
    boxShadow: 'none',
    transition: `all .2s ${EASE}`,
    '&:hover': { bgcolor: hoverBg, transform: 'translateY(-1px)', boxShadow: '0 4px 12px rgba(0,0,0,.18)' },
  });

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.2 },
        minHeight: '100vh',
        fontSize: 12,
        background:
          'radial-gradient(800px 380px at 0% 0%, rgba(16,185,129,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(139,92,246,.12), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(245,158,11,.09), transparent 60%), #f4f6fb',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1.5,
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1.8,
          p: 1.8,
          borderRadius: R,
          color: '#fff',
          background: 'linear-gradient(120deg,#0ea5e9 0%,#6366f1 40%,#a855f7 70%,#ec4899 100%)',
          backgroundSize: '200% 200%',
          animation: `${fadeUp} .4s ${EASE} backwards, ${shift} 14s ease infinite`,
          ...NO_MOTION,
        }}
      >
        <Box sx={{ position: 'absolute', top: -34, right: 200, width: 90, height: 90, bgcolor: 'rgba(255,255,255,.12)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
        <Box sx={{ position: 'absolute', bottom: -40, right: -14, width: 100, height: 100, bgcolor: 'rgba(255,255,255,.10)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, letterSpacing: '-0.01em' }}>
            Inventory &amp; stock
          </Typography>
          <Typography sx={{ fontSize: 11.5, opacity: 0.92, mt: 0.2 }}>
            Sell, purchase aur stock ka poora overview
          </Typography>
        </Box>
        <Box display="flex" gap={1} flexWrap="wrap" sx={{ position: 'relative' }}>
          <Button
            startIcon={<RefreshIcon sx={{ fontSize: '15px !important', transition: `transform .4s ${EASE}` }} />}
            onClick={fetchAll}
            size="small"
            disabled={loading}
            sx={{
              color: '#fff', fontSize: 11.5, fontWeight: 600, textTransform: 'none', borderRadius: R,
              bgcolor: 'rgba(255,255,255,.18)', border: '1px solid rgba(255,255,255,.4)',
              transition: `all .2s ${EASE}`,
              '&:hover': { bgcolor: 'rgba(255,255,255,.3)', transform: 'translateY(-1px)', '& svg': { transform: 'rotate(180deg)' } },
              '&.Mui-disabled': { color: 'rgba(255,255,255,.7)' },
            }}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            startIcon={<AddIcon sx={{ fontSize: '15px !important' }} />}
            size="small"
            onClick={() => navigate('/school/inventory/sell')}
            sx={headerBtn('#fff', '#059669', '#ecfdf5')}
          >
            New sale
          </Button>
          <Button
            startIcon={<AddIcon sx={{ fontSize: '15px !important' }} />}
            size="small"
            onClick={() => navigate('/school/inventory/purchase', { state: { openCreate: true } })}
            sx={headerBtn('#fff', '#e11d48', '#fff1f2')}
          >
            New purchase
          </Button>
        </Box>
      </Box>

      {loading && (
        <LinearProgress
          sx={{
            mb: 1.5, height: 4, borderRadius: '2px', bgcolor: '#e2e8f0',
            '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg,#6366f1,#ec4899,#f97316)', borderRadius: '2px' },
          }}
        />
      )}

      {/* Top Stats */}
      <Grid container spacing={1.2} mb={1.8}>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Customer balance"
            value={d.customerBalance}
            format={(n) => formatCurrency(Math.round(n))}
            subtitle="Outstanding balance"
            icon={MoneyIcon}
            g={GRADS.green}
            delay={40}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Stock value"
            value={d.stockValue}
            format={(n) => `₹${(n / 1000).toFixed(1)} K`}
            subtitle="Total inventory value"
            icon={InventoryIcon}
            g={GRADS.blue}
            delay={80}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Supplier balance"
            value={d.supplierBalance}
            format={(n) => formatCurrency(Math.round(n))}
            subtitle="Pending payments"
            icon={CartIcon}
            g={GRADS.violet}
            delay={120}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Active items"
            value={d.activeItems}
            subtitle="Items in inventory"
            icon={TrendingUpIcon}
            g={GRADS.rose}
            delay={160}
          />
        </Grid>
      </Grid>

      {/* Sell, Received, Purchase Amounts */}
      <Grid container spacing={1.2} mb={1.8}>
        {AMOUNT_SECTIONS.map((section, i) => (
          <Grid item xs={12} md={4} key={section.key}>
            <AmountCard section={section} data={d[section.key]} delay={200 + i * 50} />
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ ...enter(360), bgcolor: '#fff', border: `1px solid ${LINE}`, borderTop: '3px solid #6366f1', borderRadius: R, p: 1.8 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.4 }}>
          <Box sx={{ width: 4, height: 14, borderRadius: '1px', background: 'linear-gradient(180deg,#6366f1,#ec4899)' }} />
          <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>Quick actions</Typography>
        </Box>
        <Grid container spacing={1}>
          {QUICK_ACTIONS.map(([label, Icon, color, getRoute]) => (
            <Grid item xs={6} sm={4} md={2} key={label}>
              <Button
                fullWidth
                startIcon={<Icon sx={{ fontSize: '16px !important' }} />}
                onClick={() => {
                  const [path, opts] = getRoute();
                  navigate(path, opts);
                }}
                sx={{
                  py: 0.9,
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: R,
                  color,
                  bgcolor: tint(color, 0.08),
                  border: `1px solid ${tint(color, 0.25)}`,
                  transition: `all .2s ${EASE}`,
                  '&:hover': {
                    color: '#fff',
                    bgcolor: color,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 6px 14px ${tint(color, 0.4)}`,
                  },
                  '&:active': { transform: 'scale(.97)' },
                }}
              >
                {label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default InventoryDashboard;