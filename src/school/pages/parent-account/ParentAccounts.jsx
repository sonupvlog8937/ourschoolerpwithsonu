import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import {
  clearParentAccountNotice,
  lookupParentStudent,
  manageParentAccount,
} from "../../../state/parentAccountSlice";

const R = "4px"; // single small radius used everywhere

const C = {
  brand: "#ef5a29",
  brandDark: "#d9481a",
  blue: "#2563eb",
  green: "#059669",
  purple: "#7c3aed",
  amber: "#d97706",
  pink: "#db2777",
  ink: "#1f2937",
  muted: "#6b7280",
  line: "#e5e7eb",
  bg: "#f1f4fa",
};

const generatePassword = () => {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 13,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease",
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${C.brand}22` },
    "&.Mui-focused fieldset": { borderColor: C.brand },
  },
};

const primaryBtn = (color = C.brand, hover = C.brandDark) => ({
  bgcolor: color,
  "&:hover": { bgcolor: hover },
  textTransform: "none",
  fontWeight: 600,
  fontSize: 12.5,
  borderRadius: R,
  boxShadow: "none",
  transition: "all .2s ease",
  "&.Mui-disabled": { bgcolor: "#e5e7eb", color: "#9ca3af" },
});

function InfoTile({ icon, label, value, color }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        p: 1.25,
        borderRadius: R,
        bgcolor: `${color}0d`,
        border: `1px solid ${color}33`,
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: R,
          bgcolor: color,
          color: "#fff",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          "& svg": { fontSize: 16 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 10.5, color: C.muted, lineHeight: 1.2 }}>{label}</Typography>
        <Typography
          sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink, wordBreak: "break-word" }}
        >
          {value || "—"}
        </Typography>
      </Box>
    </Box>
  );
}

function StepHeader({ n, title, color }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.25 }}>
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: R,
          bgcolor: color,
          color: "#fff",
          fontSize: 11.5,
          fontWeight: 700,
          display: "grid",
          placeItems: "center",
        }}
      >
        {n}
      </Box>
      <Typography sx={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{title}</Typography>
    </Box>
  );
}

export default function ParentAccounts() {
  const dispatch = useDispatch();
  const { lookupResult, lookupLoading, saving, error, success } = useSelector(
    (state) => state.parentAccount
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setPassword("");
    dispatch(lookupParentStudent(username.trim()));
  };

  const handleManageSubmit = async (e) => {
    e.preventDefault();
    if (!lookupResult?.student?._id || !password.trim()) return;
    const action = await dispatch(
      manageParentAccount({
        studentId: lookupResult.student._id,
        password: password.trim(),
      })
    );
    if (!action.error) {
      setPassword("");
    }
  };

  const student = lookupResult?.student;
  const parentAccount = lookupResult?.parentAccount;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lookupResult?.derivedParentUsername || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      /* clipboard not available */
    }
  };

  const handleGenerate = () => {
    setPassword(generatePassword());
    setShowPassword(true);
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: C.bg, minHeight: "100%" }}>
      <Box
        sx={{
          maxWidth: 660,
          borderRadius: R,
          border: `1px solid ${C.line}`,
          bgcolor: "#fff",
          overflow: "hidden",
          boxShadow: "0 1px 3px rgba(16,24,40,.06)",
        }}
      >
        {/* Colour strip */}
        <Box
          sx={{
            height: 4,
            background: `linear-gradient(90deg, ${C.brand}, ${C.amber}, ${C.green}, ${C.blue}, ${C.purple})`,
          }}
        />

        {/* Header */}
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            borderBottom: `1px solid ${C.line}`,
          }}
        >
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: R,
              bgcolor: `${C.purple}18`,
              color: C.purple,
              display: "grid",
              placeItems: "center",
            }}
          >
            <PeopleOutlineIcon sx={{ fontSize: 19 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>
              Parent Account Manager
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: C.muted }}>
              Create a parent login or reset its password
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 2.5 }}>
          {/* Step 1 */}
          <StepHeader n="1" title="Find the student" color={C.blue} />
          <Box
            component="form"
            onSubmit={handleLookup}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <TextField
              fullWidth
              size="small"
              autoFocus
              placeholder="Student username, e.g. S_8127@jirs"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={fieldSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 17, color: "#9ca3af" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={lookupLoading || !username.trim()}
              sx={{ ...primaryBtn(C.blue, "#1d4ed8"), px: 2.25, py: 0.85, whiteSpace: "nowrap" }}
            >
              {lookupLoading ? <CircularProgress size={16} color="inherit" /> : "Look up"}
            </Button>
          </Box>
          <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.75 }}>
            Parent username is made from the child&apos;s username as{" "}
            <Box
              component="code"
              sx={{
                px: 0.6,
                borderRadius: R,
                bgcolor: `${C.pink}12`,
                color: C.pink,
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              P_&lt;username&gt;
            </Box>{" "}
            and linked automatically.
          </Typography>

          {/* Result */}
          {student && (
            <Box
              sx={{
                mt: 2.5,
                borderRadius: R,
                border: `1px solid ${C.line}`,
                overflow: "hidden",
                animation: "fadeIn .25s ease",
                "@keyframes fadeIn": {
                  from: { opacity: 0, transform: "translateY(4px)" },
                  to: { opacity: 1, transform: "none" },
                },
              }}
            >
              {/* Student header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 1,
                  p: 1.5,
                  background: `linear-gradient(90deg, ${C.blue}12, ${C.purple}12)`,
                  borderBottom: `1px solid ${C.line}`,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: R,
                      bgcolor: C.purple,
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 15,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {(student.name || "?").charAt(0).toUpperCase()}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: C.ink }}>
                      {student.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: C.muted }}>
                      Class {student.className} {student.section} · Adm. No {student.admissionNo}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  size="small"
                  label={parentAccount ? `Parent login: ${parentAccount.status}` : "Not created"}
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 600,
                    borderRadius: R,
                    bgcolor: parentAccount ? "#dcfce7" : "#fef3c7",
                    color: parentAccount ? "#166534" : "#92400e",
                  }}
                />
              </Box>

              {/* Details */}
              <Box
                sx={{
                  p: 1.5,
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1,
                }}
              >
                <InfoTile
                  icon={<SchoolOutlinedIcon />}
                  label="Student username"
                  value={student.username}
                  color={C.blue}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    p: 1.25,
                    borderRadius: R,
                    bgcolor: `${C.brand}0d`,
                    border: `1px solid ${C.brand}33`,
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: R,
                      bgcolor: C.brand,
                      color: "#fff",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <PersonOutlineIcon sx={{ fontSize: 16 }} />
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontSize: 10.5, color: C.muted, lineHeight: 1.2 }}>
                      Parent username
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: C.brand,
                        wordBreak: "break-all",
                      }}
                    >
                      {lookupResult.derivedParentUsername}
                    </Typography>
                  </Box>
                  <Tooltip title={copied ? "Copied" : "Copy username"}>
                    <IconButton size="small" onClick={handleCopy} sx={{ color: C.brand }}>
                      <ContentCopyOutlinedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
                <InfoTile
                  icon={<FamilyRestroomIcon />}
                  label="Father / Mother"
                  value={`${student.fatherName || "—"} / ${student.motherName || "—"}`}
                  color={C.green}
                />
                <InfoTile
                  icon={<PhoneOutlinedIcon />}
                  label="Mobile"
                  value={student.mobileNumber}
                  color={C.pink}
                />
              </Box>

              {/* Step 2 */}
              <Box sx={{ p: 1.5, pt: 0.5 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: R,
                    bgcolor: `${C.green}0d`,
                    border: `1px dashed ${C.green}66`,
                  }}
                >
                  <StepHeader
                    n="2"
                    title={parentAccount ? "Reset password" : "Set initial password"}
                    color={C.green}
                  />
                  <Box
                    component="form"
                    onSubmit={handleManageSubmit}
                    sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}
                  >
                    <TextField
                      size="small"
                      type={showPassword ? "text" : "password"}
                      placeholder={
                        parentAccount ? "Enter new password to reset" : "Set initial password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      sx={{ ...fieldSx, flex: 1, minWidth: 210 }}
                      helperText={
                        password && password.trim().length < 4 ? "Minimum 4 characters" : " "
                      }
                      FormHelperTextProps={{ sx: { fontSize: 11, mx: 0.5, mt: 0.25 } }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlinedIcon sx={{ fontSize: 16, color: "#9ca3af" }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <Tooltip title="Generate password">
                              <IconButton size="small" onClick={handleGenerate}>
                                <AutorenewOutlinedIcon sx={{ fontSize: 16, color: C.purple }} />
                              </IconButton>
                            </Tooltip>
                            <IconButton
                              size="small"
                              onClick={() => setShowPassword((prev) => !prev)}
                              edge="end"
                            >
                              {showPassword ? (
                                <VisibilityOffOutlinedIcon sx={{ fontSize: 17 }} />
                              ) : (
                                <VisibilityOutlinedIcon sx={{ fontSize: 17 }} />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving || password.trim().length < 4}
                      sx={{
                        ...primaryBtn(parentAccount ? C.amber : C.green, parentAccount ? "#b45309" : "#047857"),
                        px: 2.25,
                        py: 0.85,
                        alignSelf: "flex-start",
                      }}
                    >
                      {saving
                        ? "Saving..."
                        : parentAccount
                          ? "Reset password"
                          : "Create parent login"}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearParentAccountNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearParentAccountNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}