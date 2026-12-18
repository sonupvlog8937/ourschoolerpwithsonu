import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Add, Delete, Refresh } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { clearAccountNotice, createAccount, deleteAccount, fetchAccount } from "../../../state/accountSlice";

const titles = {
  "payment-requests": "Payment Requests",
  "event-collections": "Event Collections",
  "income-category": "Income Category",
  "expense-category": "Expense Category",
  "account-head": "Account Head",
  income: "Income",
  expenses: "Expenses",
  "income-report": "Income Report",
  "expense-report": "Expense Report",
  "daily-monthly-report": "Daily/Monthly Accounts Report",
  "overall-summary": "Overall Accounts Summary",
  "group-wise-overall": "Group Wise Overall",
};

const fields = {
  "payment-requests": ["title", "requestType", "amount", "status"],
  "event-collections": ["eventName", "amount", "collector", "status"],
  "income-category": ["name", "type", "description", "status"],
  "expense-category": ["name", "type", "description", "status"],
  "account-head": ["name", "category", "description", "status"],
  income: ["title", "category", "amount", "date", "status"],
  expenses: ["title", "category", "amount", "date", "status"],
  "income-report": ["title", "category", "amount", "date", "status"],
  "expense-report": ["title", "category", "amount", "date", "status"],
  "daily-monthly-report": ["month", "totalIncome", "totalExpense", "balance", "status"],
  "overall-summary": ["label", "amount", "type", "status"],
  "group-wise-overall": ["groupName", "amount", "type", "status"],
};

const pretty = (value) => value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());

const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";

// Colorful compact look: small font, low radius
const accountUi = (outer) =>
  createTheme(outer, {
    shape: { borderRadius: 3 },
    palette: { primary: { main: "#4f46e5", light: "#818cf8", dark: "#3730a3" } },
    typography: { body1: { fontSize: "0.8125rem" }, body2: { fontSize: "0.75rem" } },
    components: {
      MuiCard: { styleOverrides: { root: { "&&": { borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" } } } },
      MuiButton: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, borderRadius: 3, textTransform: "none", transition: "all .18s" } },
          containedPrimary: {
            "&&": { backgroundImage: "linear-gradient(90deg, #f05a28, #db2777)" },
            "&&:hover": { filter: "brightness(1.08)" },
            "&&.Mui-disabled": { opacity: 0.6, color: "#fff" },
          },
        },
      },
      MuiOutlinedInput: { styleOverrides: { root: { "&&": { fontSize: 12.5, borderRadius: 3 } } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiTableHead: { styleOverrides: { root: { "&& tr": { backgroundImage: HEADER, backgroundColor: "#4f46e5" } } } },
      MuiTableCell: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, paddingTop: 6, paddingBottom: 6 } },
          head: { "&&": { color: "#fff", backgroundColor: "transparent" }, "&& *": { color: "#fff" } },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "tbody &:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
            "tbody &.MuiTableRow-hover:hover": { backgroundColor: "#fdf2f8" },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { "&&": { borderRadius: 3, fontSize: 11 } } } },
      MuiDialog: { styleOverrides: { paper: { "&&": { borderRadius: 6 } } } },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            "&&": { backgroundImage: HEADER, color: "#fff", fontSize: 14, padding: "10px 16px" },
            "&& .MuiTypography-root, && .MuiIconButton-root": { color: "#fff" },
          },
        },
      },
    },
  });

export default function AccountResource({ fixedResource }) {
  const params = useParams();
  const resource = fixedResource || params.resource || "payment-requests";
  const dispatch = useDispatch();
  const { records, summary, loading, saving, error, success } = useSelector((state) => state.account);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});

  const list = fields[resource] || fields["payment-requests"];

  useEffect(() => {
    dispatch(fetchAccount(resource));
  }, [dispatch, resource]);

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const save = () => {
    dispatch(createAccount({ resource, data: form }));
    setForm({});
    setOpen(false);
  };

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 4 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        <Card sx={{ maxWidth: 1260, mx: "auto" }}>
          <CardContent>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1}>
              <Typography variant="h6" color="error.main" fontWeight={700}>{titles[resource] || "Accounts"}</Typography>
              <Stack direction="row" gap={1}>
                <Button startIcon={<Refresh />} onClick={() => dispatch(fetchAccount(resource))}>Refresh</Button>
                <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Add</Button>
              </Stack>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} gap={2} sx={{ my: 2 }}>
              {Object.entries(summary || {}).map(([key, value]) => (
                <Box key={key} sx={{ flex: 1, p: 1.5, borderRadius: 1, background: "#f7f9fc" }}>
                  <Typography fontSize={12} color="text.secondary">{pretty(key)}</Typography>
                  <Typography fontWeight={700}>{value}</Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ my: 2 }} />

            {loading ? (
              <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    {list.map((field) => (
                      <TableCell key={field}>{pretty(field)}</TableCell>
                    ))}
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.length ? (
                    records.map((record, index) => (
                      <TableRow key={record._id || `${resource}-${index}`}>
                        <TableCell>{index + 1}</TableCell>
                        {list.map((field) => (
                          <TableCell key={`${field}-${record._id || index}`}>
                            {String(record.data?.[field] ?? record[field] ?? "-")}
                          </TableCell>
                        ))}
                        <TableCell>
                          <IconButton color="error" onClick={() => dispatch(deleteAccount({ resource, id: record._id }))}>
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={list.length + 2} align="center" sx={{ py: 8, color: "text.secondary" }}>
                        No {titles[resource] || "account"} records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add {titles[resource] || "Accounts"}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              {list.map((field) => (
                <TextField
                  key={field}
                  label={pretty(field)}
                  value={form[field] || ""}
                  onChange={(event) => handleChange(field, event.target.value)}
                  fullWidth
                  size="small"
                />
              ))}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={() => dispatch(clearAccountNotice())}>
          <Alert severity="error" onClose={() => dispatch(clearAccountNotice())}>{error}</Alert>
        </Snackbar>
        <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => dispatch(clearAccountNotice())}>
          <Alert severity="success" onClose={() => dispatch(clearAccountNotice())}>{success}</Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

AccountResource.propTypes = {
  fixedResource: PropTypes.string,
};