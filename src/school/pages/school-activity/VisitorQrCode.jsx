import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import {
  Box, Button, Card, CardContent, CircularProgress, Dialog,
  DialogActions, DialogContent, DialogTitle, IconButton, Snackbar, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip,
  Typography,
} from "@mui/material";
import { ContentCopy, Logout as LogoutIcon } from "@mui/icons-material";
import { QRCodeSVG } from "qrcode.react";
import {
  fetchVisitorsBook, visitorCheckout, clearMessages,
  selectVisitorsBookState,
} from "../../../state/activityVisitorsBookSlice";
import {
  ActivityPage, StatusChip, TableMessageRow, fmtDateTime, useActivitySnackbar,
} from "./activityUi";

export default function VisitorQrCode() {
  const dispatch = useDispatch();
  const { visitors, loading, submitLoading, error, successMsg } =
    useSelector(selectVisitorsBookState);

  const [qrInfo, setQrInfo] = useState(null);
  const [qrLoading, setQrLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [checkoutRow, setCheckoutRow] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ outTime: "", note: "" });

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const loadQr = useCallback(async () => {
    setQrLoading(true);
    try {
      const res = await axios.get("/api/school-activity/visitors-book/qr");
      setQrInfo(res.data?.data ?? res.data);
    } catch {
      setQrInfo(null);
    } finally {
      setQrLoading(false);
    }
  }, []);

  const loadToday = useCallback(() => {
    dispatch(fetchVisitorsBook({ period: "today", limit: 50 }));
  }, [dispatch]);

  useEffect(() => { loadQr(); loadToday(); }, [loadQr, loadToday]);

  const copyLink = async () => {
    if (!qrInfo?.checkinUrl) return;
    try {
      await navigator.clipboard.writeText(qrInfo.checkinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  const openCheckout = (row) => {
    setCheckoutRow(row);
    setCheckoutForm({ outTime: new Date().toISOString().slice(0, 16), note: "" });
  };

  const handleCheckout = async () => {
    if (!checkoutRow) return;
    const result = await dispatch(visitorCheckout({
      id: checkoutRow._id, action: "checkout", data: checkoutForm,
    }));
    if (!result.error) { setCheckoutRow(null); loadToday(); }
  };

  return (
    <ActivityPage title="Visitor QR Code" subtitle="Share this QR code for visitor self check-in">
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems="flex-start">
        {/* QR card */}
        <Card variant="outlined" sx={{ p: 3, textAlign: "center", minWidth: 280 }}>
          <CardContent>
            {qrLoading ? (
              <Box sx={{ py: 6 }}><CircularProgress size={28} color="error" /></Box>
            ) : qrInfo?.checkinUrl ? (
              <>
                <Typography variant="h6" fontWeight={700} color="error.main">
                  {qrInfo.schoolName || "School"}
                </Typography>
                <Box sx={{ my: 2, display: "inline-block", p: 1.5, bgcolor: "#fff", borderRadius: 1, border: "1px solid #eee" }}>
                  <QRCodeSVG value={qrInfo.checkinUrl} size={200} />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Scan to Check In
                </Typography>
                <Button
                  size="small" variant="outlined" startIcon={<ContentCopy />}
                  onClick={copyLink}
                >
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1, wordBreak: "break-all" }}>
                  {qrInfo.checkinUrl}
                </Typography>
              </>
            ) : (
              <Typography color="text.secondary" sx={{ py: 4 }}>
                QR code is not available yet.
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Today's visitors */}
        <Box sx={{ flex: 1, width: "100%" }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            Today's Visitors
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>In Time</TableCell>
                <TableCell>Out Time</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableMessageRow
                colSpan={9}
                loading={loading && visitors.length === 0}
                empty={!loading && visitors.length === 0}
                emptyText="No visitors today"
              />
              {visitors.map((row, i) => {
                const isIn = (row.status || "In") === "In" && !row.outTime;
                return (
                  <TableRow key={row._id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{row.name || "—"}</TableCell>
                    <TableCell>{row.phone || "—"}</TableCell>
                    <TableCell>{row.visitorType || "—"}</TableCell>
                    <TableCell>{row.purpose || "—"}</TableCell>
                    <TableCell>{fmtDateTime(row.inTime)}</TableCell>
                    <TableCell>{fmtDateTime(row.outTime)}</TableCell>
                    <TableCell><StatusChip status={isIn ? "In" : "Out"} /></TableCell>
                    <TableCell align="right">
                      {isIn && (
                        <Tooltip title="Check Out">
                          <IconButton size="small" color="warning" onClick={() => openCheckout(row)}>
                            <LogoutIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>
      </Stack>

      <Dialog open={!!checkoutRow} onClose={() => setCheckoutRow(null)} fullWidth maxWidth="xs">
        <DialogTitle>Check Out Visitor</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {checkoutRow?.name}
          </Typography>
          <TextField fullWidth size="small" label="Out Time" type="datetime-local"
            slotProps={{ inputLabel: { shrink: true } }}
            value={checkoutForm.outTime}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, outTime: e.target.value })} />
          <TextField fullWidth size="small" label="Note" multiline minRows={2} sx={{ mt: 1.5 }}
            value={checkoutForm.note}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, note: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckoutRow(null)}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleCheckout}
            disabled={submitLoading}>
            Check Out
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
