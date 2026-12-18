import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  CloudUploadOutlined as UploadIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  PhotoLibraryOutlined as PhotosIcon,
  Search as SearchIcon,
  WarningAmberRounded as WarningIcon,
  ZoomInOutlined as ZoomIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearWebsiteConfigurationNotice,
  createWebsiteConfiguration,
  deleteWebsiteConfiguration,
  fetchWebsiteConfiguration,
  updateWebsiteConfiguration,
} from "../../../state/websiteConfigurationSlice";

const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const RESOURCE = "gallery";

/* ---------- Design tokens ---------- */
const C = {
  accent: ACCENT,
  accentBg: "#fff0ea",
  blue: "#2f6fed",
  blueBg: "#e9f0ff",
  teal: "#0f9d8a",
  tealBg: "#e3f6f3",
  violet: "#7c4dff",
  violetBg: "#f0eaff",
  amber: "#d98f00",
  amberBg: "#fff4d9",
  rose: "#e5365b",
  roseBg: "#ffe8ed",
  green: "#1fa35c",
  greenBg: "#e6f7ee",
  ink: "#1e293b",
  sub: "#475569",
  muted: "#94a3b8",
  line: "#e7eaf2",
  page: "#f3f5fb",
  head: "#f7f8fd",
};
const R = "4px";
const R_SM = "3px";
const EASE = "all 0.18s ease";

/* Each category gets its own colour, picked by its position */
const PALETTE = [
  { fg: C.blue, bg: C.blueBg },
  { fg: C.accent, bg: C.accentBg },
  { fg: C.teal, bg: C.tealBg },
  { fg: C.violet, bg: C.violetBg },
  { fg: C.amber, bg: C.amberBg },
  { fg: C.rose, bg: C.roseBg },
  { fg: C.green, bg: C.greenBg },
];
const paletteFor = (index) => PALETTE[(index < 0 ? 0 : index) % PALETTE.length];

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: R_SM,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: "#dde2ec", transition: EASE },
    "&:hover fieldset": { borderColor: "#b6bfd0" },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: ACCENT,
      borderWidth: "1px",
      boxShadow: `0 0 0 3px ${C.accentBg}`,
    },
  },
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
  backgroundColor: ACCENT,
  color: "#fff",
  "&:hover": { backgroundColor: ACCENT_HOVER },
  textTransform: "none",
  fontWeight: 600,
  fontSize: "12.5px",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
  "&.Mui-disabled": {
    backgroundColor: "#eef1f6",
    color: "#b3bccb",
  },
};

const ghostBtn = {
  textTransform: "none",
  fontWeight: 500,
  fontSize: "12.5px",
  borderRadius: R_SM,
  borderColor: "#d5dbe6",
  color: C.sub,
  px: 1.75,
  py: 0.7,
  transition: EASE,
  "&:hover": { borderColor: "#b6bfd0", backgroundColor: C.head },
};

const actionBtn = (color, bg) => ({
  color,
  backgroundColor: "transparent",
  borderRadius: R_SM,
  p: 0.7,
  transition: EASE,
  "&:hover": { backgroundColor: bg },
});

const labelSx = { fontSize: "12px", fontWeight: 600, color: C.sub, mb: 0.6 };

const modalTopBar = (
  <Box
    sx={{
      height: 3,
      background: `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.teal}, ${C.blue}, ${C.violet})`,
    }}
  />
);

function CountBadge({ children, fg, bg }) {
  return (
    <Box
      sx={{
        px: 0.9,
        py: 0.1,
        fontSize: "11px",
        fontWeight: 700,
        color: fg,
        backgroundColor: bg,
        borderRadius: "2px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </Box>
  );
}

function EmptyState({ icon, title, hint, action }) {
  return (
    <Stack alignItems="center" spacing={1} sx={{ py: 6 }}>
      <Box
        sx={{
          width: 48,
          height: 48,
          display: "grid",
          placeItems: "center",
          backgroundColor: C.accentBg,
          borderRadius: R,
        }}
      >
        {icon}
      </Box>
      <Typography sx={{ color: C.sub, fontSize: "12.5px", fontWeight: 600 }}>{title}</Typography>
      {hint && <Typography sx={{ color: C.muted, fontSize: "11.5px" }}>{hint}</Typography>}
      {action}
    </Stack>
  );
}

export default function Gallery() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.websiteConfiguration || {});

  const categories = recordsByResource[RESOURCE] || [];

  const [activeTab, setActiveTab] = useState("categories"); // "categories" | "images"
  const [categorySearch, setCategorySearch] = useState("");

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [deleteCatTarget, setDeleteCatTarget] = useState(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [imgModalOpen, setImgModalOpen] = useState(false);
  const [imageTitle, setImageTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFileName, setImageFileName] = useState("");
  const [imageError, setImageError] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    dispatch(fetchWebsiteConfiguration(RESOURCE));
  }, [dispatch]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => String(c.data?.title || "").toLowerCase().includes(q));
  }, [categories, categorySearch]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c._id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const selectedIndex = useMemo(
    () => categories.findIndex((c) => c._id === selectedCategoryId),
    [categories, selectedCategoryId]
  );

  const categoryImages = selectedCategory?.data?.images || [];

  const totalImages = useMemo(
    () => categories.reduce((sum, c) => sum + (c.data?.images?.length || 0), 0),
    [categories]
  );

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryError("");
    setCatModalOpen(true);
  };

  const openEditCategory = (record) => {
    setEditingCategory(record);
    setCategoryName(record.data?.title || "");
    setCategoryError("");
    setCatModalOpen(true);
  };

  const openCategoryImages = (record) => {
    setSelectedCategoryId(record._id);
    setActiveTab("images");
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setCategoryError("Category Name is required");
      return;
    }

    let result;
    if (editingCategory?._id) {
      result = await dispatch(
        updateWebsiteConfiguration({
          resource: RESOURCE,
          id: editingCategory._id,
          data: { title: trimmed },
        })
      );
    } else {
      result = await dispatch(
        createWebsiteConfiguration({
          resource: RESOURCE,
          data: { title: trimmed, images: [] },
        })
      );
    }

    if (!result.error) {
      setCatModalOpen(false);
      setEditingCategory(null);
      setCategoryName("");
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deleteCatTarget?._id) return;
    await dispatch(deleteWebsiteConfiguration({ resource: RESOURCE, id: deleteCatTarget._id }));
    if (selectedCategoryId === deleteCatTarget._id) {
      setSelectedCategoryId("");
    }
    setDeleteCatTarget(null);
  };

  const handleImageFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be under 5MB");
      e.target.value = "";
      return;
    }
    setImageFileName(file.name);
    setImageError("");
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result || ""));
      if (!imageTitle) setImageTitle(file.name.replace(/\.[^/.]+$/, ""));
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAddImage = async (e) => {
    e.preventDefault();
    if (!selectedCategory) return;
    if (!imageUrl.trim()) {
      setImageError("Please select an image file or enter an image URL");
      return;
    }

    const nextImages = [
      {
        id: `${Date.now()}`,
        title: imageTitle.trim() || imageFileName || "Gallery Image",
        url: imageUrl.trim(),
        createdAt: new Date().toISOString(),
      },
      ...categoryImages,
    ];

    const result = await dispatch(
      updateWebsiteConfiguration({
        resource: RESOURCE,
        id: selectedCategory._id,
        data: { images: nextImages },
      })
    );

    if (!result.error) {
      setImgModalOpen(false);
      setImageTitle("");
      setImageUrl("");
      setImageFileName("");
      setImageError("");
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!selectedCategory) return;
    const nextImages = categoryImages.filter((img) => img.id !== imageId);
    await dispatch(
      updateWebsiteConfiguration({
        resource: RESOURCE,
        id: selectedCategory._id,
        data: { images: nextImages },
      })
    );
  };

  const selectedPalette = paletteFor(selectedIndex);

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: C.page, minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: R,
          border: `1px solid ${C.line}`,
          boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        {modalTopBar}

        <Box sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {/* Header */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
            <Typography sx={{ fontSize: "16px", fontWeight: 700, color: C.ink }}>Gallery</Typography>
            <CountBadge fg={C.blue} bg={C.blueBg}>
              {categories.length} categories
            </CountBadge>
            <CountBadge fg={C.teal} bg={C.tealBg}>
              {totalImages} images
            </CountBadge>
          </Stack>
          <Typography sx={{ fontSize: "12px", color: C.muted, mb: 1.5 }}>
            Create categories first, then add photos inside them
          </Typography>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            sx={{
              borderBottom: `1px solid ${C.line}`,
              mb: 2,
              minHeight: 38,
              "& .MuiTabs-indicator": {
                backgroundColor: activeTab === "categories" ? C.blue : C.teal,
                height: 2,
              },
              "& .MuiTab-root": {
                textTransform: "none",
                minHeight: 38,
                fontSize: "12.5px",
                fontWeight: 600,
                color: C.sub,
                px: 2,
                transition: EASE,
                "&:hover": { backgroundColor: C.head },
              },
              "& .MuiTab-root[data-tab='categories'].Mui-selected": { color: C.blue },
              "& .MuiTab-root[data-tab='images'].Mui-selected": { color: C.teal },
            }}
          >
            <Tab value="categories" data-tab="categories" label="Categories" />
            <Tab value="images" data-tab="images" label="Gallery Images" />
          </Tabs>

          {activeTab === "categories" ? (
            <Box>
              {/* Controls */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                spacing={1.5}
                sx={{ mb: 2 }}
              >
                <TextField
                  size="small"
                  placeholder="Search categories"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  sx={{ width: { xs: "100%", sm: 260 }, ...fieldSx }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: C.muted }} />
                      </InputAdornment>
                    ),
                    endAdornment: categorySearch ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label="Clear search"
                          onClick={() => setCategorySearch("")}
                          sx={{ p: 0.25 }}
                        >
                          <CloseIcon sx={{ fontSize: 15, color: C.muted }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                />

                <Button
                  variant="contained"
                  startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
                  onClick={openAddCategory}
                  sx={primaryBtn}
                >
                  Add Category
                </Button>
              </Stack>

              {/* Categories Table */}
              <TableContainer
                sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflowX: "auto" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow
                      sx={{
                        backgroundColor: C.head,
                        "& th": {
                          fontWeight: 700,
                          fontSize: "12px",
                          color: C.sub,
                          py: 1.25,
                          borderBottom: `1px solid ${C.line}`,
                        },
                      }}
                    >
                      <TableCell sx={{ width: "50%" }}>Title</TableCell>
                      <TableCell sx={{ width: "15%" }}>Images</TableCell>
                      <TableCell sx={{ width: "35%" }} align="right">
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ py: 7, borderBottom: "none" }}>
                          <CircularProgress size={26} sx={{ color: ACCENT }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredCategories.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ borderBottom: "none" }}>
                          <EmptyState
                            icon={<InboxIcon sx={{ fontSize: 26, color: C.accent }} />}
                            title={categorySearch ? "No categories match your search" : "No categories yet"}
                            hint={categorySearch ? null : "Add a category to start uploading photos"}
                            action={
                              categorySearch ? (
                                <Button
                                  size="small"
                                  onClick={() => setCategorySearch("")}
                                  sx={{ textTransform: "none", fontSize: "12px", color: C.accent }}
                                >
                                  Clear search
                                </Button>
                              ) : (
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={openAddCategory}
                                  startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                                  sx={primaryBtn}
                                >
                                  Add your first category
                                </Button>
                              )
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCategories.map((cat) => {
                        const p = paletteFor(categories.findIndex((c) => c._id === cat._id));
                        const count = cat.data?.images?.length || 0;
                        return (
                          <TableRow
                            key={cat._id}
                            hover
                            sx={{
                              transition: "background-color 0.15s ease",
                              "&:hover": { backgroundColor: `${p.bg} !important` },
                              "&:last-of-type td": { borderBottom: "none" },
                              "& td": { borderBottom: `1px solid ${C.line}`, py: 1 },
                            }}
                          >
                            <TableCell sx={{ borderLeft: `3px solid ${p.fg}` }}>
                              <Stack direction="row" spacing={1.25} alignItems="center">
                                <Box
                                  sx={{
                                    width: 28,
                                    height: 28,
                                    flexShrink: 0,
                                    display: "grid",
                                    placeItems: "center",
                                    backgroundColor: p.bg,
                                    borderRadius: R_SM,
                                  }}
                                >
                                  <PhotosIcon sx={{ fontSize: 17, color: p.fg }} />
                                </Box>
                                <Typography sx={{ fontWeight: 600, fontSize: "12.5px", color: C.ink }}>
                                  {cat.data?.title || "-"}
                                </Typography>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <CountBadge fg={p.fg} bg={p.bg}>
                                {count} {count === 1 ? "image" : "images"}
                              </CountBadge>
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={0.25} justifyContent="flex-end" alignItems="center">
                                <Button
                                  size="small"
                                  onClick={() => openCategoryImages(cat)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                    color: C.teal,
                                    borderRadius: R_SM,
                                    px: 1,
                                    mr: 0.5,
                                    transition: EASE,
                                    "&:hover": { backgroundColor: C.tealBg },
                                  }}
                                >
                                  View images
                                </Button>
                                <Tooltip title="Edit" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => openEditCategory(cat)}
                                    sx={actionBtn(C.blue, C.blueBg)}
                                  >
                                    <EditIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => setDeleteCatTarget(cat)}
                                    sx={actionBtn(C.rose, C.roseBg)}
                                  >
                                    <DeleteIcon sx={{ fontSize: 18 }} />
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
            </Box>
          ) : (
            /* Gallery Images Tab */
            <Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                spacing={1.5}
                sx={{ mb: 2 }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 240 }, ...fieldSx }}>
                    <Select
                      displayEmpty
                      value={selectedCategoryId}
                      onChange={(e) => setSelectedCategoryId(e.target.value)}
                      MenuProps={menuProps}
                      renderValue={(val) => {
                        if (!val) {
                          return (
                            <Typography sx={{ color: C.muted, fontSize: "12.5px" }}>
                              Select category
                            </Typography>
                          );
                        }
                        return categories.find((c) => c._id === val)?.data?.title || val;
                      }}
                    >
                      {categories.length === 0 ? (
                        <MenuItem disabled sx={{ justifyContent: "center", py: 2, opacity: "1 !important" }}>
                          <Stack alignItems="center" spacing={0.5}>
                            <InboxIcon sx={{ fontSize: 28, color: C.muted }} />
                            <Typography sx={{ fontSize: "12px", color: C.muted }}>
                              No categories yet
                            </Typography>
                          </Stack>
                        </MenuItem>
                      ) : (
                        categories.map((cat, i) => (
                          <MenuItem key={cat._id} value={cat._id}>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                mr: 1.25,
                                borderRadius: "2px",
                                backgroundColor: paletteFor(i).fg,
                              }}
                            />
                            {cat.data?.title || "Unnamed Category"}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                  </FormControl>

                  {selectedCategory && (
                    <CountBadge fg={selectedPalette.fg} bg={selectedPalette.bg}>
                      {categoryImages.length} {categoryImages.length === 1 ? "image" : "images"}
                    </CountBadge>
                  )}
                </Stack>

                <Tooltip title={selectedCategoryId ? "" : "Select a category first"} arrow>
                  <span>
                    <Button
                      variant="contained"
                      disabled={!selectedCategoryId}
                      startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
                      onClick={() => {
                        setImageTitle("");
                        setImageUrl("");
                        setImageFileName("");
                        setImageError("");
                        setImgModalOpen(true);
                      }}
                      sx={{ ...primaryBtn, width: { xs: "100%", sm: "auto" } }}
                    >
                      Add Image
                    </Button>
                  </span>
                </Tooltip>
              </Stack>

              {!selectedCategoryId ? (
                <EmptyState
                  icon={<PhotosIcon sx={{ fontSize: 26, color: C.accent }} />}
                  title="Select a category to view its images"
                  hint="Use the dropdown above, or click View images in the Categories tab"
                />
              ) : categoryImages.length === 0 ? (
                <EmptyState
                  icon={<InboxIcon sx={{ fontSize: 26, color: C.accent }} />}
                  title="No images in this category yet"
                  action={
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                      onClick={() => {
                        setImageTitle("");
                        setImageUrl("");
                        setImageFileName("");
                        setImageError("");
                        setImgModalOpen(true);
                      }}
                      sx={primaryBtn}
                    >
                      Add first image
                    </Button>
                  }
                />
              ) : (
                <Grid container spacing={1.5}>
                  {categoryImages.map((img) => (
                    <Grid item xs={6} sm={4} md={3} key={img.id}>
                      <Box
                        sx={{
                          position: "relative",
                          overflow: "hidden",
                          border: `1px solid ${C.line}`,
                          borderTop: `3px solid ${selectedPalette.fg}`,
                          borderRadius: R,
                          backgroundColor: "#fff",
                          transition: EASE,
                          "&:hover": {
                            boxShadow: "0 6px 16px rgba(30,41,59,0.10)",
                            transform: "translateY(-2px)",
                          },
                          "&:hover .img-overlay, &:focus-within .img-overlay": { opacity: 1 },
                          "&:hover img": { transform: "scale(1.04)" },
                        }}
                      >
                        <Box sx={{ position: "relative", height: 140, overflow: "hidden", backgroundColor: C.head }}>
                          <Box
                            component="img"
                            src={img.url}
                            alt={img.title || "Gallery image"}
                            loading="lazy"
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                              transition: "transform 0.3s ease",
                            }}
                          />
                          <Box
                            className="img-overlay"
                            sx={{
                              position: "absolute",
                              inset: 0,
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "flex-end",
                              gap: 0.5,
                              p: 0.75,
                              opacity: 0,
                              background:
                                "linear-gradient(180deg, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0) 60%)",
                              transition: "opacity 0.2s ease",
                              "@media (hover: none)": { opacity: 1 },
                            }}
                          >
                            <Tooltip title="Preview" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setPreviewImage(img)}
                                sx={{
                                  color: "#fff",
                                  backgroundColor: C.blue,
                                  borderRadius: R_SM,
                                  p: 0.5,
                                  "&:hover": { backgroundColor: "#2459c4" },
                                }}
                              >
                                <ZoomIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteImage(img.id)}
                                sx={{
                                  color: "#fff",
                                  backgroundColor: C.rose,
                                  borderRadius: R_SM,
                                  p: 0.5,
                                  "&:hover": { backgroundColor: "#c92a4b" },
                                }}
                              >
                                <DeleteIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                        <Box sx={{ px: 1.25, py: 0.9 }}>
                          <Typography noWrap sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                            {img.title || "Untitled"}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}
        </Box>
      </Card>

      {/* Add / Edit Category Modal */}
      <Dialog
        open={catModalOpen}
        onClose={() => !saving && setCatModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <form onSubmit={handleSaveCategory}>
          {modalTopBar}
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "14.5px",
              fontWeight: 700,
              color: C.ink,
              py: 1.5,
              px: 2.5,
            }}
          >
            {editingCategory ? "Edit Category" : "Add New Category"}
            <IconButton
              size="small"
              aria-label="Close"
              onClick={() => !saving && setCatModalOpen(false)}
              sx={{ borderRadius: R_SM }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: 1, pb: 2 }}>
            <Typography sx={labelSx}>
              <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
              Category Name
            </Typography>
            <TextField
              fullWidth
              size="small"
              autoFocus
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => {
                setCategoryName(e.target.value);
                if (categoryError) setCategoryError("");
              }}
              error={Boolean(categoryError)}
              helperText={categoryError}
              sx={fieldSx}
            />
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: `1px solid ${C.line}`, backgroundColor: C.head }}
          >
            <Button
              variant="outlined"
              onClick={() => setCatModalOpen(false)}
              disabled={saving}
              sx={ghostBtn}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Saving..." : editingCategory ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Add Image Modal */}
      <Dialog
        open={imgModalOpen}
        onClose={() => !saving && setImgModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <form onSubmit={handleAddImage}>
          {modalTopBar}
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "14.5px",
              fontWeight: 700,
              color: C.ink,
              py: 1.5,
              px: 2.5,
            }}
          >
            Add Image
            <IconButton
              size="small"
              aria-label="Close"
              onClick={() => !saving && setImgModalOpen(false)}
              sx={{ borderRadius: R_SM }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: 1, pb: 2 }}>
            <Stack spacing={2}>
              <Box>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageFileSelect}
                />
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  sx={{
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: imageUrl ? 150 : 96,
                    cursor: "pointer",
                    border: `1.5px dashed ${imageUrl ? C.green : "#c5cddc"}`,
                    backgroundColor: imageUrl ? C.head : "#fafbff",
                    borderRadius: R,
                    transition: EASE,
                    "&:hover": { borderColor: C.accent, backgroundColor: C.accentBg },
                    "&:hover .change-hint": { opacity: 1 },
                    "&:focus-visible": { outline: `2px solid ${C.accent}`, outlineOffset: 2 },
                  }}
                >
                  {imageUrl ? (
                    <>
                      <Box
                        component="img"
                        src={imageUrl}
                        alt="Selected preview"
                        sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                      />
                      <Box
                        className="change-hint"
                        sx={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          py: 0.5,
                          textAlign: "center",
                          fontSize: "11.5px",
                          fontWeight: 600,
                          color: "#fff",
                          backgroundColor: "rgba(15,23,42,0.6)",
                          opacity: 0,
                          transition: "opacity 0.2s ease",
                          "@media (hover: none)": { opacity: 1 },
                        }}
                      >
                        {imageFileName || "Click to change image"}
                      </Box>
                    </>
                  ) : (
                    <Stack alignItems="center" spacing={0.5}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: R_SM,
                          backgroundColor: C.accent,
                          color: "#fff",
                        }}
                      >
                        <UploadIcon sx={{ fontSize: 20 }} />
                      </Box>
                      <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                        Choose Image File
                      </Typography>
                      <Typography sx={{ fontSize: "11px", color: C.muted }}>
                        Max file size 5MB
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Box>

              <Box>
                <Typography sx={labelSx}>Image Title</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter image caption (optional)"
                  value={imageTitle}
                  onChange={(e) => setImageTitle(e.target.value)}
                  sx={fieldSx}
                />
              </Box>

              <Box>
                <Typography sx={labelSx}>Or Image URL</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="https://..."
                  value={imageUrl.startsWith("data:") ? "" : imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (imageError) setImageError("");
                  }}
                  sx={fieldSx}
                />
              </Box>

              {imageError && (
                <Typography sx={{ fontSize: "11.5px", color: C.rose }}>{imageError}</Typography>
              )}
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: `1px solid ${C.line}`, backgroundColor: C.head }}
          >
            <Button
              variant="outlined"
              onClick={() => setImgModalOpen(false)}
              disabled={saving}
              sx={ghostBtn}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Uploading..." : "Upload"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Image Preview */}
      <Dialog
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden", backgroundColor: "#0f172a" } }}
      >
        <Box sx={{ position: "relative" }}>
          <IconButton
            size="small"
            aria-label="Close preview"
            onClick={() => setPreviewImage(null)}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              zIndex: 1,
              color: "#fff",
              backgroundColor: "rgba(15,23,42,0.6)",
              borderRadius: R_SM,
              "&:hover": { backgroundColor: "rgba(15,23,42,0.85)" },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
          <Box
            component="img"
            src={previewImage?.url}
            alt={previewImage?.title || "Preview"}
            sx={{ display: "block", maxWidth: "100%", maxHeight: "78vh", margin: "0 auto" }}
          />
          <Typography
            sx={{ px: 2, py: 1, fontSize: "12.5px", fontWeight: 600, color: "#e2e8f0" }}
          >
            {previewImage?.title || "Untitled"}
          </Typography>
        </Box>
      </Dialog>

      {/* Delete Category Confirmation */}
      <Dialog
        open={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R } }}
      >
        <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                backgroundColor: C.roseBg,
                borderRadius: R_SM,
              }}
            >
              <WarningIcon sx={{ fontSize: 20, color: C.rose }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: C.ink }}>
                Delete Category
              </Typography>
              <Typography sx={{ fontSize: "12.5px", color: C.sub, mt: 0.5 }}>
                Are you sure you want to delete{" "}
                <strong>{deleteCatTarget?.data?.title || "this category"}</strong>? All images inside
                it will be removed too.
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteCatTarget(null)} sx={ghostBtn}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDeleteCategory}
            sx={{
              ...primaryBtn,
              backgroundColor: C.rose,
              "&:hover": { backgroundColor: "#c92a4b" },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearWebsiteConfigurationNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearWebsiteConfigurationNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearWebsiteConfigurationNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearWebsiteConfigurationNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}