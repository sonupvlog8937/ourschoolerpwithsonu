import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ChevronLeft,
  ChevronRight,
  Close,
  CloudUpload,
  CloudUploadOutlined,
  Delete,
  PhotoLibraryOutlined,
  Search,
  ZoomOutMap,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";
import {
  clearGalleryNotice,
  deleteGalleryImage,
  fetchGalleryImages,
  uploadGalleryImage,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PALETTE = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6"];
const COLORS = { ok: "#10b981", danger: "#ef4444", muted: "#64748b", purple: "#8b5cf6" };

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

const previewNavSx = {
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  zIndex: 1,
  borderRadius: R,
  color: "#fff",
  bgcolor: "rgba(0,0,0,.45)",
  "&:hover": { bgcolor: "rgba(99,102,241,.85)" },
  "&.Mui-disabled": { opacity: 0.3, color: "#fff" },
};

export default function Gallery() {
  useDocumentTitle("Photo Gallery");
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const {
    galleryImages,
    galleryLoading,
    galleryUploading,
    galleryDeletingId,
    galleryError,
    gallerySuccess,
  } = useSelector((state) => state.communication);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [localError, setLocalError] = useState("");
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    dispatch(fetchGalleryImages());
  }, [dispatch]);

  const visibleImages = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return galleryImages;
    return galleryImages.filter((image) => String(image.fileName || "").toLowerCase().includes(text));
  }, [galleryImages, query]);

  const previewIndex = previewId ? visibleImages.findIndex((image) => image._id === previewId) : -1;
  const previewImage = previewIndex >= 0 ? visibleImages[previewIndex] : null;
  const busy = galleryUploading || Boolean(progress);

  // Uploads one file after another; used by the file picker and drag & drop
  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setLocalError("");
    const valid = [];
    let skipped = 0;
    files.forEach((file) => {
      if (file.type.startsWith("image/") && file.size <= MAX_IMAGE_BYTES) valid.push(file);
      else skipped += 1;
    });
    if (skipped) {
      setLocalError(
        valid.length
          ? `${skipped} file(s) skipped. Only images up to 5 MB are allowed.`
          : "Please select valid image files of 5 MB or smaller."
      );
    }
    if (!valid.length) return;

    for (let index = 0; index < valid.length; index += 1) {
      setProgress({ done: index, total: valid.length });
      try {
        // eslint-disable-next-line no-await-in-loop
        await dispatch(uploadGalleryImage(valid[index])).unwrap();
      } catch {
        // The rejected thunk message is displayed in the page notification.
        break;
      }
    }
    setProgress(null);
  };

  const handleFileSelect = (event) => {
    const { files } = event.target;
    const picked = Array.from(files || []);
    event.target.value = "";
    uploadFiles(picked);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!busy) uploadFiles(event.dataTransfer.files);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteGalleryImage(deleteTarget._id)).unwrap();
      if (previewId === deleteTarget._id) setPreviewId(null);
      setDeleteTarget(null);
    } catch {
      // Keep the confirmation open so the failed action can be retried.
    }
  };

  const showPreviewAt = (index) => {
    if (index >= 0 && index < visibleImages.length) setPreviewId(visibleImages[index]._id);
  };

  const handlePreviewKey = (event) => {
    if (event.key === "ArrowLeft") showPreviewAt(previewIndex - 1);
    if (event.key === "ArrowRight") showPreviewAt(previewIndex + 1);
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearGalleryNotice());
  };

  const openPicker = () => fileInputRef.current?.click();

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Photo Gallery"
              subtitle="Upload and manage school photos"
              accent={ACCENT}
              icon={PhotoLibraryOutlined}
              actions={
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<CloudUpload sx={{ fontSize: 16 }} />}
                  onClick={openPicker}
                  disabled={busy}
                  sx={gradientBtn("#f4511e", "#f59e0b")}
                >
                  {busy
                    ? `Uploading${progress ? ` ${progress.done + 1}/${progress.total}` : ""}...`
                    : "Upload photos"}
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<PhotoLibraryOutlined sx={{ fontSize: 20 }} />} label="Total photos" value={galleryImages.length} color={PALETTE[0]} />
              <StatBox icon={<Search sx={{ fontSize: 20 }} />} label="Showing" value={visibleImages.length} color={PALETTE[1]} />
            </Stack>
            <input ref={fileInputRef} hidden multiple type="file" accept="image/*" onChange={handleFileSelect} />
          </CardContent>
        </Card>

        <Card sx={cardSx(COLORS.purple)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Drop zone */}
            <Box
              role="button"
              tabIndex={0}
              onClick={openPicker}
              onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), openPicker())}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              sx={{
                mb: 2,
                py: 1.75,
                px: 2,
                cursor: busy ? "progress" : "pointer",
                textAlign: "center",
                borderRadius: R,
                border: `1.5px dashed ${alpha(COLORS.purple, dragging ? 0.9 : 0.45)}`,
                bgcolor: alpha(COLORS.purple, dragging ? 0.12 : 0.04),
                transition: `all .25s ${EASE}`,
                "&:hover": { bgcolor: alpha(COLORS.purple, 0.09), borderColor: COLORS.purple },
                "&:focus-visible": { outline: `2px solid ${COLORS.purple}`, outlineOffset: 2 },
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                <CloudUploadOutlined sx={{ fontSize: 24, color: COLORS.purple }} />
                <Typography fontSize={12} fontWeight={700} color="#6d28d9">
                  {dragging ? "Drop photos to upload" : "Click to choose or drag photos here"}
                </Typography>
                <Chip size="small" label="Max 5 MB each" sx={tagSx(COLORS.purple)} />
              </Stack>
            </Box>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ sm: "center" }} justifyContent="space-between" sx={{ mb: 1.75 }}>
              <Typography sx={{ fontSize: 11.5, color: COLORS.muted }}>Click a photo to view it larger.</Typography>
              <TextField
                size="small"
                placeholder="Search by file name"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                sx={{ ...fieldSx(COLORS.purple), width: { xs: "100%", sm: 260 } }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: COLORS.purple }} /></InputAdornment>,
                }}
              />
            </Stack>

            {galleryLoading ? (
              <Grid container spacing={1.5}>
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={item}>
                    <Skeleton variant="rounded" sx={{ borderRadius: R, aspectRatio: "4 / 3", height: "auto" }} />
                  </Grid>
                ))}
              </Grid>
            ) : visibleImages.length > 0 || busy ? (
              <Grid container spacing={1.5}>
                {busy && (
                  <Grid item xs={6} sm={4} md={3} lg={2}>
                    <Box sx={{ aspectRatio: "4 / 3", borderRadius: R, border: `1px dashed ${alpha(COLORS.purple, 0.6)}`, bgcolor: alpha(COLORS.purple, 0.06), display: "grid", placeItems: "center", textAlign: "center", p: 1 }}>
                      <Box>
                        <CloudUpload sx={{ fontSize: 22, color: COLORS.purple }} />
                        <Typography fontSize={10.5} fontWeight={700} color="#6d28d9">
                          Uploading{progress ? ` ${progress.done + 1} of ${progress.total}` : ""}...
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
                {visibleImages.map((image, index) => {
                  const color = PALETTE[index % PALETTE.length];
                  return (
                    <Grid item xs={6} sm={4} md={3} lg={2} key={image._id}>
                      <Box
                        sx={{
                          position: "relative",
                          overflow: "hidden",
                          aspectRatio: "4 / 3",
                          borderRadius: R,
                          bgcolor: "#f1f3f6",
                          border: `1px solid ${alpha(color, 0.35)}`,
                          borderTop: `3px solid ${color}`,
                          transition: `box-shadow .25s ${EASE}, transform .25s ${EASE}`,
                          "&:hover": { boxShadow: `0 8px 20px -10px ${alpha(color, 0.8)}`, transform: "translateY(-2px)" },
                          "&:hover .gallery-image-actions": { opacity: 1 },
                        }}
                      >
                        <Box
                          component="img"
                          src={image.imageUrl}
                          alt={image.fileName || "School gallery image"}
                          loading="lazy"
                          onClick={() => setPreviewId(image._id)}
                          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block", cursor: "zoom-in" }}
                        />
                        <Stack
                          className="gallery-image-actions"
                          direction="row"
                          justifyContent="flex-end"
                          spacing={0.5}
                          sx={{
                            position: "absolute",
                            inset: 0,
                            p: 0.5,
                            pointerEvents: "none",
                            opacity: { xs: 1, md: 0 },
                            transition: "opacity 160ms ease",
                            background: "linear-gradient(180deg,rgba(0,0,0,.4),transparent 45%)",
                          }}
                        >
                          <Tooltip title="View larger">
                            <IconButton
                              size="small"
                              aria-label="View larger"
                              onClick={() => setPreviewId(image._id)}
                              sx={{ pointerEvents: "auto", alignSelf: "flex-start", borderRadius: R, color: "#fff", bgcolor: "rgba(0,0,0,.4)", "&:hover": { bgcolor: "rgba(99,102,241,.85)" } }}
                            >
                              <ZoomOutMap sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete image">
                            <span style={{ alignSelf: "flex-start" }}>
                              <IconButton
                                size="small"
                                aria-label="Delete gallery image"
                                onClick={() => setDeleteTarget(image)}
                                disabled={galleryDeletingId === image._id}
                                sx={{ pointerEvents: "auto", borderRadius: R, color: "#fff", bgcolor: "rgba(0,0,0,.4)", "&:hover": { bgcolor: "rgba(220,38,38,.9)" } }}
                              >
                                <Delete sx={{ fontSize: 16 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </Box>
                      {image.fileName && (
                        <Typography
                          sx={{ display: "block", mt: 0.5, px: 0.25, fontSize: 10.5, fontWeight: 600, color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                          title={image.fileName}
                        >
                          {image.fileName}
                        </Typography>
                      )}
                    </Grid>
                  );
                })}
              </Grid>
            ) : (
              <Box sx={{ border: `1px solid ${alpha(COLORS.purple, 0.25)}`, borderRadius: R, bgcolor: "#fff" }}>
                <EmptyState
                  icon={PhotoLibraryOutlined}
                  title={query ? "No matching photos" : "No photos yet"}
                  hint={query ? "Try a different file name." : "Upload photos to build your school gallery."}
                />
              </Box>
            )}

            <Box sx={{ pt: 1.5, textAlign: "right" }}>
              <Chip size="small" label={`${visibleImages.length} photos`} sx={tagSx(COLORS.muted)} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Preview with previous / next */}
      <Dialog
        open={Boolean(previewImage)}
        onClose={() => setPreviewId(null)}
        onKeyDown={handlePreviewKey}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${PALETTE[Math.max(previewIndex, 0) % PALETTE.length]}` } }}
      >
        <DialogContent sx={{ position: "relative", p: 1, bgcolor: "#111" }}>
          <IconButton
            aria-label="Close image preview"
            onClick={() => setPreviewId(null)}
            sx={{ position: "absolute", right: 8, top: 8, zIndex: 1, borderRadius: R, color: "#fff", bgcolor: "rgba(0,0,0,.45)", "&:hover": { bgcolor: "rgba(239,68,68,.85)" } }}
          >
            <Close sx={{ fontSize: 20 }} />
          </IconButton>
          <IconButton aria-label="Previous photo" onClick={() => showPreviewAt(previewIndex - 1)} disabled={previewIndex <= 0} sx={{ ...previewNavSx, left: 8 }}>
            <ChevronLeft />
          </IconButton>
          <IconButton aria-label="Next photo" onClick={() => showPreviewAt(previewIndex + 1)} disabled={previewIndex >= visibleImages.length - 1} sx={{ ...previewNavSx, right: 8 }}>
            <ChevronRight />
          </IconButton>
          {previewImage && (
            <Box
              component="img"
              src={previewImage.imageUrl}
              alt={previewImage.fileName || "School gallery image"}
              sx={{ display: "block", maxWidth: "100%", maxHeight: "78vh", mx: "auto", objectFit: "contain" }}
            />
          )}
        </DialogContent>
        {previewImage && (
          <DialogActions sx={{ px: 2, py: 1, justifyContent: "space-between", bgcolor: "#fff" }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", overflowWrap: "anywhere" }}>
              {previewImage.fileName || "Photo"}
            </Typography>
            <Chip size="small" label={`${previewIndex + 1} of ${visibleImages.length}`} sx={tagSx(COLORS.purple)} />
          </DialogActions>
        )}
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete photo?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Delete “{deleteTarget?.fileName || "this gallery image"}”? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleDelete}
            disabled={Boolean(galleryDeletingId)}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(localError || galleryError || gallerySuccess)}
        autoHideDuration={4500}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={localError || galleryError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {localError || galleryError || gallerySuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}