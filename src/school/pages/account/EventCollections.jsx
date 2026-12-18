import React, { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  Add,
  ArrowBack,
  AssessmentOutlined,
  CheckCircleOutline,
  ContentCopy,
  DeleteOutline,
  DescriptionOutlined,
  FileUploadOutlined,
  FilterAltOutlined,
  GroupsOutlined,
  InboxOutlined,
  LockOpenOutlined,
  LockOutlined,
  MonetizationOnOutlined,
  Search,
  SendOutlined,
  SettingsOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  clearAccountNotice,
  createEventCollection,
  deleteAccount,
  fetchEventCollectionOptions,
  fetchEventCollections,
  updateEventCollectionStatus,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const STATUS_OPTIONS = ["Open", "Closed"];

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return `₹ ${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const initialForm = {
  title: "",
  details: "",
  posterImage: "",
  posterName: "",
  pricingMode: "fixed", // "fixed" | "options" | "custom"
  amount: "",
  amountOptions: [{ label: "", amount: "" }],
  askStudentDetails: true,
  classesOffered: [],
  emailMandatory: false,
  onePaymentPerMobile: false,
  maxPayments: "",
  lastDateTime: "",
  incomeHeadId: "",
  remarks: "",
};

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

export default function EventCollections() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    records,
    summary,
    loading,
    saving,
    error,
    success,
    eventCollectionOptions,
  } = useSelector((state) => state.account);

  const [viewMode, setViewMode] = useState("list"); // "list" | "create"
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState(initialForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedNotice, setCopiedNotice] = useState("");

  useEffect(() => {
    dispatch(fetchEventCollections({}));
    dispatch(fetchEventCollectionOptions());
  }, [dispatch]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    dispatch(fetchEventCollections({ search: searchText.trim(), status: statusFilter }));
  };

  const handleOpenCreate = () => {
    setForm(initialForm);
    setViewMode("create");
  };

  const handleBackToList = () => {
    if (saving) return;
    setViewMode("list");
  };

  const handlePosterUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        posterImage: String(reader.result || ""),
        posterName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleOptionChange = (index, field, value) => {
    setForm((prev) => {
      const updated = prev.amountOptions.map((opt, idx) =>
        idx === index ? { ...opt, [field]: value } : opt
      );
      return { ...prev, amountOptions: updated };
    });
  };

  const addAmountOption = () => {
    setForm((prev) => ({
      ...prev,
      amountOptions: [...prev.amountOptions, { label: "", amount: "" }],
    }));
  };

  const removeAmountOption = (index) => {
    setForm((prev) => ({
      ...prev,
      amountOptions: prev.amountOptions.filter((_, idx) => idx !== index),
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const selectedHead = (eventCollectionOptions?.incomeHeads || []).find(
      (h) => h._id === form.incomeHeadId
    );

    const result = await dispatch(
      createEventCollection({
        title: form.title.trim(),
        details: form.details.trim(),
        posterImage: form.posterImage,
        pricingMode: form.pricingMode,
        amount: form.pricingMode === "fixed" ? Number(form.amount || 0) : 0,
        amountOptions: form.pricingMode === "options" ? form.amountOptions : [],
        askStudentDetails: form.askStudentDetails,
        classesOffered: form.askStudentDetails ? form.classesOffered : [],
        emailMandatory: form.emailMandatory,
        onePaymentPerMobile: form.onePaymentPerMobile,
        maxPayments: form.maxPayments,
        lastDateTime: form.lastDateTime,
        incomeHeadId: form.incomeHeadId,
        incomeHeadName: selectedHead?.name || "",
        remarks: form.remarks.trim(),
      })
    );

    if (createEventCollection.fulfilled.match(result)) {
      setForm(initialForm);
      setViewMode("list");
      dispatch(fetchEventCollections({ search: searchText.trim(), status: statusFilter }));
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = rec.status === "Open" ? "Closed" : "Open";
    await dispatch(updateEventCollectionStatus({ id: rec._id, status: nextStatus }));
    dispatch(fetchEventCollections({ search: searchText.trim(), status: statusFilter }));
  };

  const handleCopyLink = (rec) => {
    const link = `${window.location.origin}${rec.data?.publicLink || `/collect/${rec.data?.collectionCode || rec._id}`}`;
    navigator.clipboard?.writeText(link);
    setCopiedNotice("Collection link copied to clipboard");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteAccount({ resource: "event-collections", id: deleteTarget._id }));
    setDeleteTarget(null);
    dispatch(fetchEventCollections({ search: searchText.trim(), status: statusFilter }));
  };

  const kpi = summary || {};
  const classOptions = eventCollectionOptions?.classes || [];
  const incomeHeads = eventCollectionOptions?.incomeHeads || [];

  const renderAmountSummary = (d) => {
    if (d.pricingMode === "custom") return "Parent enters";
    if (d.pricingMode === "options") {
      const count = d.amountOptions?.length || 0;
      return `${count} option${count === 1 ? "" : "s"}`;
    }
    return formatCurrency(d.amount);
  };

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        {/* Breadcrumb */}
        <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 2, fontSize: 12, color: "text.secondary" }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">
            Home
          </MuiLink>
          <Typography color="text.secondary" fontSize={12}>
            Accounts
          </Typography>
          <Typography color="text.primary" fontWeight={600} fontSize={12}>
            Event Collections
          </Typography>
        </Breadcrumbs>

        {viewMode === "create" ? (
          /* NEW EVENT COLLECTION FORM VIEW */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              {/* Header */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                gap={1.5}
                sx={{ mb: 3 }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <MonetizationOnOutlined sx={{ color: PRIMARY_ORANGE, fontSize: 22 }} />
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ sm: 1.5 }} alignItems={{ sm: "baseline" }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 16, color: PRIMARY_ORANGE }}>
                      New Event Collection
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                      Creates one public link you can share with all parents
                    </Typography>
                  </Stack>
                </Stack>

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
                  onClick={handleBackToList}
                  sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe", fontWeight: 500 }}
                >
                  Back to List
                </Button>
              </Stack>

              <form onSubmit={handleCreateSubmit}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: { xs: 3, md: 4 },
                  }}
                >
                  {/* Left Column: What parents see */}
                  <Stack spacing={2.25} sx={{ pr: { md: 2 }, borderRight: { md: "1px solid #e0e7ff" } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <DescriptionOutlined sx={{ fontSize: 16, color: PRIMARY_ORANGE }} />
                      <Typography sx={{ fontWeight: 600, fontSize: 13, color: PRIMARY_ORANGE }}>
                        What parents see
                      </Typography>
                    </Stack>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        * Title
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        required
                        placeholder="e.g. National Excursion AY 2026-27"
                        value={form.title}
                        onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Details
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Dates, destinations, what the fee covers, last date to pay..."
                        value={form.details}
                        onChange={(e) => setForm((prev) => ({ ...prev, details: e.target.value }))}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Event poster (optional)
                      </Typography>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Button
                          component="label"
                          variant="outlined"
                          size="small"
                          startIcon={<FileUploadOutlined sx={{ fontSize: 16 }} />}
                          sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe" }}
                        >
                          Choose image
                          <input type="file" accept="image/*" hidden onChange={handlePosterUpload} />
                        </Button>
                        {form.posterName ? (
                          <Chip
                            size="small"
                            label={form.posterName}
                            onDelete={() => setForm((prev) => ({ ...prev, posterImage: "", posterName: "" }))}
                          />
                        ) : null}
                      </Stack>
                      <Typography fontSize={12} color="#9ca3af" mt={0.75}>
                        Shown on the public page and in the shareable poster PNG
                      </Typography>
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        How much do parents pay?
                      </Typography>
                      <ButtonGroup size="small" sx={{ flexWrap: "wrap" }}>
                        {[
                          { key: "fixed", label: "One fixed amount" },
                          { key: "options", label: "Multiple options" },
                          { key: "custom", label: "Parent enters amount" },
                        ].map((mode) => {
                          const active = form.pricingMode === mode.key;
                          return (
                            <Button
                              key={mode.key}
                              onClick={() => setForm((prev) => ({ ...prev, pricingMode: mode.key }))}
                              variant={active ? "contained" : "outlined"}
                              sx={{
                                textTransform: "none",
                                fontSize: 12,
                                fontWeight: active ? 600 : 500,
                                backgroundColor: active ? PRIMARY_ORANGE : "#fff",
                                color: active ? "#fff" : "#3730a3",
                                borderColor: active ? PRIMARY_ORANGE : "#c7d2fe",
                                boxShadow: "none",
                                "&:hover": {
                                  backgroundColor: active ? PRIMARY_ORANGE_HOVER : "#f9fafb",
                                  borderColor: active ? PRIMARY_ORANGE_HOVER : "#9ca3af",
                                  boxShadow: "none",
                                },
                              }}
                            >
                              {mode.label}
                            </Button>
                          );
                        })}
                      </ButtonGroup>
                    </Box>

                    {form.pricingMode === "fixed" ? (
                      <Box>
                        <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                          Amount (₹)
                        </Typography>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          placeholder="Enter amount"
                          inputProps={{ min: 1, step: "any" }}
                          value={form.amount}
                          onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <MonetizationOnOutlined sx={{ fontSize: 16, color: "#9ca3af" }} />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Box>
                    ) : null}

                    {form.pricingMode === "options" ? (
                      <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.75}>
                          <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE}>
                            Amount Options
                          </Typography>
                          <Button size="small" startIcon={<Add />} onClick={addAmountOption} sx={{ textTransform: "none" }}>
                            Add Option
                          </Button>
                        </Stack>
                        <Stack spacing={1}>
                          {form.amountOptions.map((opt, idx) => (
                            <Stack key={idx} direction="row" spacing={1} alignItems="center">
                              <TextField
                                size="small"
                                placeholder="Option label (e.g. With Bus)"
                                value={opt.label}
                                onChange={(e) => handleOptionChange(idx, "label", e.target.value)}
                                sx={{ flex: 2 }}
                              />
                              <TextField
                                size="small"
                                type="number"
                                placeholder="Amount"
                                value={opt.amount}
                                onChange={(e) => handleOptionChange(idx, "amount", e.target.value)}
                                sx={{ flex: 1 }}
                              />
                              {form.amountOptions.length > 1 ? (
                                <IconButton size="small" color="error" onClick={() => removeAmountOption(idx)}>
                                  <DeleteOutline fontSize="small" />
                                </IconButton>
                              ) : null}
                            </Stack>
                          ))}
                        </Stack>
                      </Box>
                    ) : null}
                  </Stack>

                  {/* Right Column: Collection settings */}
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <SettingsOutlined sx={{ fontSize: 17, color: PRIMARY_ORANGE }} />
                      <Typography sx={{ fontWeight: 600, fontSize: 13, color: PRIMARY_ORANGE }}>
                        Collection settings
                      </Typography>
                    </Stack>

                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={form.askStudentDetails}
                          onChange={(e) => setForm((prev) => ({ ...prev, askStudentDetails: e.target.checked }))}
                          sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                        />
                      }
                      label={<Typography fontSize={12}>Ask for the student&apos;s name and class</Typography>}
                    />

                    {form.askStudentDetails ? (
                      <Box>
                        <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                          Classes offered in the dropdown
                        </Typography>
                        <Autocomplete
                          multiple
                          options={classOptions}
                          value={form.classesOffered}
                          onChange={(_, val) => setForm((prev) => ({ ...prev, classesOffered: val }))}
                          renderTags={(value, getTagProps) =>
                            value.map((option, index) => (
                              <Chip
                                size="small"
                                label={option}
                                {...getTagProps({ index })}
                                key={option}
                                sx={{ borderRadius: 1, fontSize: 12 }}
                              />
                            ))
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              placeholder={form.classesOffered.length ? "" : "Select classes"}
                              helperText="Leave empty to let parents type the class freely"
                              FormHelperTextProps={{ sx: { mx: 0, color: "#9ca3af", fontSize: 12 } }}
                            />
                          )}
                        />
                      </Box>
                    ) : null}

                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={form.emailMandatory}
                          onChange={(e) => setForm((prev) => ({ ...prev, emailMandatory: e.target.checked }))}
                          sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                        />
                      }
                      label={<Typography fontSize={12}>Email address is mandatory</Typography>}
                    />

                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={form.onePaymentPerMobile}
                          onChange={(e) => setForm((prev) => ({ ...prev, onePaymentPerMobile: e.target.checked }))}
                          sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                        />
                      }
                      label={<Typography fontSize={12}>Allow only one payment per mobile number</Typography>}
                    />

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Close after N payments (optional)
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        placeholder="e.g. 120 seats"
                        inputProps={{ min: 1 }}
                        value={form.maxPayments}
                        onChange={(e) => setForm((prev) => ({ ...prev, maxPayments: e.target.value }))}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Last date &amp; time (optional)
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        type="datetime-local"
                        value={form.lastDateTime}
                        onChange={(e) => setForm((prev) => ({ ...prev, lastDateTime: e.target.value }))}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Post to income head (optional)
                      </Typography>
                      <FormControl fullWidth size="small">
                        <Select
                          displayEmpty
                          value={form.incomeHeadId}
                          onChange={(e) => setForm((prev) => ({ ...prev, incomeHeadId: e.target.value }))}
                          renderValue={(selected) => {
                            if (!selected) {
                              return (
                                <Typography color="#9ca3af" fontSize={12.5}>
                                  Select income head
                                </Typography>
                              );
                            }
                            return incomeHeads.find((h) => h._id === selected)?.name || selected;
                          }}
                        >
                          {incomeHeads.length === 0 ? (
                            <MenuItem disabled value="">
                              <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                                <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                                <Typography fontSize={12.5}>No Data</Typography>
                              </Stack>
                            </MenuItem>
                          ) : (
                            [
                              <MenuItem key="" value="">
                                None
                              </MenuItem>,
                              ...incomeHeads.map((head) => (
                                <MenuItem key={head._id} value={head._id}>
                                  {head.name}
                                </MenuItem>
                              )),
                            ]
                          )}
                        </Select>
                        <FormHelperText sx={{ mx: 0, color: "#9ca3af", fontSize: 12 }}>
                          Paid collections are recorded under this head in Accounts
                        </FormHelperText>
                      </FormControl>
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Remarks (internal)
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        placeholder="Internal notes; not shown to parents."
                        value={form.remarks}
                        onChange={(e) => setForm((prev) => ({ ...prev, remarks: e.target.value }))}
                      />
                    </Box>
                  </Stack>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                  <Button
                    variant="outlined"
                    onClick={handleBackToList}
                    disabled={saving}
                    sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe", px: 2.5 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || !form.title.trim()}
                    startIcon={<SendOutlined sx={{ fontSize: 15 }} />}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      px: 2.5,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    {saving ? "Creating..." : "Create Collection Link"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        ) : (
          /* EVENT COLLECTIONS LIST VIEW */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              {/* Header */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                gap={1.5}
                sx={{ mb: 2.5 }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <GroupsOutlined sx={{ color: PRIMARY_ORANGE, fontSize: 22 }} />
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ sm: 1.5 }} alignItems={{ sm: "baseline" }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 16, color: PRIMARY_ORANGE }}>
                      Event Collections
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                      One public link, many parents — trips, events, donation drives
                    </Typography>
                  </Stack>
                </Stack>

                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/school/accounts/payment-requests")}
                    sx={{
                      height: 36,
                      px: 2,
                      textTransform: "none",
                      fontWeight: 500,
                      fontSize: 12.5,
                      color: "#3730a3",
                      borderColor: "#c7d2fe",
                    }}
                  >
                    Single Requests
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleOpenCreate}
                    sx={{
                      height: 36,
                      px: 2.2,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 12.5,
                      borderRadius: 1,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    New Collection
                  </Button>
                </Stack>
              </Stack>

              {/* 3 KPI Summary Cards */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                  gap: 2,
                  mb: 2.5,
                }}
              >
                {/* Collected */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#ecfdf5", borderLeft: "4px solid", borderLeftColor: "#16a34a" }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#ecfdf5", color: "#16a34a", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <CheckCircleOutline />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      COLLECTED (THIS PAGE)
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: "#16a34a", lineHeight: 1.3 }}>
                      {formatCurrency(kpi.collectedAmount)}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      {kpi.paymentsCount ?? 0} payments
                    </Typography>
                  </Box>
                </Box>

                {/* Open Collections */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#eff6ff", borderLeft: "4px solid", borderLeftColor: "#2563eb" }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#eff6ff", color: "#2563eb", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <GroupsOutlined />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      OPEN COLLECTIONS
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: "#2563eb", lineHeight: 1.3 }}>
                      {kpi.openCollections ?? 0}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      accepting payments
                    </Typography>
                  </Box>
                </Box>

                {/* Total Collections */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#fff7ed", borderLeft: "4px solid", borderLeftColor: PRIMARY_ORANGE }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#fff7ed", color: PRIMARY_ORANGE, display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <AssessmentOutlined />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      TOTAL COLLECTIONS
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: PRIMARY_ORANGE, lineHeight: 1.3 }}>
                      {kpi.totalCollections ?? 0}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      all time
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Filter Toolbar */}
              <Box component="form" onSubmit={handleSearchSubmit} sx={{ mb: 2 }}>
                <Stack direction="row" flexWrap="wrap" gap={1.25} alignItems="center">
                  <TextField
                    size="small"
                    placeholder="Search collection title / details"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 260 }, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <Select
                      displayEmpty
                      value={statusFilter}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStatusFilter(val);
                        dispatch(fetchEventCollections({ search: searchText.trim(), status: val }));
                      }}
                      IconComponent={FilterAltOutlined}
                      sx={{
                        height: 36,
                        fontSize: 12,
                        "& .MuiSelect-icon": { fontSize: 16, color: "#9ca3af", right: 10, transform: "none" },
                      }}
                      renderValue={(selected) => (selected ? selected : "All")}
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}>
                        All
                      </MenuItem>
                      {STATUS_OPTIONS.map((st) => (
                        <MenuItem key={st} value={st} sx={{ fontSize: 12 }}>
                          {st}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    type="submit"
                    variant="outlined"
                    startIcon={<Search sx={{ fontSize: 15 }} />}
                    disabled={loading}
                    sx={{
                      height: 36,
                      px: 2,
                      textTransform: "none",
                      color: "#3730a3",
                      borderColor: "#c7d2fe",
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  >
                    Search
                  </Button>
                </Stack>
              </Box>

              {/* Table */}
              <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                      {["Collection", "Amount", "Collected", "Status", "Actions"].map((col) => (
                        <TableCell
                          key={col}
                          align={col === "Amount" || col === "Collected" ? "right" : "left"}
                          sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5 }}
                        >
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                          <CircularProgress size={28} sx={{ color: PRIMARY_ORANGE }} />
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxOutlined sx={{ fontSize: 44, color: "#c7d2fe" }} />
                            <Typography fontSize={12.5} color="#9ca3af">
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((rec) => {
                        const d = rec.data || {};
                        const isOpen = (rec.status || "Open") === "Open";
                        return (
                          <TableRow key={rec._id} hover>
                            <TableCell sx={{ fontSize: 12 }}>
                              <Box>
                                <Typography fontSize={12.5} fontWeight={600} color="#111827">
                                  {d.title || "-"}
                                </Typography>
                                {d.details ? (
                                  <Typography fontSize={12} color="text.secondary" noWrap sx={{ maxWidth: 360 }}>
                                    {d.details}
                                  </Typography>
                                ) : null}
                              </Box>
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap" }}>
                              {renderAmountSummary(d)}
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600, color: "#16a34a", whiteSpace: "nowrap" }}>
                              {formatCurrency(d.collectedAmount)} ({d.paymentsCount || 0})
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={rec.status || "Open"}
                                sx={{
                                  height: 22,
                                  fontSize: 11.5,
                                  fontWeight: 500,
                                  backgroundColor: isOpen ? "#ecfdf5" : "#f3f4f6",
                                  color: isOpen ? "#16a34a" : "#6b7280",
                                  border: `1px solid ${isOpen ? "#a7f3d0" : "#e0e7ff"}`,
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.25} alignItems="center">
                                <Tooltip title="Copy Public Link">
                                  <IconButton size="small" onClick={() => handleCopyLink(rec)}>
                                    <ContentCopy sx={{ fontSize: 15 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title={isOpen ? "Close Collection" : "Reopen Collection"}>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleToggleStatus(rec)}
                                    sx={{ color: isOpen ? "#d97706" : "#16a34a" }}
                                  >
                                    {isOpen ? <LockOutlined sx={{ fontSize: 16 }} /> : <LockOpenOutlined sx={{ fontSize: 16 }} />}
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete Collection">
                                  <IconButton size="small" color="error" onClick={() => setDeleteTarget(rec)}>
                                    <DeleteOutline sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontSize={15} fontWeight={600}>
            Delete Event Collection?
          </DialogTitle>
          <DialogContent>
            <Typography fontSize={12.5} color="text.secondary">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.data?.title || "this collection"}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success || copiedNotice)}
          autoHideDuration={4000}
          onClose={() => {
            dispatch(clearAccountNotice());
            setCopiedNotice("");
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error ? "error" : "success"}
            onClose={() => {
              dispatch(clearAccountNotice());
              setCopiedNotice("");
            }}
            variant="filled"
          >
            {error || success || copiedNotice}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}