import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { QRCodeSVG } from "qrcode.react";
import { fetchVisitorQrInfo } from "../../../state/activityVisitorsBookSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
function VisitorQrCode() {
  const dispatch = useDispatch();
  const printRef = useRef(null);

  const [qrInfo, setQrInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    dispatch(fetchVisitorQrInfo())
      .unwrap()
      .then((data) => {
        if (mounted) setQrInfo(data || null);
      })
      .catch((err) => {
        if (mounted) setToast({ open: true, severity: "error", text: err || "Unable to load QR info" });
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [dispatch]);

  const rawCheckinUrl = qrInfo?.checkinUrl || "";
  const publicBaseUrl = import.meta.env.VITE_PUBLIC_BASE_URL || "https://apspaibigha.com";
  const checkinUrl = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//i.test(rawCheckinUrl)
    ? rawCheckinUrl.replace(/^https?:\/\/[^/]+/i, publicBaseUrl)
    : rawCheckinUrl;
  const schoolName = qrInfo?.schoolName || "";
  const displayUrl = checkinUrl.replace(/^https?:\/\//, "");

  const handleCopy = async () => {
    if (!checkinUrl) return;
    try {
      await navigator.clipboard.writeText(checkinUrl);
      setToast({ open: true, severity: "success", text: "Check-in URL copied to clipboard" });
    } catch {
      setToast({ open: true, severity: "warning", text: "Copy not supported in this browser" });
    }
  };

  const handlePrintA4 = () => {
    const svgEl = printRef.current?.querySelector("svg");
    const svgMarkup = svgEl ? svgEl.outerHTML : "";
    const win = window.open("", "_blank", "width=850,height=1050");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${schoolName} - Visitor Check-in QR Code</title>
          <style>
            @page { size: A4 portrait; margin: 24mm; }
            body {
              font-family: Arial, Helvetica, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 90vh;
              margin: 0;
              color: #0f172a;
              text-align: center;
            }
            .school { font-size: 28px; font-weight: 800; letter-spacing: 1px; margin-bottom: 6px; }
            .sub { font-size: 13px; letter-spacing: 3px; color: #64748b; margin-bottom: 32px; }
            .qr-box {
              padding: 24px;
              border: 2px solid #e2e8f0;
              border-radius: 18px;
              display: inline-block;
              background: #ffffff;
            }
            .scan { font-size: 22px; font-weight: 700; margin-top: 28px; }
            .hint { font-size: 14px; color: #64748b; margin-top: 6px; }
            .url {
              margin-top: 22px;
              display: inline-block;
              padding: 10px 22px;
              border-radius: 999px;
              border: 1px solid #cbd5e1;
              font-size: 14px;
              color: #334155;
            }
          </style>
        </head>
        <body>
          <div class="school">${schoolName}</div>
          <div class="sub">VISITOR MANAGEMENT</div>
          <div class="qr-box">${svgMarkup}</div>
          <div class="scan">Scan to Check In</div>
          <div class="hint">Point your camera at the QR code above</div>
          <div class="url">${displayUrl}</div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 4 },
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Top Bar */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            mb: 4,
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontSize: { xs: "1rem", md: "1.08rem" },
            }}
          >
            Visitor Check-in QR Code
          </Typography>

          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            disabled={!checkinUrl}
            onClick={handlePrintA4}
            sx={{
              borderRadius: "4px",
              px: 2.5,
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
              "&:hover": { background: "linear-gradient(135deg, #f97316, #ea580c 50%, #db2777)" },
            }}
          >
            Download / Print A4
          </Button>
        </Box>

        {/* Centered QR Poster */}
        {loading ? (
          <Box sx={{ py: 10, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box
            ref={printRef}
            sx={{
              py: { xs: 2, md: 3 },
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                letterSpacing: 1,
                color: "#0f172a",
                mb: 0.5,
                textTransform: "uppercase",
              }}
            >
              {schoolName || "SCHOOL"}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: 2.5,
                color: "#64748b",
                mb: 3.5,
              }}
            >
              VISITOR MANAGEMENT
            </Typography>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "4px",
                border: "2px solid #e2e8f0",
                background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                boxShadow: "0 12px 30px rgba(79, 70, 229, 0.08)",
                mb: 3,
              }}
            >
              {checkinUrl ? (
                <QRCodeSVG value={checkinUrl} size={220} level="M" includeMargin={false} />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  QR URL unavailable
                </Typography>
              )}
            </Paper>

            <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a", mb: 0.5 }}>
              Scan to Check In
            </Typography>

            <Typography variant="body2" sx={{ color: "#64748b", mb: 2.5 }}>
              Point your camera at the QR code above
            </Typography>

            {checkinUrl && (
              <Tooltip title="Click to copy check-in link" arrow>
                <Button
                  variant="outlined"
                  endIcon={<ContentCopyIcon fontSize="small" />}
                  onClick={handleCopy}
                  sx={{
                    borderRadius: "4px",
                    px: 2.75,
                    py: 0.85,
                    textTransform: "none",
                    fontWeight: 600,
                    color: "#334155",
                    borderColor: "#cbd5e1",
                    bgcolor: "#f8fafc",
                    "&:hover": { borderColor: "#6366f1", bgcolor: "#eef2ff" },
                  }}
                >
                  {displayUrl}
                </Button>
              </Tooltip>
            )}
          </Box>
        )}
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function VisitorQrCodePage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <VisitorQrCode {...props} />
    </ThemeProvider>
  );
}
