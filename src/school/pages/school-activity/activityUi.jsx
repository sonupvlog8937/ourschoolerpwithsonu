import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Box, Button, CircularProgress, Chip,
  Stack, TableCell, TableRow, Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import {
  ThemeProvider, alpha, createTheme, keyframes,
} from "@mui/material/styles";

/**
 * Shared UI helpers for the School Activity module pages.
 *
 * Look & feel:
 *  - colourful (multi-colour gradients, tinted chips, coloured row accents)
 *  - smooth animations (page / dialog / row entrance, hover + press effects)
 *  - small fonts, tight corners (3-4px radius)
 *
 * ActivityPage wraps every page in `activityTheme`, so all MUI components
 * inside it (tables, dialogs, inputs, buttons ...) pick up the new style
 * without touching the individual pages.
 */

/* ------------------------------------------------------------------ */
/* Formatters                                                          */
/* ------------------------------------------------------------------ */

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
      })
    : "—";

export const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "—";

export const fmtTime = (d) =>
  d
    ? new Date(d).toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit",
      })
    : "—";

/* ------------------------------------------------------------------ */
/* Palette + animations                                                */
/* ------------------------------------------------------------------ */

export const ACTIVITY_COLORS = {
  indigo: "#4f46e5",
  violet: "#7c3aed",
  pink: "#db2777",
  rose: "#e11d48",
  orange: "#f97316",
  amber: "#f59e0b",
  green: "#16a34a",
  teal: "#0d9488",
  cyan: "#0891b2",
  sky: "#0284c7",
  slate: "#64748b",
};
const C = ACTIVITY_COLORS;

const RADIUS = 4; // px - keep boxes only slightly rounded
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: translateY(14px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;
const shimmer = keyframes`
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
`;

const gradient = (a, b) => `linear-gradient(135deg, ${a}, ${b})`;
const RAINBOW = `linear-gradient(90deg, ${C.indigo}, ${C.violet}, ${C.pink}, ${C.orange}, ${C.teal}, ${C.indigo})`;

// left-accent colours cycled across table rows
const ROW_ACCENTS = [C.indigo, C.pink, C.teal, C.orange, C.violet, C.sky];
const rowAccentStyles = ROW_ACCENTS.reduce((acc, color, i) => {
  acc[`& .MuiTableRow-root:nth-of-type(${ROW_ACCENTS.length}n+${i + 1}) > .MuiTableCell-root:first-of-type`] = {
    boxShadow: `inset 3px 0 0 ${color}`,
  };
  return acc;
}, {});
// stagger the row entrance (first 14 rows)
const rowStagger = Array.from({ length: 14 }).reduce((acc, _, i) => {
  acc[`& .MuiTableRow-root:nth-of-type(${i + 1})`] = {
    animationDelay: `${i * 35}ms`,
  };
  return acc;
}, {});

const containedGradient = (name, a, b) => ({
  [`&.MuiButton-contained${name}`]: {
    background: gradient(a, b),
    boxShadow: `0 2px 6px ${alpha(a, 0.35)}`,
    "&:hover": {
      background: gradient(b, a),
      boxShadow: `0 4px 12px ${alpha(a, 0.45)}`,
    },
    "&.Mui-disabled": {
      background: "#e5e7eb",
      boxShadow: "none",
    },
  },
});

/* ------------------------------------------------------------------ */
/* Theme (scoped to the School Activity pages)                         */
/* ------------------------------------------------------------------ */

export const activityTheme = createTheme({
  shape: { borderRadius: RADIUS },
  palette: {
    primary: { main: C.indigo },
    secondary: { main: C.pink },
    error: { main: C.rose },
    warning: { main: C.amber },
    info: { main: C.sky },
    success: { main: C.green },
    text: { primary: "#1f2937", secondary: "#6b7280" },
  },
  typography: {
    fontFamily: "inherit",
    fontSize: 12.5,
    h6: { fontSize: "1.02rem", fontWeight: 700 },
    body1: { fontSize: "0.82rem" },
    body2: { fontSize: "0.78rem" },
    caption: { fontSize: "0.7rem" },
    button: { fontSize: "0.78rem", fontWeight: 600, textTransform: "none" },
  },
  transitions: { easing: { easeOut: EASE } },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: RADIUS,
          padding: "5px 14px",
          transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}, background .25s ${EASE}`,
          "&:hover": { transform: "translateY(-1px)" },
          "&:active": { transform: "translateY(0) scale(0.97)" },
          ...containedGradient("Error", C.rose, C.orange),
          ...containedGradient("Primary", C.indigo, C.violet),
          ...containedGradient("Secondary", C.pink, C.violet),
          ...containedGradient("Success", C.green, C.teal),
          ...containedGradient("Info", C.sky, C.cyan),
          ...containedGradient("Warning", C.amber, C.orange),
        },
        sizeSmall: { padding: "3px 10px", fontSize: "0.74rem" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS,
          transition: `transform .2s ${EASE}, background-color .2s ease`,
          "&:hover": { transform: "scale(1.12)" },
          "&:active": { transform: "scale(0.94)" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS,
          animation: `${fadeUp} .45s ${EASE} both`,
          transition: `box-shadow .25s ease, transform .25s ${EASE}`,
        },
      },
    },
    MuiCardContent: { styleOverrides: { root: { "&:last-child": { paddingBottom: 16 } } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: RADIUS } } },
    MuiDivider: { styleOverrides: { root: { borderColor: alpha(C.indigo, 0.12) } } },

    /* ---- tables ---- */
    MuiTable: { defaultProps: { size: "small" } },
    MuiTableHead: {
      styleOverrides: {
        root: {
          background: `linear-gradient(90deg, ${C.indigo}, ${C.violet} 55%, ${C.pink})`,
          "& .MuiTableCell-root": { borderBottom: "none" },
        },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          "& .MuiTableRow-root": {
            animation: `${rowIn} .35s ${EASE} both`,
            transition: "background-color .2s ease, box-shadow .2s ease",
          },
          "& .MuiTableRow-root:nth-of-type(even)": { backgroundColor: alpha(C.indigo, 0.025) },
          "& .MuiTableRow-root:hover": {
            backgroundColor: alpha(C.violet, 0.07),
            boxShadow: `0 1px 8px ${alpha(C.violet, 0.12)}`,
          },
          ...rowAccentStyles,
          ...rowStagger,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: "0.78rem",
          padding: "7px 12px",
          borderBottomColor: alpha(C.indigo, 0.08),
        },
        head: {
          color: "#fff",
          fontWeight: 700,
          fontSize: "0.7rem",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          backgroundColor: "transparent",
          whiteSpace: "nowrap",
        },
      },
    },

    /* ---- inputs ---- */
    MuiTextField: { defaultProps: { size: "small" } },
    MuiFormControl: { defaultProps: { size: "small" } },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: "0.8rem" }, shrink: { fontWeight: 600 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          fontSize: "0.8rem",
          borderRadius: RADIUS,
          backgroundColor: "#fff",
          transition: `box-shadow .25s ${EASE}, background-color .25s ease`,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: alpha(C.indigo, 0.25),
            transition: "border-color .25s ease",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.violet },
          "&.Mui-focused": {
            boxShadow: `0 0 0 3px ${alpha(C.indigo, 0.14)}`,
            backgroundColor: alpha(C.indigo, 0.02),
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: "0.8rem",
          minHeight: 32,
          transition: "background-color .2s ease, padding-left .2s ease",
          "&:hover": { backgroundColor: alpha(C.violet, 0.1), paddingLeft: 20 },
          "&.Mui-selected": { backgroundColor: alpha(C.indigo, 0.14) },
        },
      },
    },
    MuiCheckbox: { defaultProps: { size: "small" } },

    /* ---- dialogs / feedback ---- */
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: RADIUS,
          animation: `${popIn} .35s ${EASE} both`,
          borderTop: "4px solid transparent",
          borderImage: `${RAINBOW} 1`,
          overflow: "hidden",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: "0.95rem",
          fontWeight: 700,
          padding: "12px 20px",
          color: C.indigo,
          background: `linear-gradient(90deg, ${alpha(C.indigo, 0.1)}, ${alpha(C.pink, 0.08)})`,
        },
      },
    },
    MuiDialogContent: { styleOverrides: { root: { paddingTop: "16px !important" } } },
    MuiDialogActions: { styleOverrides: { root: { padding: "10px 20px 14px" } } },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "0.7rem",
          borderRadius: 3,
          background: gradient(C.indigo, C.violet),
        },
        arrow: { color: C.indigo },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          fontSize: "0.7rem",
          fontWeight: 600,
          transition: `transform .2s ${EASE}`,
          "&:hover": { transform: "translateY(-1px)" },
        },
      },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: RADIUS, fontSize: "0.78rem" } } },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS,
          transition: `box-shadow .25s ease`,
          "&:before": { display: "none" },
          "&.Mui-expanded": { boxShadow: `0 3px 14px ${alpha(C.indigo, 0.15)}` },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontSize: "0.78rem",
          minHeight: 40,
          transition: "color .25s ease, background-color .25s ease",
          "&:hover": { backgroundColor: alpha(C.violet, 0.06) },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { height: 3, borderRadius: 2, background: RAINBOW, backgroundSize: "200% 100%", animation: `${shimmer} 3s linear infinite` },
      },
    },
  },
});

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

/** Page wrapper: soft multi-colour background + centred card with gradient title. */
export function ActivityPage({ title, subtitle, action, children, maxWidth = 1400 }) {
  return (
    <ThemeProvider theme={activityTheme}>
      <Box
        sx={{
          p: { xs: 1.5, md: 2.5 },
          minHeight: "calc(100vh - 64px)",
          background: `
            radial-gradient(circle at 8% 10%, ${alpha(C.indigo, 0.10)}, transparent 40%),
            radial-gradient(circle at 92% 8%, ${alpha(C.pink, 0.10)}, transparent 38%),
            radial-gradient(circle at 80% 95%, ${alpha(C.teal, 0.10)}, transparent 40%),
            #f5f7fc`,
        }}
      >
        <Box
          sx={{
            maxWidth,
            mx: "auto",
            position: "relative",
            bgcolor: "#fff",
            borderRadius: `${RADIUS}px`,
            boxShadow: `0 6px 28px ${alpha(C.indigo, 0.12)}`,
            overflow: "hidden",
            animation: `${fadeUp} .5s ${EASE} both`,
            "&::before": {
              content: '""',
              display: "block",
              height: 4,
              background: RAINBOW,
              backgroundSize: "200% 100%",
              animation: `${shimmer} 6s linear infinite`,
            },
          }}
        >
          <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ sm: "center" }}
              gap={1.5}
              sx={{
                pb: 1.5,
                mb: 2,
                borderBottom: `1px dashed ${alpha(C.indigo, 0.25)}`,
              }}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    background: `linear-gradient(90deg, ${C.indigo}, ${C.pink})`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    display: "inline-block",
                  }}
                >
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
              {action}
            </Stack>
            {children}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
ActivityPage.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  action: PropTypes.node,
  children: PropTypes.node,
  maxWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

/** Standard "Add" button used in page headers. */
export function AddButton({ label = "Add", onClick, disabled }) {
  return (
    <Button
      variant="contained"
      color="error"
      startIcon={<Add />}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </Button>
  );
}
AddButton.propTypes = {
  label: PropTypes.string,
  onClick: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

/** Filter row container. */
export function FilterBar({ children }) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      alignItems={{ md: "center" }}
      sx={{
        mb: 2,
        p: 1.25,
        flexWrap: "wrap",
        borderRadius: `${RADIUS}px`,
        background: `linear-gradient(90deg, ${alpha(C.indigo, 0.06)}, ${alpha(C.pink, 0.05)}, ${alpha(C.teal, 0.06)})`,
        border: `1px solid ${alpha(C.indigo, 0.12)}`,
        animation: `${fadeUp} .45s ${EASE} .08s both`,
      }}
      useFlexGap
    >
      {children}
    </Stack>
  );
}
FilterBar.propTypes = { children: PropTypes.node };

/* ------------------------------------------------------------------ */
/* Chips                                                               */
/* ------------------------------------------------------------------ */

// Each status gets its own colour (soft tint + dot)
const STATUS_COLORS = {
  Active: C.green,
  Inactive: C.slate,
  Pending: C.amber,
  "In Progress": C.sky,
  Resolved: C.teal,
  Closed: C.slate,
  Open: C.cyan,
  Full: C.orange,
  In: C.green,
  Out: C.slate,
  Issued: C.indigo,
  Approved: C.violet,
  Cancelled: C.rose,
  Returned: C.teal,
  Received: C.sky,
  Sent: C.pink,
  New: C.indigo,
  Admitted: C.green,
  Completed: C.green,
};

export function StatusChip({ status }) {
  if (!status) return <Typography variant="body2">—</Typography>;
  const color = STATUS_COLORS[status] ?? C.slate;
  return (
    <Chip
      size="small"
      label={String(status).replace(/([A-Z])/g, " $1").trim()}
      sx={{
        height: 22,
        fontWeight: 700,
        fontSize: "0.7rem",
        color,
        bgcolor: alpha(color, 0.12),
        border: `1px solid ${alpha(color, 0.3)}`,
        "& .MuiChip-label": { px: 1, display: "flex", alignItems: "center", gap: "6px" },
        "& .MuiChip-label::before": {
          content: '""',
          width: 6,
          height: 6,
          borderRadius: "50%",
          bgcolor: color,
          flexShrink: 0,
        },
      }}
    />
  );
}
StatusChip.propTypes = { status: PropTypes.string };

const PRIORITY_COLORS = {
  Low: { bg: "#ecfeff", fg: "#0e7490" },
  Medium: { bg: "#eef2ff", fg: "#4338ca" },
  High: { bg: "#fff7ed", fg: "#c2410c" },
  Critical: { bg: "#fff1f2", fg: "#be123c" },
};

export function PriorityChip({ priority }) {
  if (!priority) return <Typography variant="body2">—</Typography>;
  const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Low;
  return (
    <Chip
      size="small"
      label={priority}
      sx={{
        height: 22,
        fontWeight: 700,
        fontSize: "0.7rem",
        bgcolor: c.bg,
        color: c.fg,
        border: `1px solid ${alpha(c.fg, 0.28)}`,
      }}
    />
  );
}
PriorityChip.propTypes = { priority: PropTypes.string };

/* ------------------------------------------------------------------ */
/* Table helpers                                                       */
/* ------------------------------------------------------------------ */

/** Loading spinner / "No Data" row helpers for tables. */
export function TableMessageRow({ colSpan, loading, empty, emptyText = "No Data" }) {
  const cellSx = { py: 7, boxShadow: "none !important" };
  if (loading) {
    return (
      <TableRow>
        <TableCell colSpan={colSpan} align="center" sx={cellSx}>
          <CircularProgress size={26} thickness={4} sx={{ color: C.violet }} />
          <Typography variant="caption" display="block" sx={{ mt: 1, color: "text.secondary" }}>
            Loading...
          </Typography>
        </TableCell>
      </TableRow>
    );
  }
  if (empty) {
    return (
      <TableRow>
        <TableCell colSpan={colSpan} align="center" sx={{ ...cellSx, color: "text.secondary" }}>
          {emptyText}
        </TableCell>
      </TableRow>
    );
  }
  return null;
}
TableMessageRow.propTypes = {
  colSpan: PropTypes.number.isRequired,
  loading: PropTypes.bool,
  empty: PropTypes.bool,
  emptyText: PropTypes.string,
};

/* ------------------------------------------------------------------ */
/* Snackbar                                                            */
/* ------------------------------------------------------------------ */

/**
 * Snackbar wired to a slice's error/successMsg.
 * Usage: const snackbar = useActivitySnackbar(error, successMsg, clearMessages);
 *        ... <Snackbar {...snackbar.snackProps} />
 */
export function useActivitySnackbar(error, successMsg, clearMessages) {
  const [open, setOpen] = useState(false);
  const [severity, setSeverity] = useState("success");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (error || successMsg) {
      setSeverity(error ? "error" : "success");
      setMessage(error || successMsg);
      setOpen(true);
    }
  }, [error, successMsg]);

  const handleClose = () => {
    setOpen(false);
    if (clearMessages) clearMessages();
  };

  return {
    snackProps: {
      open,
      autoHideDuration: 3500,
      onClose: handleClose,
      anchorOrigin: { vertical: "top", horizontal: "right" },
      children: (
        <Alert
          onClose={handleClose}
          severity={severity}
          variant="filled"
          sx={{
            width: "100%",
            boxShadow: `0 6px 18px ${alpha(severity === "error" ? C.rose : C.green, 0.35)}`,
            background:
              severity === "error"
                ? gradient(C.rose, C.orange)
                : gradient(C.green, C.teal),
          }}
        >
          {message}
        </Alert>
      ),
    },
  };
}
useActivitySnackbar.propTypes = {
  error: PropTypes.string,
  successMsg: PropTypes.string,
  clearMessages: PropTypes.func,
};
