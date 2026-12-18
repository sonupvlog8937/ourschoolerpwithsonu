import React, { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as XLSX from "xlsx";
import {
  clearHouseWiseStudentReportError,
  fetchHouseWiseStudentFilters,
  fetchHouseWiseStudentReport,
} from "../../../state/houseWiseStudentReportSlice";
import { baseUrl } from "../../../environment";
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


const ACCENT = "#6d28d9";

const formatStatusLabel = (st) => {
  const s = String(st || "").trim();
  if (!s) return "";
  return s
    .toLowerCase()
    .split(" ")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
};

const UI_ACCENT = "#6d28d9";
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

export default function HouseWiseStudent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    houses,
    classes,
    sections,
    genders,
    statuses,
    items,
    summary,
    pagination,
    loading,
    error,
  } = useSelector((state) => state.houseWiseStudentReport);

  const [selectedHouses, setSelectedHouses] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);
  const [selectedGender, setSelectedGender] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState(["CURRENTLY STUDYING"]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [exporting, setExporting] = useState(false);

  const buildQueryParams = (overrides = {}) => ({
    houses: selectedHouses.join(","),
    classIds: selectedClasses.map((c) => c._id).join(","),
    sections: selectedSections.join(","),
    gender: selectedGender || "",
    statuses: selectedStatuses.join(","),
    page: overrides.page ?? page,
    limit: overrides.limit ?? limit,
  });

  useEffect(() => {
    dispatch(fetchHouseWiseStudentFilters());
    dispatch(
      fetchHouseWiseStudentReport({
        statuses: "CURRENTLY STUDYING",
        page: 1,
        limit: 50,
      })
    );
  }, [dispatch]);

  const handleApply = () => {
    setPage(1);
    dispatch(fetchHouseWiseStudentReport(buildQueryParams({ page: 1, limit })));
  };

  const handlePageChange = (_, newPage) => {
    setPage(newPage);
    dispatch(fetchHouseWiseStudentReport(buildQueryParams({ page: newPage, limit })));
  };

  const handleLimitChange = (e) => {
    const newLimit = Number(e.target.value) || 50;
    setLimit(newLimit);
    setPage(1);
    dispatch(fetchHouseWiseStudentReport(buildQueryParams({ page: 1, limit: newLimit })));
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${baseUrl}/reports/house-wise-student`, {
        params: buildQueryParams({ page: 1, limit: "all" }),
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const allRows = Array.isArray(response.data?.data) ? response.data.data : [];
      if (allRows.length === 0) return;

      const worksheetData = allRows.map((row, idx) => ({
        "S.No": idx + 1,
        "Student Name": row.name,
        "Admission No": row.admissionNo,
        Class: row.classSection,
        Roll: row.rollNo,
        Gender: row.gender,
        House: row.house,
        Father: row.fatherName,
        Phone: row.phone,
      }));

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "House-wise Students");
      XLSX.writeFile(workbook, "House_Wise_Student_Report.xlsx");
    } finally {
      setExporting(false);
    }
  };

  const serverBase = baseUrl.replace(/\/api\/?$/, "");
  const resolvePhotoUrl = (photo) => {
    if (!photo) return "";
    if (String(photo).startsWith("http")) return photo;
    return `${serverBase}/images/uploaded/student/${photo}`;
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      fontSize: "11.5px",
      minHeight: 38,
      "&.Mui-focused fieldset": { borderColor: ACCENT },
    },
  };

  return (
    <Box sx={{ ...UPGRADE_SX, p: { xs: 1.5, sm: 2.5 }, background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          ...cardTopSx,
          p: { xs: 2, sm: 3 },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          backgroundColor: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <HomeOutlinedIcon sx={{ fontSize: 22, color: "#111827" }} />
          <Typography
            sx={{
              color: "#111827",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            House-wise Student Report
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
              lg: "1.2fr 1.2fr 1fr 1fr 1.3fr auto",
            },
            gap: 1.5,
            alignItems: "end",
            mb: 2,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: "11.5px", color: "#374151", mb: 0.5 }}>
              House
            </Typography>
            <Autocomplete
              multiple
              size="small"
              options={houses}
              value={selectedHouses}
              onChange={(_, val) => setSelectedHouses(val)}
              noOptionsText="No Data"
              limitTags={1}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={selectedHouses.length === 0 ? "All houses" : ""}
                  sx={inputSx}
                />
              )}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11.5px", color: "#374151", mb: 0.5 }}>
              Class
            </Typography>
            <Autocomplete
              multiple
              size="small"
              options={classes}
              value={selectedClasses}
              onChange={(_, val) => setSelectedClasses(val)}
              getOptionLabel={(opt) => opt?.label || ""}
              isOptionEqualToValue={(opt, val) => String(opt._id) === String(val?._id)}
              noOptionsText="No Data"
              limitTags={1}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={selectedClasses.length === 0 ? "All classes" : ""}
                  sx={inputSx}
                />
              )}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11.5px", color: "#374151", mb: 0.5 }}>
              Section
            </Typography>
            <Autocomplete
              multiple
              size="small"
              options={sections}
              value={selectedSections}
              onChange={(_, val) => setSelectedSections(val)}
              noOptionsText="No Data"
              limitTags={1}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={selectedSections.length === 0 ? "All sections" : ""}
                  sx={inputSx}
                />
              )}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11.5px", color: "#374151", mb: 0.5 }}>
              Gender
            </Typography>
            <Autocomplete
              size="small"
              options={genders}
              value={selectedGender}
              onChange={(_, val) => setSelectedGender(val)}
              noOptionsText="No Data"
              renderInput={(params) => (
                <TextField {...params} placeholder="Any" sx={inputSx} />
              )}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11.5px", color: "#374151", mb: 0.5 }}>
              Status
            </Typography>
            <Autocomplete
              multiple
              size="small"
              options={statuses}
              value={selectedStatuses}
              onChange={(_, val) => setSelectedStatuses(val)}
              getOptionLabel={formatStatusLabel}
              noOptionsText="No Data"
              limitTags={1}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    size="small"
                    label={formatStatusLabel(option)}
                    {...getTagProps({ index })}
                    sx={{ fontSize: "11.5px", height: 24 }}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={selectedStatuses.length === 0 ? "All statuses" : ""}
                  sx={inputSx}
                />
              )}
            />
          </Box>

          <Button
            variant="contained"
            size="small"
            disabled={loading}
            onClick={handleApply}
            sx={{
              textTransform: "none",
              height: 38,
              minWidth: 86,
              background: "linear-gradient(135deg,#6d28d9,#db2777)",
              color: "#ffffff",
              transition: "all .2s ease",
              boxShadow: "none",
              "&:hover": {
                filter: "brightness(1.1)",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 10px rgba(109,40,217,.35)",
              },
            }}
          >
            Apply
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
          <Paper
            variant="outlined"
            sx={{
              minWidth: 165,
              px: 2.5,
              py: 1.75,
              borderRadius: "2px",
              textAlign: "center",
              borderColor: "#e5e7eb",
            }}
          >
            <Typography sx={{ fontSize: "11px", color: "#6b7280", mb: 0.5 }}>
              Total
            </Typography>
            <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "#1677ff" }}>
              {summary.total || 0}
            </Typography>
          </Paper>

          {(summary.houses || []).map((hc, hi) => (
            <Paper
              key={hc.key}
              variant="outlined"
              sx={{
                minWidth: 195,
                px: 2.5,
                py: 1.5,
                borderRadius: "2px",
                textAlign: "center",
                borderColor: "#e5e7eb",
                borderTop: `3px solid ${["#f26522", "#1c7ed6", "#37b24d", "#7048e8", "#d6336c", "#f59f00"][hi % 6]}`,
                animation: `${fadeUp} .45s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.12)" },
              }}
            >
              <Chip
                size="small"
                label={hc.label}
                sx={{
                  mb: 0.75,
                  fontSize: "11.5px",
                  height: 24,
                  backgroundColor: "#eff6ff",
                  color: "#1677ff",
                  border: "1px solid #bfdbfe",
                }}
              />
              <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "#1677ff" }}>
                {hc.count}
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#6b7280" }}>
                M: {hc.male} · F: {hc.female}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography sx={{ fontSize: "11.5px", color: "#6b7280" }}>
            {pagination.totalCount || 0} students
          </Typography>
          <Button
            variant="contained"
            size="small"
            disabled={loading || exporting || items.length === 0}
            onClick={handleExportExcel}
            sx={{
              textTransform: "none",
              background: "linear-gradient(135deg,#6d28d9,#db2777)",
              color: "#ffffff",
              transition: "all .2s ease",
              boxShadow: "none",
              "&:hover": {
                filter: "brightness(1.1)",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 10px rgba(109,40,217,.35)",
              },
            }}
          >
            {exporting ? "Exporting..." : "Export to Excel"}
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearHouseWiseStudentReportError())}
          >
            {error}
          </Alert>
        )}

        <TableContainer sx={tableSx}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                {["S.No", "Student", "Class", "Roll", "Gender", "House", "Father", "Phone"].map(
                  (header) => (
                    <TableCell
                      key={header}
                      sx={{
                        fontWeight: 600,
                        fontSize: "11px",
                        color: "#374151",
                        whiteSpace: "nowrap",
                        py: 1.4,
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {header}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlinedIcon sx={{ fontSize: 36, mb: 0.5, opacity: 0.6 }} />
                    <Typography variant="body2">No Data</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((row, idx) => {
                  const sNo = ((pagination.page || 1) - 1) * (pagination.limit || 50) + idx + 1;
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      sx={{ "&:hover": { backgroundColor: "#f3f4f6" } }}
                    >
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {sNo}
                      </TableCell>
                      <TableCell sx={{ py: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                          <Avatar
                            src={resolvePhotoUrl(row.photo)}
                            sx={{ width: 32, height: 32, bgcolor: "#d1d5db" }}
                          >
                            <PersonOutlineIcon fontSize="small" />
                          </Avatar>
                          <Box>
                            <Typography
                              onClick={() =>
                                navigate(`/school/students/admission/view/${row.studentId}`)
                              }
                              sx={{
                                fontSize: "11px",
                                fontWeight: 600,
                                color: "#111827",
                                cursor: "pointer",
                                "&:hover": { color: "#1677ff", textDecoration: "underline" },
                              }}
                            >
                              {row.name}
                            </Typography>
                            <Typography sx={{ fontSize: "11px", color: "#6b7280" }}>
                              {row.admissionNo}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", whiteSpace: "nowrap" }}>
                        {row.classSection}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.rollNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.gender}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.house}
                          variant="outlined"
                          sx={{
                            fontSize: "11px",
                            height: 22,
                            borderColor: "#d1d5db",
                            color: "#374151",
                            backgroundColor: "#f9fafb",
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", whiteSpace: "nowrap" }}>
                        {row.fatherName}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.phone}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1.5,
            mt: 2,
          }}
        >
          <Pagination
            count={pagination.totalPages || 1}
            page={pagination.page || 1}
            onChange={handlePageChange}
            size="small"
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root.Mui-selected": {
                backgroundColor: "#ffffff",
                border: `1px solid ${ACCENT}`,
                color: ACCENT,
                fontWeight: 600,
              },
            }}
          />
          <FormControl size="small">
            <Select
              value={limit}
              onChange={handleLimitChange}
              sx={{
                height: 30,
                fontSize: "11px",
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: ACCENT,
                },
              }}
            >
              {[20, 50, 100].map((val) => (
                <MenuItem key={val} value={val} sx={{ fontSize: "11px" }}>
                  {val}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>
    </Box>
  );
}