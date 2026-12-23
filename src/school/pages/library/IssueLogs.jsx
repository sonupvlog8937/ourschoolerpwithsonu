import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Autocomplete, Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, FormControl, Grid, IconButton, InputAdornment, MenuItem, Popover,
  Select, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  AssignmentReturnOutlined as ReturnIcon,
  DeleteOutline as DeleteIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearLibraryResourceNotice,
  createLibraryResource,
  deleteLibraryResource,
  fetchIssueLogPageData,
  updateLibraryResource,
} from "../../../state/libraryResourceSlice";

const ACCENT = "#0284c7";
const ACCENT_HOVER = "#0369a1";
const RESOURCE = "issue-logs";
const ACTIONS = ["ISSUED", "RETURNED"];

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: "4px",
    fontSize: "12.5px",
    backgroundColor: "#fff",
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACCENT}22` },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  },
};

const cardSx = {
  borderRadius: "4px",
  border: "1px solid #e2e8f0",
  borderTop: `3px solid ${ACCENT}`,
  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.07)",
};

const titleSx = {
  color: ACCENT_HOVER, fontWeight: 700, fontSize: "13px", background: "#e0f2fe",
  borderLeft: "4px solid #06b6d4", borderRadius: "3px", px: 1.25, py: 0.75,
};

const labelSx = { fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.6 };

const buttonSx = {
  textTransform: "none", fontWeight: 600, fontSize: "12px", borderRadius: "4px", px: 2.5,
  transition: "all .2s ease", "&:hover": { transform: "translateY(-1px)" },
};

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export default function IssueLogs() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    issueOptions = { books: [], members: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.libraryResource || {});

  const logs = recordsByResource[RESOURCE] || [];
  const books = issueOptions.books || [];
  const members = issueOptions.members || [];

  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [actionType, setActionType] = useState("ISSUED");
  const [formError, setFormError] = useState("");
  const [listFilter, setListFilter] = useState("ISSUED");
  const [colFilters, setColFilters] = useState({ bookLabel: "", memberLabel: "" });
  const [searchPopover, setSearchPopover] = useState({ anchorEl: null, field: "" });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchIssueLogPageData());
  }, [dispatch]);

  const filteredLogs = useMemo(() => {
    const matches = (value, filter) =>
      !filter.trim() || String(value || "").toLowerCase().includes(filter.trim().toLowerCase());
    return logs.filter((record) => {
      const d = record.data || {};
      const act = d.action || record.status || "ISSUED";
      return act === listFilter && matches(d.bookLabel, colFilters.bookLabel) && matches(d.memberLabel, colFilters.memberLabel);
    });
  }, [logs, listFilter, colFilters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBook) {
      setFormError("Please select a Book");
      return;
    }
    if (!selectedMember) {
      setFormError("Please select Member!");
      return;
    }
    setFormError("");

    const bookLabel = selectedBook.data?.title
      ? `${selectedBook.data?.accessionNo || ""} - ${selectedBook.data.title}`
      : selectedBook.data?.accessionNo || "";

    const result = await dispatch(
      createLibraryResource({
        resource: RESOURCE,
        data: {
          bookId: selectedBook._id,
          bookLabel,
          memberId: selectedMember._id,
          memberLabel: selectedMember.label,
          action: actionType,
        },
      })
    );

    if (!result.error) {
      setSelectedBook(null);
      setSelectedMember(null);
      setActionType("ISSUED");
    }
  };

  const handleMarkReturned = async (record) => {
    await dispatch(
      updateLibraryResource({
        resource: RESOURCE,
        id: record._id,
        data: { ...(record.data || {}), action: "RETURNED", returnedDate: new Date().toISOString() },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteLibraryResource({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const clearNotice = () => dispatch(clearLibraryResourceNotice());

  const renderSearchHeader = (label, fieldKey) => (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
      <span>{label}</span>
      <IconButton
        size="small"
        onClick={(e) => setSearchPopover({ anchorEl: e.currentTarget, field: fieldKey })}
        sx={{ color: colFilters[fieldKey] ? "#fde047" : "#fff", p: 0.25 }}
      >
        <SearchIcon sx={{ fontSize: 15 }} />
      </IconButton>
    </Stack>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(160deg, #e0f2fe 0%, #f8fafc 45%, #fff7ed 100%)", minHeight: "calc(100vh - 64px)" }}>
      <Grid container spacing={2.5} alignItems="flex-start">
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={cardSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ ...titleSx, mb: 2 }}>ISSUE LOG</Typography>
              <form onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <Box>
                    <Typography sx={labelSx}>Book (search by title or accession no.)</Typography>
                    <Autocomplete
                      size="small"
                      options={books}
                      value={selectedBook}
                      onChange={(_, val) => {
                        setSelectedBook(val);
                        if (formError) setFormError("");
                      }}
                      getOptionLabel={(opt) =>
                        opt?.data?.title ? `${opt.data?.accessionNo || ""} - ${opt.data.title}` : opt?.data?.accessionNo || ""
                      }
                      isOptionEqualToValue={(opt, val) => opt._id === val?._id}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Search by title or accession no." sx={fieldSx} />
                      )}
                    />
                  </Box>

                  <Box>
                    <Typography sx={labelSx}>Member</Typography>
                    <Autocomplete
                      size="small"
                      options={members}
                      value={selectedMember}
                      onChange={(_, val) => {
                        setSelectedMember(val);
                        if (formError) setFormError("");
                      }}
                      filterOptions={(options, { inputValue }) => {
                        const q = String(inputValue || "").trim().toLowerCase();
                        if (!q) return options.slice(0, 20);
                        return options
                          .filter((opt) => String(opt?.label || "").toLowerCase().includes(q))
                          .slice(0, 50);
                      }}
                      getOptionLabel={(opt) => opt?.label || ""}
                      isOptionEqualToValue={(opt, val) => opt._id === val?._id}
                      noOptionsText="No matching member found"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Search member by name or ID..."
                          helperText={
                            members.length > 20
                              ? `Showing first 20 of ${members.length} members — type name or ID to search`
                              : undefined
                          }
                          sx={fieldSx}
                        />
                      )}
                    />
                  </Box>

                  <Box>
                    <Typography sx={labelSx}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Action
                    </Typography>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select value={actionType} onChange={(e) => setActionType(e.target.value)}>
                        {ACTIONS.map((act) => (
                          <MenuItem key={act} value={act} sx={{ fontSize: "12.5px" }}>{act}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {formError && <Typography sx={{ fontSize: "12px", color: "#dc2626" }}>{formError}</Typography>}
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Stack direction="row" justifyContent="flex-end">
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    sx={{ ...buttonSx, background: `linear-gradient(90deg, ${ACCENT}, #7c3aed)`, "&.Mui-disabled": { opacity: 0.55, color: "#fff" } }}
                  >
                    {saving ? "Submitting..." : "Submit"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={cardSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography sx={titleSx}>ISSUE LOG LIST</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setListFilter((prev) => (prev === "ISSUED" ? "RETURNED" : "ISSUED"))}
                  sx={{ ...buttonSx, color: "#7c3aed", borderColor: "#c4b5fd", backgroundColor: "#f5f3ff" }}
                >
                  {listFilter === "ISSUED" ? "Returned" : "Issued"}
                </Button>
              </Stack>

              <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: "4px", overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 720 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: ACCENT, "& th": { color: "#fff", fontWeight: 700, fontSize: "12px", py: 1.25, whiteSpace: "nowrap" } }}>
                      <TableCell>{renderSearchHeader("Book Id", "bookLabel")}</TableCell>
                      <TableCell>{renderSearchHeader("Member Id", "memberLabel")}</TableCell>
                      <TableCell>Date Issued</TableCell>
                      <TableCell>Returned Date</TableCell>
                      <TableCell sx={{ width: 100 }}>Action</TableCell>
                      <TableCell sx={{ width: 110 }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={28} sx={{ color: ACCENT }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 7, borderBottom: "none" }}>
                          <Stack alignItems="center" spacing={1}>
                            <InboxIcon sx={{ fontSize: 42, color: "#7dd3fc" }} />
                            <Typography sx={{ color: "#64748b", fontSize: "12.5px" }}>No Data</Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredLogs.map((record, index) => {
                        const d = record.data || {};
                        const act = d.action || record.status || "ISSUED";
                        const isIssued = act === "ISSUED";

                        return (
                          <TableRow
                            key={record._id || index}
                            hover
                            sx={{
                              "&:nth-of-type(even)": { backgroundColor: "#f8fafc" },
                              "& td": { fontSize: "12.5px", color: "#1e293b", py: 1.1 },
                            }}
                          >
                            <TableCell sx={{ fontWeight: 600 }}>{d.bookLabel || "-"}</TableCell>
                            <TableCell>{d.memberLabel || "-"}</TableCell>
                            <TableCell>{formatDate(d.dateIssued || record.createdAt)}</TableCell>
                            <TableCell>{d.returnedDate ? formatDate(d.returnedDate) : "-"}</TableCell>
                            <TableCell>
                              <Chip
                                label={act}
                                size="small"
                                sx={{
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  borderRadius: "3px",
                                  backgroundColor: isIssued ? "#fff7ed" : "#ecfdf5",
                                  color: isIssued ? "#c2410c" : "#047857",
                                  border: isIssued ? "1px solid #fdba74" : "1px solid #6ee7b7",
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.5}>
                                {isIssued && (
                                  <Tooltip title="Mark Returned">
                                    <IconButton size="small" onClick={() => handleMarkReturned(record)} sx={{ color: "#059669", borderRadius: "4px", backgroundColor: "#ecfdf5" }}>
                                      <ReturnIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                <Tooltip title="Delete">
                                  <IconButton size="small" onClick={() => setDeleteTarget(record)} sx={{ color: "#dc2626", borderRadius: "4px", backgroundColor: "#fef2f2" }}>
                                    <DeleteIcon fontSize="small" />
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

              <Popover
                open={Boolean(searchPopover.anchorEl)}
                anchorEl={searchPopover.anchorEl}
                onClose={() => setSearchPopover({ anchorEl: null, field: "" })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              >
                <Box sx={{ p: 1.5, width: 220 }}>
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Filter..."
                    value={colFilters[searchPopover.field] || ""}
                    onChange={(e) => setColFilters((prev) => ({ ...prev, [searchPopover.field]: e.target.value }))}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: ACCENT }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Box>
              </Popover>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "4px", borderTop: `4px solid ${ACCENT}` } }}
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600 }}>Delete Issue Log</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: "text.secondary" }}>
            Are you sure you want to delete this issue log record?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={buttonSx}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete} sx={buttonSx}>Delete</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={clearNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" onClose={clearNotice} variant="filled">{error}</Alert>
      </Snackbar>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={clearNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="success" onClose={clearNotice} variant="filled">{success}</Alert>
      </Snackbar>
    </Box>
  );
}