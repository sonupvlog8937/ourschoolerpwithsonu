import React from "react";
import { GlobalStyles } from "@mui/material";

/* Exam module ka common look: rang, smooth animation, kam rounded corners. Screen only, print par asar nahi. */
const RAINBOW = "linear-gradient(90deg,#4f46e5,#06b6d4,#16a34a,#f59e0b,#ef4444,#db2777,#4f46e5)";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const ROOT = ":is(.exam-ui, .MuiDialog-root, .MuiPopover-root, .MuiAutocomplete-popper)";

const styles = {
  "@keyframes examFlow": { to: { backgroundPosition: "200% 50%" } },
  "@keyframes examRise": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
  "@media screen": {
    [`${ROOT} :is(.MuiPaper-root, .MuiCard-root, .MuiButton-root, .MuiIconButton-root, .MuiChip-root, .MuiOutlinedInput-root, .MuiAlert-root)`]: { borderRadius: "3px" },
    [`${ROOT} .MuiButton-root`]: { transition: `transform .22s ${EASE}, box-shadow .22s ${EASE}, filter .22s, background-color .22s` },
    [`${ROOT} .MuiButton-root:hover`]: { transform: "translateY(-1px)" },
    [`${ROOT} .MuiButton-root:active`]: { transform: "scale(.97)" },
    [`${ROOT} .MuiButton-contained:not(.Mui-disabled):hover`]: { filter: "saturate(1.25) brightness(1.05)" },
    [`${ROOT} :is(.MuiChip-root, .MuiIconButton-root)`]: { transition: `all .2s ${EASE}` },
    [`${ROOT} .MuiChip-root:hover`]: { filter: "saturate(1.3)" },
    [`${ROOT} .MuiTableRow-root`]: { transition: `background-color .2s ${EASE}` },
    [`${ROOT} .MuiTableBody-root .MuiTableRow-root:hover`]: { backgroundColor: "#eef2ff" },
    [`${ROOT} .MuiTabs-indicator`]: { height: 3, background: RAINBOW, backgroundSize: "200% 100%", animation: "examFlow 5s linear infinite", transition: `all .35s ${EASE}` },
    [`${ROOT} .MuiTab-root`]: { minHeight: 38, fontSize: 12, textTransform: "none", transition: "color .2s, background-color .2s" },
    [`${ROOT} .MuiTab-root:hover`]: { backgroundColor: "#f5f3ff", color: "#7c3aed" },
    [`${ROOT} :is(.MuiMenuItem-root, .MuiAutocomplete-option)`]: { fontSize: 12, transition: "padding .18s, background-color .18s" },
    [`${ROOT} :is(.MuiMenuItem-root, .MuiAutocomplete-option):hover`]: { paddingLeft: 20, backgroundColor: "#fdf2f8" },
    [`${ROOT} :is(.MuiCheckbox-root, .MuiRadio-root).Mui-checked`]: { color: "#7c3aed" },
    [`${ROOT} .MuiDialog-paper`]: { borderTop: "3px solid #7c3aed", animation: `examRise .3s ${EASE}` },
    [`${ROOT} *::-webkit-scrollbar`]: { width: 7, height: 7 },
    [`${ROOT} *::-webkit-scrollbar-thumb`]: { background: "linear-gradient(135deg,#6366f1,#ec4899)", borderRadius: 2 },
    [`${ROOT} *::-webkit-scrollbar-track`]: { background: "#f1f5f9" },
  },
  "@media (prefers-reduced-motion: reduce)": {
    [`${ROOT}, ${ROOT} *`]: { animation: "none !important", transition: "none !important" },
  },
};

export default function ExamFx() {
  return <GlobalStyles styles={styles} />;
}
