import React, { useRef } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import { Close } from "@mui/icons-material";

const PRIMARY_ORANGE = "#f26522";

function openNativeDatePicker(inputRef) {
  const input = inputRef?.current;
  if (!input) return;
  input.focus();
  try {
    if (typeof input.showPicker === "function") {
      input.showPicker();
    }
  } catch {
    // Ignore when browser blocks programmatic showPicker outside user gesture
  }
}

export default function ReportDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  height = 38,
  minWidth,
  fontSize = 11.5,
  sx = {},
}) {
  const startRef = useRef(null);
  const endRef = useRef(null);

  const boxSx = {
    position: "relative",
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    height,
    px: 1,
    border: "1px solid #d9d9d9",
    borderRadius: "2px",
    bgcolor: "#fff",
    cursor: "pointer",
    "&:hover": { borderColor: PRIMARY_ORANGE },
    "&:focus-within": {
      borderColor: PRIMARY_ORANGE,
      boxShadow: `0 0 0 0.5px ${PRIMARY_ORANGE}`,
    },
  };

  const labelSx = {
    position: "absolute",
    top: -8,
    left: 7,
    px: 0.5,
    bgcolor: "#fff",
    fontSize: 10.5,
    fontWeight: 600,
    color: "#475569",
    lineHeight: 1.2,
    pointerEvents: "none",
    whiteSpace: "nowrap",
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        ...(minWidth ? { minWidth } : {}),
        ...sx,
      }}
    >
      <Box sx={boxSx} onClick={() => openNativeDatePicker(startRef)}>
        <Typography component="span" sx={labelSx}>
          Start Date
        </Typography>
        <input
          ref={startRef}
          type="date"
          aria-label="Start Date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => onStartDateChange(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            minWidth: 0,
            fontSize,
            color: startDate ? "#1e293b" : "#64748b",
            background: "transparent",
            cursor: "pointer",
          }}
        />
        {startDate && (
          <IconButton
            size="small"
            aria-label="Clear start date"
            onClick={(e) => {
              e.stopPropagation();
              onStartDateChange("");
            }}
            sx={{ p: 0.25, ml: 0.25 }}
          >
            <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
          </IconButton>
        )}
      </Box>

      <Box sx={boxSx} onClick={() => openNativeDatePicker(endRef)}>
        <Typography component="span" sx={labelSx}>
          End Date
        </Typography>
        <input
          ref={endRef}
          type="date"
          aria-label="End Date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => onEndDateChange(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            minWidth: 0,
            fontSize,
            color: endDate ? "#1e293b" : "#64748b",
            background: "transparent",
            cursor: "pointer",
          }}
        />
        {endDate && (
          <IconButton
            size="small"
            aria-label="Clear end date"
            onClick={(e) => {
              e.stopPropagation();
              onEndDateChange("");
            }}
            sx={{ p: 0.25, ml: 0.25 }}
          >
            <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
          </IconButton>
        )}
      </Box>
    </Box>
  );
}
