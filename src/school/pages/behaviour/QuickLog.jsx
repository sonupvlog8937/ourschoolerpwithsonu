import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearBehaviourNotice,
  createQuickLogEntry,
  fetchQuickLogOptions,
} from "../../../state/behaviourSlice";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import CheckIcon from "@mui/icons-material/Check";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";

const C = {
  accent: "#ef5a29", accentDark: "#d9481a", accentBg: "#fff0ea",
  blue: "#2f6fed", blueBg: "#e9f0ff",
  teal: "#0f9d8a", tealBg: "#e3f6f3",
  violet: "#7c4dff", violetBg: "#f0eaff",
  amber: "#d98f00", amberBg: "#fff4d9",
  rose: "#e5365b", roseBg: "#ffe8ed",
  green: "#1fa35c", greenBg: "#e6f7ee",
  ink: "#1e293b", sub: "#475569", muted: "#94a3b8",
  line: "#e7eaf2", page: "#f3f5fb", head: "#f7f8fd",
};

const R = "4px";

const R_SM = "3px";

const EASE = "all 0.18s ease";

const RAINBOW = `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.green}, ${C.teal}, ${C.blue}, ${C.violet})`;

const BANNER_BG = `linear-gradient(90deg, ${C.accent} 0%, #f2762f 55%, ${C.amber} 100%)`;

const pageSx = { p: { xs: 1.5, sm: 2.5 }, bgcolor: C.page, minHeight: "100%" };

const paperSx = {
  borderRadius: R,
  overflow: "hidden",
  border: `1px solid ${C.line}`,
  bgcolor: "#ffffff",
  boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R_SM,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: "#dde2ec", transition: EASE },
    "&:hover fieldset": { borderColor: "#b6bfd0" },
    "&.Mui-focused fieldset": {
      borderColor: C.accent,
      borderWidth: "1px",
      boxShadow: `0 0 0 3px ${C.accentBg}`,
    },
  },
  "& .MuiInputBase-input::placeholder": { fontSize: "12.5px" },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      border: `1px solid ${C.line}`,
      boxShadow: "0 6px 18px rgba(30,41,59,0.10)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const primaryBtn = {
  backgroundColor: C.accent,
  color: "#fff",
  "&:hover": { backgroundColor: C.accentDark },
  textTransform: "none",
  fontWeight: 600,
  fontSize: "12.5px",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
  "&.Mui-disabled": { backgroundColor: "#eef1f6", color: "#b3bccb" },
};

function Tag({ label, fg, bg, onClick, title }) {
  return (
    <Box
      component={onClick ? "button" : "span"}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      title={title}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 0.9,
        py: 0.2,
        fontFamily: "inherit",
        fontSize: "11.5px",
        fontWeight: 700,
        lineHeight: "18px",
        color: fg,
        bgcolor: bg,
        border: `1px solid ${fg}33`,
        borderRadius: R_SM,
        whiteSpace: "nowrap",
        cursor: onClick ? "pointer" : "default",
        transition: EASE,
        ...(onClick ? { "&:hover": { bgcolor: `${fg}22` } } : {}),
      }}
    >
      {label}
    </Box>
  );
}

function Banner({ icon, title, subtitle, action }) {
  return (
    <Box>
      <Box sx={{ height: 3, background: RAINBOW }} />
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          background: BANNER_BG,
          color: "#ffffff",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {icon}
            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{title}</Typography>
          </Box>
          {subtitle && (
            <Typography sx={{ fontSize: "12px", opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>
          )}
        </Box>
        {action}
      </Box>
    </Box>
  );
}

function Seg({ options, value, onChange }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        p: 0.4,
        gap: 0.4,
        bgcolor: C.head,
        border: `1px solid ${C.line}`,
        borderRadius: R,
      }}
    >
      {options.map((o) => {
        const active = value === o.value;
        const color = o.color || C.accent;
        return (
          <Box
            key={o.value}
            component="button"
            type="button"
            onClick={() => onChange(o.value)}
            sx={{
              px: 1.5,
              py: 0.5,
              border: 0,
              borderRadius: R_SM,
              fontFamily: "inherit",
              fontSize: "12px",
              fontWeight: active ? 700 : 500,
              cursor: "pointer",
              color: active ? "#fff" : C.sub,
              bgcolor: active ? color : "transparent",
              transition: EASE,
              "&:hover": { bgcolor: active ? color : `${color}1a`, color: active ? "#fff" : color },
              "&:focus-visible": { outline: `2px solid ${color}`, outlineOffset: 1 },
            }}
          >
            {o.label}
          </Box>
        );
      })}
    </Box>
  );
}

function Notice({ error, success, onClose }) {
  return (
    <Snackbar
      open={Boolean(error || success)}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        severity={error ? "error" : "success"}
        onClose={onClose}
        variant="filled"
        sx={{ borderRadius: R, fontSize: "12.5px" }}
      >
        {error || success}
      </Alert>
    </Snackbar>
  );
}

const TAG_TABS = [
  { value: "All", label: "All", color: C.ink },
  { value: "Positive", label: "Positive", color: C.green },
  { value: "Negative", label: "Negative", color: C.rose },
];

/* Numbered step header: the three steps really are a sequence */
const StepHeader = ({ n, color, bg, icon, title, hint, right }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 1.5,
      mb: 1.75,
    }}
  >
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <Box
        sx={{
          width: 28,
          height: 28,
          display: "grid",
          placeItems: "center",
          borderRadius: R_SM,
          bgcolor: bg,
          color,
          fontSize: "13px",
          fontWeight: 700,
        }}
      >
        {n}
      </Box>
      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          {icon}
          <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: C.ink }}>{title}</Typography>
        </Box>
        {hint && <Typography sx={{ fontSize: "11.5px", color: C.muted }}>{hint}</Typography>}
      </Box>
    </Box>
    {right}
  </Box>
);

export default function QuickLog() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { quickLogOptions, quickLogLoading, saving, error, success } = useSelector(
    (state) => state.behaviour
  );

  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [tagFilter, setTagFilter] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchQuickLogOptions({ classId, section, search: studentSearch }));
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, classId, section, studentSearch]);

  const classes = quickLogOptions?.classes || [];
  const sections = quickLogOptions?.sections || [];
  const students = quickLogOptions?.students || [];
  const categories = quickLogOptions?.categories || [];

  const filteredCategories = useMemo(() => {
    if (tagFilter === "All") return categories;
    return categories.filter((cat) => {
      const t = String(cat.data?.type || cat.type || "").toLowerCase();
      if (tagFilter === "Positive") return t.includes("pos") || t === "merit" || t === "reward";
      return t.includes("neg") || t === "demerit" || t === "warning" || !t.includes("pos");
    });
  }, [categories, tagFilter]);

  const canSave = Boolean(selectedStudent && selectedCategory && !saving);

  const handleSave = async () => {
    if (!selectedStudent || !selectedCategory) return;
    const catData = selectedCategory.data || {};
    const action = await dispatch(
      createQuickLogEntry({
        studentId: selectedStudent._id,
        categoryId: selectedCategory._id,
        category: catData.name || selectedCategory.name || "General",
        type: catData.type || selectedCategory.type || "Negative",
        points: catData.points ?? selectedCategory.points,
        note,
      })
    );
    if (!action.error) {
      setSelectedCategory(null);
      setNote("");
    }
  };

  const selectedCatData = selectedCategory?.data || {};
  const selectedCatName = selectedCatData.name || selectedCategory?.name || "Category";
  const selectedIsPos = String(selectedCatData.type || "").toLowerCase().includes("pos");

  return (
    <Box sx={pageSx}>
      <Paper elevation={0} sx={paperSx}>
        <Banner
          icon={<BoltIcon sx={{ fontSize: 22 }} />}
          title="Behaviour Quick Log"
          subtitle="Select student, pick a behaviour tag, and save"
        />

        <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          {/* Step 1: Select student */}
          <Box sx={{ pb: 2.5 }}>
            <StepHeader
              n="1"
              color={C.blue}
              bg={C.blueBg}
              icon={<PersonOutlineIcon sx={{ fontSize: 16, color: C.blue }} />}
              title="Select student"
              hint="Narrow by class and section, or search by name"
            />

            <Grid container spacing={1.25}>
              <Grid item xs={12} sm={3} md={2.5}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={classId}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setClassId(e.target.value);
                      setSelectedStudent(null);
                    }}
                    sx={{ color: classId ? C.ink : C.muted }}
                  >
                    <MenuItem value="">Class</MenuItem>
                    {classes.map((c) => (
                      <MenuItem key={c._id} value={c._id}>
                        {c.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={3} md={2.5}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={section}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setSection(e.target.value);
                      setSelectedStudent(null);
                    }}
                    sx={{ color: section ? C.ink : C.muted }}
                  >
                    <MenuItem value="">Section</MenuItem>
                    {sections.map((s) => (
                      <MenuItem key={s._id} value={s.name}>
                        {s.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={7}>
                <Autocomplete
                  size="small"
                  options={students}
                  loading={quickLogLoading}
                  value={selectedStudent}
                  onChange={(_, newValue) => setSelectedStudent(newValue)}
                  inputValue={studentSearch}
                  onInputChange={(_, value, reason) => {
                    if (reason === "input" || reason === "clear") {
                      setStudentSearch(value);
                    }
                  }}
                  filterOptions={(options) =>
                    studentSearch.trim() ? options : options.slice(0, 20)
                  }
                  sx={fieldSx}
                  componentsProps={{ paper: { sx: { borderRadius: R, border: `1px solid ${C.line}` } } }}
                  getOptionLabel={(opt) =>
                    opt
                      ? `${opt.name} (${opt.admissionNo || "-"}${opt.className ? ` · ${opt.className}` : ""}${opt.section ? `-${opt.section}` : ""})`
                      : ""
                  }
                  isOptionEqualToValue={(opt, val) => opt._id === val?._id}
                  noOptionsText={quickLogLoading ? "Searching..." : "No matching student found"}
                  renderOption={(props, option) => (
                    <Box component="li" {...props} key={option._id}>
                      <Box>
                        <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                          {option.name}
                        </Typography>
                        <Typography sx={{ fontSize: "11px", color: C.sub }}>
                          Adm: {option.admissionNo || "-"} · Class: {option.className || "-"}{" "}
                          {option.section || ""}
                          {option.fatherName ? ` · Father: ${option.fatherName}` : ""}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Search student by name, admission no, father name..."
                      helperText={
                        !studentSearch.trim() && (quickLogOptions?.totalStudents || students.length) > 20
                          ? `Showing first 20 of ${quickLogOptions?.totalStudents || students.length} students — type name, admission no or father name to search`
                          : undefined
                      }
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {quickLogLoading ? <CircularProgress size={16} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ borderColor: C.line }} />

          {/* Step 2: Pick tag */}
          <Box sx={{ py: 2.5 }}>
            <StepHeader
              n="2"
              color={C.violet}
              bg={C.violetBg}
              icon={<LocalOfferOutlinedIcon sx={{ fontSize: 16, color: C.violet }} />}
              title="Pick behaviour tag"
              hint="Click a tag to select it, click again to clear"
              right={<Seg options={TAG_TABS} value={tagFilter} onChange={setTagFilter} />}
            />

            {filteredCategories.length === 0 ? (
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: R,
                  bgcolor: C.blueBg,
                  border: `1px solid ${C.blue}33`,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.25,
                }}
              >
                <InfoOutlinedIcon sx={{ color: C.blue, fontSize: 20, mt: 0.1 }} />
                <Box>
                  <Typography sx={{ fontSize: "13px", fontWeight: 600, color: C.ink }}>
                    No categories found
                  </Typography>
                  <Typography sx={{ fontSize: "12px", color: C.sub, mt: 0.25 }}>
                    Set them up in{" "}
                    <Box
                      component="span"
                      onClick={() => navigate("/school/behaviour/categories")}
                      sx={{
                        fontWeight: 700,
                        color: C.blue,
                        cursor: "pointer",
                        "&:hover": { textDecoration: "underline", color: C.accent },
                      }}
                    >
                      Behaviour → Categories
                    </Box>
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {filteredCategories.map((cat) => {
                  const data = cat.data || {};
                  const catName = data.name || cat.name || "Category";
                  const isPos = String(data.type || "").toLowerCase().includes("pos");
                  const isSelected = selectedCategory?._id === cat._id;
                  const tone = isPos ? C.green : C.rose;
                  const toneBg = isPos ? C.greenBg : C.roseBg;
                  return (
                    <Box
                      key={cat._id}
                      component="button"
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedCategory(isSelected ? null : cat)}
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        px: 1.25,
                        py: 0.75,
                        fontFamily: "inherit",
                        fontSize: "12.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        borderRadius: R_SM,
                        border: `1.5px solid ${isSelected ? tone : C.line}`,
                        bgcolor: isSelected ? toneBg : "#ffffff",
                        color: isSelected ? tone : C.sub,
                        transition: EASE,
                        "&:hover": { borderColor: tone, bgcolor: toneBg, color: tone, transform: "translateY(-1px)" },
                        "&:focus-visible": { outline: `2px solid ${tone}`, outlineOffset: 2 },
                      }}
                    >
                      {isSelected ? (
                        <CheckIcon sx={{ fontSize: 15 }} />
                      ) : (
                        <Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: tone }} />
                      )}
                      {`${catName}${data.points ? ` (${isPos ? "+" : ""}${data.points})` : ""}`}
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>

          <Divider sx={{ borderColor: C.line }} />

          {/* Step 3: Note & save */}
          <Box sx={{ pt: 2.5 }}>
            <StepHeader
              n="3"
              color={C.green}
              bg={C.greenBg}
              icon={<EditNoteOutlinedIcon sx={{ fontSize: 17, color: C.green }} />}
              title="Note and save"
              hint="The note is optional"
            />

            <TextField
              fullWidth
              multiline
              minRows={2}
              placeholder="Optional note: anything specific you want recorded?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              sx={{ mb: 1.5, ...fieldSx }}
            />

            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
              <Button
                variant="contained"
                startIcon={<CheckIcon sx={{ fontSize: "17px !important" }} />}
                disabled={!canSave}
                onClick={handleSave}
                sx={{ ...primaryBtn, px: 2.5 }}
              >
                {saving ? "Saving..." : "Save Entry"}
              </Button>

              {!canSave && !saving && (
                <Typography sx={{ fontSize: "11.5px", color: C.muted }}>
                  {!selectedStudent && !selectedCategory
                    ? "Pick a student and a tag to enable saving"
                    : !selectedStudent
                    ? "Pick a student to enable saving"
                    : "Pick a tag to enable saving"}
                </Typography>
              )}

              {selectedStudent && selectedCategory && (
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    flexWrap: "wrap",
                    fontSize: "12px",
                    color: C.sub,
                  }}
                >
                  Logging
                  <Tag
                    label={selectedCatName}
                    fg={selectedIsPos ? C.green : C.rose}
                    bg={selectedIsPos ? C.greenBg : C.roseBg}
                  />
                  for <strong>{selectedStudent.name}</strong>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Paper>

      <Notice error={error} success={success} onClose={() => dispatch(clearBehaviourNotice())} />
    </Box>
  );
}