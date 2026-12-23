import React from "react";
import { Box } from "@mui/material";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export const CARD_W = 220;
export const CARD_H = 346;

export const DEFAULT_ID_FIELDS = {
  idNo: true,
  name: true,
  designation: true,
  fatherName: true,
  motherName: false,
  contact: true,
  address: false,
  dob: false,
  gender: false,
  bloodGroup: false,
  schoolLogo: true,
  affiliation: true,
};

export const DEFAULT_ID_SIZES = {
  photo: 100,
  name: 100,
  detail: 100,
  idNo: 100,
};

export const DEFAULT_FONT_CONFIG = {
  schoolNameColor: "",
  schoolNameSize: 12,
  addressColor: "",
  addressSize: 7.5,
  affiliationColor: "",
  affiliationSize: 7,
  staffNameColor: "",
  detailColor: "",
  idNoColor: "",
};

export const STAFF_ID_TEMPLATES = [
  {
    id: "navy-gold",
    label: "Royal Navy & Gold",
    darkBottom: true,
    schoolNameColor: "#b91c1c",
    addressColor: "#1e293b",
    affiliationColor: "#b45309",
    staffNameColor: "#7c2d12",
    detailColor: "#ffffff",
    idNoColor: "#1e293b",
    principalColor: "#ffffff",
    detailsTop: 207,
  },
  {
    id: "orange-wave",
    label: "Saffron Wave",
    darkBottom: false,
    schoolNameColor: "#111827",
    addressColor: "#1e293b",
    affiliationColor: "#1e293b",
    staffNameColor: "#1e3a8a",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#1e293b",
    detailsTop: 205,
  },
  {
    id: "green-wave",
    label: "Emerald Green",
    darkBottom: false,
    schoolNameColor: "#0f172a",
    addressColor: "#1e293b",
    affiliationColor: "#14532d",
    staffNameColor: "#15803d",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#14532d",
    detailsTop: 205,
  },
  {
    id: "yellow-arc",
    label: "Sunshine Gold",
    darkBottom: false,
    schoolNameColor: "#111827",
    addressColor: "#1e293b",
    affiliationColor: "#1e293b",
    staffNameColor: "#1e3a8a",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#1e293b",
    detailsTop: 205,
  },
  {
    id: "red-silver",
    label: "Crimson Silver",
    darkBottom: false,
    schoolNameColor: "#7f1d1d",
    addressColor: "#1e293b",
    affiliationColor: "#475569",
    staffNameColor: "#b91c1c",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#ffffff",
    detailsTop: 205,
  },
  {
    id: "sky-blue",
    label: "Ocean Sky Blue",
    darkBottom: false,
    schoolNameColor: "#0c4a6e",
    addressColor: "#1e293b",
    affiliationColor: "#0c4a6e",
    staffNameColor: "#0369a1",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#0c4a6e",
    detailsTop: 205,
  },
  {
    id: "saffron-curve",
    label: "Amber Swoop",
    darkBottom: false,
    schoolNameColor: "#111827",
    addressColor: "#1e293b",
    affiliationColor: "#1e293b",
    staffNameColor: "#1e3a8a",
    detailColor: "#111827",
    idNoColor: "#1e293b",
    principalColor: "#1e293b",
    detailsTop: 205,
  },
];

export const getTemplateById = (id) =>
  STAFF_ID_TEMPLATES.find((t) => t.id === id) || STAFF_ID_TEMPLATES[0];

/**
 * Pure inline SVG background for each of the 7 colorful templates (viewBox 0 0 220 346).
 * Used identically in thumbnails, live React preview, Print window, and PDF export.
 */
export function getTemplateSvgMarkup(templateId) {
  switch (templateId) {
    case "navy-gold":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="ng-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fbbf24"/>
              <stop offset="50%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
            <linearGradient id="ng-navy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1e2259"/>
              <stop offset="100%" stop-color="#0f1238"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <!-- Top-right navy + gold corner -->
          <path d="M168,0 L220,0 L220,86 C202,60 185,32 168,0 Z" fill="url(#ng-navy)"/>
          <path d="M158,0 L169,0 C186,32 203,60 220,86 L220,97 C198,70 177,36 158,0 Z" fill="url(#ng-gold)"/>
          <!-- Left sweeping navy + gold ribbon -->
          <path d="M0,62 C20,104 38,154 62,202 L46,202 C25,160 12,118 0,88 Z" fill="url(#ng-navy)"/>
          <path d="M0,108 C10,140 16,174 28,202 L0,202 Z" fill="url(#ng-gold)"/>
          <!-- Right subtle golden accent above dark band -->
          <path d="M220,146 C208,164 201,182 198,202 L208,202 C210,185 214,170 220,158 Z" fill="url(#ng-navy)"/>
          <path d="M182,136 C198,158 202,180 192,202 L176,202 C188,182 187,160 176,142 Z" fill="url(#ng-gold)"/>
          <!-- Dark Navy Bottom Section -->
          <rect x="0" y="200" width="220" height="146" fill="url(#ng-navy)"/>
          <!-- Flowing golden ribbon lines inside dark band -->
          <path d="M0,224 C55,244 105,305 162,300 C188,298 206,288 220,280" fill="none" stroke="#f59e0b" stroke-width="1.4" opacity="0.85"/>
          <path d="M0,229 C55,250 105,310 162,305 C188,303 206,293 220,285" fill="none" stroke="#fbbf24" stroke-width="1" opacity="0.7"/>
          <path d="M0,234 C55,256 105,315 162,310 C188,308 206,298 220,290" fill="none" stroke="#d97706" stroke-width="0.9" opacity="0.65"/>
          <path d="M0,239 C55,262 105,320 162,315 C188,313 206,303 220,295" fill="none" stroke="#fbbf24" stroke-width="0.7" opacity="0.5"/>
          <path d="M0,244 C55,268 105,325 162,320 C188,318 206,308 220,300" fill="none" stroke="#f59e0b" stroke-width="0.6" opacity="0.4"/>
        </svg>`;

    case "orange-wave":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="ow-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f97316"/>
              <stop offset="100%" stop-color="#fbbf24"/>
            </linearGradient>
            <linearGradient id="ow-bot" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ea580c"/>
              <stop offset="60%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#fde047"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,0 L220,0 L220,82 C168,36 74,34 0,68 Z" fill="#fed7aa" opacity="0.7"/>
          <path d="M0,0 L220,0 L220,66 C162,24 72,22 0,56 Z" fill="url(#ow-top)"/>
          <path d="M0,270 C54,306 142,326 220,298 L220,346 L0,346 Z" fill="#fed7aa" opacity="0.75"/>
          <path d="M0,284 C58,318 148,334 220,308 L220,346 L0,346 Z" fill="url(#ow-bot)"/>
        </svg>`;

    case "green-wave":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="gw-top" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#15803d"/>
              <stop offset="55%" stop-color="#22c55e"/>
              <stop offset="100%" stop-color="#86efac"/>
            </linearGradient>
            <linearGradient id="gw-bot" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#16a34a"/>
              <stop offset="100%" stop-color="#4ade80"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,0 L220,0 L220,68 C158,38 78,90 0,62 Z" fill="#bbf7d0" opacity="0.8"/>
          <path d="M0,0 L220,0 L220,56 C152,24 74,80 0,50 Z" fill="url(#gw-top)"/>
          <path d="M0,278 C64,250 144,296 220,264 L220,346 L0,346 Z" fill="#dcfce7"/>
          <path d="M0,296 C62,272 146,314 220,284 L220,346 L0,346 Z" fill="#86efac" opacity="0.65"/>
          <path d="M0,312 C68,292 148,328 220,304 L220,346 L0,346 Z" fill="url(#gw-bot)"/>
        </svg>`;

    case "yellow-arc":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="ya-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#facc15"/>
              <stop offset="100%" stop-color="#fde047"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,0 L220,0 L220,60 C170,118 68,120 0,56 Z" fill="#e2e8f0" opacity="0.55"/>
          <path d="M0,0 L220,0 L220,48 C168,108 68,110 0,46 Z" fill="url(#ya-top)"/>
          <!-- Decorative violet arc on left edge -->
          <circle cx="-12" cy="176" r="46" fill="none" stroke="#6d597a" stroke-width="2.2" opacity="0.7"/>
          <circle cx="-14" cy="176" r="34" fill="none" stroke="#9b89b3" stroke-width="1.5" opacity="0.55"/>
          <rect x="0" y="316" width="220" height="30" fill="#fde047"/>
        </svg>`;

    case "red-silver":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="rs-gray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f1f5f9"/>
              <stop offset="100%" stop-color="#94a3b8"/>
            </linearGradient>
            <linearGradient id="rs-red" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="55%" stop-color="#dc2626"/>
              <stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,186 C70,224 148,246 220,248 L220,346 L0,346 Z" fill="url(#rs-gray)" opacity="0.72"/>
          <path d="M0,258 C78,274 152,276 220,264 L220,346 L0,346 Z" fill="#ffffff" opacity="0.9"/>
          <path d="M0,264 C78,280 152,282 220,270 L220,346 L0,346 Z" fill="url(#rs-red)"/>
        </svg>`;

    case "sky-blue":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="sb-top" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="50%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0ea5e9"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,0 L220,0 L220,56 C160,36 74,40 0,68 Z" fill="#bae6fd" opacity="0.8"/>
          <path d="M0,0 L220,0 L220,44 C158,24 72,28 0,56 Z" fill="url(#sb-top)"/>
          <circle cx="188" cy="54" r="5" fill="#7dd3fc" opacity="0.65"/>
          <circle cx="204" cy="48" r="3" fill="#38bdf8" opacity="0.55"/>
          <circle cx="20" cy="64" r="4" fill="#7dd3fc" opacity="0.55"/>
          <rect x="0" y="324" width="220" height="22" fill="#e0f2fe"/>
          <rect x="0" y="330" width="220" height="16" fill="url(#sb-top)"/>
          <rect x="0" y="324" width="132" height="5" fill="#0284c7"/>
        </svg>`;

    case "saffron-curve":
    default:
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 346" preserveAspectRatio="none" style="width:100%;height:100%;display:block;">
          <defs>
            <linearGradient id="sc-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="55%" stop-color="#f97316"/>
              <stop offset="100%" stop-color="#ea580c"/>
            </linearGradient>
          </defs>
          <rect width="220" height="346" fill="#ffffff"/>
          <path d="M0,0 L220,0 L220,214 C204,132 144,68 0,54 Z" fill="#fed7aa" opacity="0.85"/>
          <path d="M0,0 L220,0 L220,174 C196,104 136,52 0,44 Z" fill="url(#sc-top)"/>
          <path d="M220,256 L220,346 L186,346 C206,320 215,288 220,256 Z" fill="#fed7aa" opacity="0.6"/>
          <path d="M0,322 L38,346 L0,346 Z" fill="url(#sc-top)"/>
        </svg>`;
  }
}

export const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function resolveCardColors(template, customizeFont, fontConfig = {}) {
  const pick = (customVal, fallback) =>
    customizeFont && customVal ? customVal : fallback;
  return {
    schoolNameColor: pick(fontConfig.schoolNameColor, template.schoolNameColor),
    addressColor: pick(fontConfig.addressColor, template.addressColor),
    affiliationColor: pick(fontConfig.affiliationColor, template.affiliationColor),
    staffNameColor: pick(fontConfig.staffNameColor, template.staffNameColor),
    detailColor: pick(fontConfig.detailColor, template.detailColor),
    idNoColor: pick(fontConfig.idNoColor, template.idNoColor),
    principalColor: template.principalColor,
    schoolNameSize: customizeFont ? Number(fontConfig.schoolNameSize) || 12 : 12,
    addressSize: customizeFont ? Number(fontConfig.addressSize) || 7.5 : 7.5,
    affiliationSize: customizeFont ? Number(fontConfig.affiliationSize) || 7 : 7,
  };
}

export function buildDetailRows(staffData = {}, idFields = DEFAULT_ID_FIELDS) {
  const rows = [];
  if (idFields.designation) {
    rows.push(["Designation", (staffData.designation || staffData.staffRole || "-").toUpperCase()]);
  }
  if (idFields.contact && (staffData.contactNumber || staffData.whatsappNumber)) {
    rows.push(["Mobile No.", staffData.contactNumber || staffData.whatsappNumber]);
  }
  if (idFields.fatherName && staffData.fatherName) {
    rows.push(["F/H Name", String(staffData.fatherName).toUpperCase()]);
  }
  if (idFields.motherName && staffData.motherName) {
    rows.push(["Mother's Name", String(staffData.motherName).toUpperCase()]);
  }
  if (idFields.dob && staffData.dateOfBirth) {
    rows.push(["D.O.B.", staffData.dateOfBirth]);
  }
  if (idFields.gender && staffData.gender) {
    rows.push(["Gender", staffData.gender]);
  }
  if (idFields.bloodGroup && staffData.bloodGroup) {
    rows.push(["Blood Group", staffData.bloodGroup]);
  }
  if (idFields.address && (staffData.currentAddress || staffData.permanentAddress || staffData.address)) {
    rows.push(["Address", staffData.currentAddress || staffData.permanentAddress || staffData.address]);
  }
  return rows;
}

export function buildAffiliationLine(schoolInfo = {}) {
  const parts = [];
  if (schoolInfo.affiliationNo) parts.push(`Aff. No.: ${schoolInfo.affiliationNo}`);
  if (schoolInfo.registrationNo) parts.push(`Reg. No.: ${schoolInfo.registrationNo}`);
  return parts.join(" | ");
}

/**
 * Thumbnail preview of a background template for the ID Card Settings picker.
 */
export function TemplateThumbnail({ templateId }) {
  return (
    <Box
      sx={{ width: "100%", height: "100%", pointerEvents: "none" }}
      dangerouslySetInnerHTML={{ __html: getTemplateSvgMarkup(templateId) }}
    />
  );
}

/**
 * Live React Staff ID Card component (220x346px CR80 portrait ratio).
 */
export function StaffIdCard({
  staff = {},
  schoolInfo = {},
  presetId = "navy-gold",
  customBg = "",
  customizeFont = false,
  fontConfig = DEFAULT_FONT_CONFIG,
  idFields = DEFAULT_ID_FIELDS,
  idSizes = DEFAULT_ID_SIZES,
}) {
  const template = getTemplateById(presetId);
  const colors = resolveCardColors(template, customizeFont, fontConfig);
  const details = buildDetailRows(staff, idFields);
  const regLine = buildAffiliationLine(schoolInfo);

  const photoScale = Math.max(50, Math.min(150, Number(idSizes.photo) || 100)) / 100;
  const nameScale = Math.max(60, Math.min(160, Number(idSizes.name) || 100)) / 100;
  const detailScale = Math.max(60, Math.min(150, Number(idSizes.detail) || 100)) / 100;
  const idNoScale = Math.max(60, Math.min(150, Number(idSizes.idNo) || 100)) / 100;

  const photoW = Math.round(62 * photoScale);
  const photoH = Math.round(74 * photoScale);
  const idValue = staff.employeeNo || staff.username || "-";
  const staffName = String(staff.name || "STAFF NAME").toUpperCase();
  const schoolName = String(schoolInfo.name || "SCHOOL NAME").toUpperCase();
  const schoolAddress = String(schoolInfo.address || "").toUpperCase();
  const schoolPhone = schoolInfo.phone || "";

  return (
    <Box
      sx={{
        position: "relative",
        width: CARD_W,
        height: CARD_H,
        borderRadius: "6px",
        overflow: "hidden",
        boxShadow: "0 4px 14px rgba(15,23,42,0.16)",
        border: "1px solid #cbd5e1",
        bgcolor: "#fff",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      {/* Vector / Custom Background */}
      {presetId === "custom" && customBg ? (
        <Box
          component="img"
          src={customBg}
          alt="ID Background"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 0,
          }}
        />
      ) : (
        <Box
          sx={{ position: "absolute", inset: 0, zIndex: 0 }}
          dangerouslySetInnerHTML={{ __html: getTemplateSvgMarkup(template.id) }}
        />
      )}

      {/* Foreground Content */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Affiliation / Reg No. */}
        <Box
          sx={{
            minHeight: 14,
            px: 1.2,
            pt: 0.6,
            textAlign: "right",
            fontSize: `${colors.affiliationSize}px`,
            fontWeight: 700,
            color: colors.affiliationColor,
            lineHeight: 1.1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {idFields.affiliation && regLine ? regLine : ""}
        </Box>

        {/* School Name, Address & Phone */}
        <Box sx={{ px: 1.2, textAlign: "center", mt: 0.2 }}>
          <Box
            sx={{
              fontSize: `${colors.schoolNameSize}px`,
              fontWeight: 800,
              color: colors.schoolNameColor,
              lineHeight: 1.15,
              letterSpacing: "0.2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {schoolName}
          </Box>
          {schoolAddress && (
            <Box
              sx={{
                fontSize: `${colors.addressSize}px`,
                fontWeight: 600,
                color: colors.addressColor,
                lineHeight: 1.2,
                mt: 0.3,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {schoolAddress}
            </Box>
          )}
          {schoolPhone && (
            <Box
              sx={{
                fontSize: `${colors.addressSize}px`,
                fontWeight: 700,
                color: colors.addressColor,
                lineHeight: 1.2,
                mt: 0.15,
              }}
            >
              Ph. : {schoolPhone}
            </Box>
          )}
        </Box>

        {/* Middle Row: School Logo (left) | Photo (center) | Vertical ID No. (right) */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mt: 1,
            minHeight: Math.max(76, photoH),
            px: 1,
          }}
        >
          {/* Left Circular School Logo */}
          {idFields.schoolLogo && schoolInfo.logo && (
            <Box
              sx={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                width: 40,
                height: 40,
                borderRadius: "50%",
                bgcolor: "#fff",
                border: "1.5px solid #cbd5e1",
                boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 0.25,
              }}
            >
              <Box
                component="img"
                src={schoolInfo.logo}
                alt="Logo"
                sx={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "50%" }}
              />
            </Box>
          )}

          {/* Center Portrait Staff Photo */}
          <Box
            sx={{
              width: photoW,
              height: photoH,
              borderRadius: "4px",
              border: "1.5px solid #94a3b8",
              bgcolor: "#f1f5f9",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 6px rgba(15,23,42,0.12)",
            }}
          >
            {staff.photo ? (
              <Box
                component="img"
                src={staff.photo}
                alt={staffName}
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <Box sx={{ fontSize: 22, fontWeight: 700, color: "#94a3b8" }}>
                {staffName.charAt(0)}
              </Box>
            )}
          </Box>

          {/* Right Vertical ID No. */}
          {idFields.idNo && (
            <Box
              sx={{
                position: "absolute",
                left: `calc(50% + ${Math.round(photoW / 2) + 4}px)`,
                top: "50%",
                transform: "translateY(-50%) rotate(180deg)",
                writingMode: "vertical-rl",
                fontSize: `${7.5 * idNoScale}px`,
                fontWeight: 700,
                color: colors.idNoColor,
                whiteSpace: "nowrap",
                letterSpacing: "0.2px",
              }}
            >
              ID No.:{idValue}
            </Box>
          )}
        </Box>

        {/* Staff Name */}
        {idFields.name && (
          <Box
            sx={{
              textAlign: "center",
              px: 1.2,
              mt: 0.9,
              fontSize: `${11.5 * nameScale}px`,
              fontWeight: 800,
              color: colors.staffNameColor,
              lineHeight: 1.15,
              letterSpacing: "0.2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {staffName}
          </Box>
        )}

        {/* Details Block */}
        <Box
          sx={{
            position: "absolute",
            top: template.detailsTop,
            left: 12,
            right: 12,
            bottom: 36,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            gap: 0.35,
          }}
        >
          {details.map(([label, val]) => (
            <Box
              key={label}
              sx={{
                display: "flex",
                alignItems: "flex-start",
                fontSize: `${8.2 * detailScale}px`,
                lineHeight: 1.32,
                color: colors.detailColor,
                fontWeight: 600,
              }}
            >
              <Box sx={{ width: 66, flexShrink: 0, fontWeight: 700 }}>{label}</Box>
              <Box sx={{ width: 8, flexShrink: 0 }}>:</Box>
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  wordBreak: "break-word",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {val}
              </Box>
            </Box>
          ))}
        </Box>

        {/* Bottom-Right Principal Signature */}
        <Box
          sx={{
            position: "absolute",
            right: 10,
            bottom: 5,
            textAlign: "center",
            minWidth: 54,
          }}
        >
          {schoolInfo.principalSignature ? (
            <Box
              component="img"
              src={schoolInfo.principalSignature}
              alt="Principal"
              sx={{
                height: 17,
                maxWidth: 64,
                objectFit: "contain",
                display: "block",
                mx: "auto",
                filter:
                  template.darkBottom || template.id === "red-silver"
                    ? "brightness(0) invert(1)"
                    : "none",
              }}
            />
          ) : (
            <Box
              sx={{
                height: 12,
                borderBottom: `1px solid ${colors.principalColor}`,
                width: 48,
                mx: "auto",
                mb: 0.2,
                opacity: 0.6,
              }}
            />
          )}
          <Box
            sx={{
              fontSize: "7px",
              fontWeight: 700,
              color: colors.principalColor,
              letterSpacing: "0.4px",
              lineHeight: 1.1,
            }}
          >
            PRINCIPAL
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/**
 * Build standalone HTML for a single ID card (identical to React StaffIdCard).
 */
export function buildStaffIdCardHtml({
  staff = {},
  schoolInfo = {},
  presetId = "navy-gold",
  customBg = "",
  customizeFont = false,
  fontConfig = DEFAULT_FONT_CONFIG,
  idFields = DEFAULT_ID_FIELDS,
  idSizes = DEFAULT_ID_SIZES,
}) {
  const template = getTemplateById(presetId);
  const colors = resolveCardColors(template, customizeFont, fontConfig);
  const details = buildDetailRows(staff, idFields);
  const regLine = buildAffiliationLine(schoolInfo);

  const photoScale = Math.max(50, Math.min(150, Number(idSizes.photo) || 100)) / 100;
  const nameScale = Math.max(60, Math.min(160, Number(idSizes.name) || 100)) / 100;
  const detailScale = Math.max(60, Math.min(150, Number(idSizes.detail) || 100)) / 100;
  const idNoScale = Math.max(60, Math.min(150, Number(idSizes.idNo) || 100)) / 100;

  const photoW = Math.round(62 * photoScale);
  const photoH = Math.round(74 * photoScale);
  const idValue = escapeHtml(staff.employeeNo || staff.username || "-");
  const staffName = escapeHtml(String(staff.name || "STAFF NAME").toUpperCase());
  const schoolName = escapeHtml(String(schoolInfo.name || "SCHOOL NAME").toUpperCase());
  const schoolAddress = escapeHtml(String(schoolInfo.address || "").toUpperCase());
  const schoolPhone = escapeHtml(schoolInfo.phone || "");

  const bgLayer =
    presetId === "custom" && customBg
      ? `<img src="${escapeHtml(customBg)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;" />`
      : `<div style="position:absolute;inset:0;z-index:0;">${getTemplateSvgMarkup(template.id)}</div>`;

  const logoHtml =
    idFields.schoolLogo && schoolInfo.logo
      ? `<div style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;background:#fff;border:1.5px solid #cbd5e1;box-shadow:0 1px 4px rgba(0,0,0,0.12);overflow:hidden;display:flex;align-items:center;justify-content:center;padding:2px;box-sizing:border-box;">
          <img src="${escapeHtml(schoolInfo.logo)}" crossorigin="anonymous" style="width:100%;height:100%;object-fit:contain;border-radius:50%;" />
        </div>`
      : "";

  const photoHtml = staff.photo
    ? `<img src="${escapeHtml(staff.photo)}" crossorigin="anonymous" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<div style="font-size:22px;font-weight:700;color:#94a3b8;">${staffName.charAt(0)}</div>`;

  const idNoHtml = idFields.idNo
    ? `<div style="position:absolute;left:calc(50% + ${Math.round(photoW / 2) + 4}px);top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;font-size:${(7.5 * idNoScale).toFixed(1)}px;font-weight:700;color:${colors.idNoColor};white-space:nowrap;letter-spacing:0.2px;">ID No.:${idValue}</div>`
    : "";

  const detailsHtml = details
    .map(
      ([label, val]) => `
      <div style="display:flex;align-items:flex-start;font-size:${(8.2 * detailScale).toFixed(1)}px;line-height:1.32;color:${colors.detailColor};font-weight:600;margin-bottom:2px;">
        <div style="width:66px;flex-shrink:0;font-weight:700;">${escapeHtml(label)}</div>
        <div style="width:8px;flex-shrink:0;">:</div>
        <div style="flex:1;min-width:0;word-break:break-word;">${escapeHtml(val)}</div>
      </div>`
    )
    .join("");

  const sigFilter =
    template.darkBottom || template.id === "red-silver"
      ? "filter:brightness(0) invert(1);"
      : "";
  const sigHtml = schoolInfo.principalSignature
    ? `<img src="${escapeHtml(schoolInfo.principalSignature)}" crossorigin="anonymous" style="height:17px;max-width:64px;object-fit:contain;display:block;margin:0 auto;${sigFilter}" />`
    : `<div style="height:12px;border-bottom:1px solid ${colors.principalColor};width:48px;margin:0 auto 2px;opacity:0.6;"></div>`;

  return `
    <div class="staff-id-card" style="position:relative;width:${CARD_W}px;height:${CARD_H}px;border-radius:6px;overflow:hidden;border:1px solid #cbd5e1;background:#fff;font-family:'Segoe UI',Arial,sans-serif;box-sizing:border-box;page-break-inside:avoid;">
      ${bgLayer}
      <div style="position:relative;z-index:1;width:100%;height:100%;display:flex;flex-direction:column;box-sizing:border-box;">
        <div style="min-height:14px;padding:4px 10px 0;text-align:right;font-size:${colors.affiliationSize}px;font-weight:700;color:${colors.affiliationColor};line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${idFields.affiliation && regLine ? escapeHtml(regLine) : ""}
        </div>
        <div style="padding:2px 10px 0;text-align:center;">
          <div style="font-size:${colors.schoolNameSize}px;font-weight:800;color:${colors.schoolNameColor};line-height:1.15;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${schoolName}</div>
          ${schoolAddress ? `<div style="font-size:${colors.addressSize}px;font-weight:600;color:${colors.addressColor};line-height:1.2;margin-top:2px;">${schoolAddress}</div>` : ""}
          ${schoolPhone ? `<div style="font-size:${colors.addressSize}px;font-weight:700;color:${colors.addressColor};line-height:1.2;margin-top:1px;">Ph. : ${schoolPhone}</div>` : ""}
        </div>
        <div style="position:relative;display:flex;align-items:center;justify-content:center;margin-top:8px;min-height:${Math.max(76, photoH)}px;padding:0 8px;">
          ${logoHtml}
          <div style="width:${photoW}px;height:${photoH}px;border-radius:4px;border:1.5px solid #94a3b8;background:#f1f5f9;overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.12);">
            ${photoHtml}
          </div>
          ${idNoHtml}
        </div>
        ${
          idFields.name
            ? `<div style="text-align:center;padding:0 10px;margin-top:7px;font-size:${(11.5 * nameScale).toFixed(1)}px;font-weight:800;color:${colors.staffNameColor};line-height:1.15;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${staffName}</div>`
            : ""
        }
        <div style="position:absolute;top:${template.detailsTop}px;left:12px;right:12px;bottom:36px;overflow:hidden;">
          ${detailsHtml}
        </div>
        <div style="position:absolute;right:10px;bottom:5px;text-align:center;min-width:54px;">
          ${sigHtml}
          <div style="font-size:7px;font-weight:700;color:${colors.principalColor};letter-spacing:0.4px;line-height:1.1;">PRINCIPAL</div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Open print dialog with A4 Landscape sheet (5 cards per row at CR80 portrait ratio).
 */
export function printStaffIdCards({
  staffList = [],
  schoolInfo = {},
  presetId,
  customBg,
  customizeFont,
  fontConfig,
  idFields,
  idSizes,
}) {
  const win = window.open("", "_blank", "width=1180,height=780");
  if (!win) return false;

  const cardsHtml = staffList
    .map((row) =>
      buildStaffIdCardHtml({
        staff: row.data || row,
        schoolInfo,
        presetId,
        customBg,
        customizeFont,
        fontConfig,
        idFields,
        idSizes,
      })
    )
    .join("");

  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Staff ID Cards</title>
        <style>
          @page { size: A4 landscape; margin: 8mm; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { margin: 0; padding: 10px; background: #fff; font-family: 'Segoe UI', Arial, sans-serif; }
          .sheet { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-start; }
          .staff-id-card { transform-origin: top left; }
          @media print {
            body { padding: 0; }
            .sheet { gap: 4mm; }
            .staff-id-card { width: 54mm !important; height: 85mm !important; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">${cardsHtml}</div>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 450);
  return true;
}

/**
 * Download high-resolution A4 Landscape PDF (5 cards per row, 2 rows = 10 per page).
 */
export async function downloadStaffIdCardsPdf({
  staffList = [],
  schoolInfo = {},
  presetId,
  customBg,
  customizeFont,
  fontConfig,
  idFields,
  idSizes,
}) {
  if (!staffList.length) return;

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-9999px";
  container.style.top = "0";
  container.style.zIndex = "-1";
  container.style.display = "flex";
  container.style.gap = "12px";
  document.body.appendChild(container);

  try {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const cardWmm = 54;
    const cardHmm = 85;
    const cols = 5;
    const rowsPerPage = 2;
    const marginX = 7.5;
    const marginY = 12;
    const gapX = 3;
    const gapY = 14;

    for (let i = 0; i < staffList.length; i += 1) {
      const row = staffList[i];
      container.innerHTML = buildStaffIdCardHtml({
        staff: row.data || row,
        schoolInfo,
        presetId,
        customBg,
        customizeFont,
        fontConfig,
        idFields,
        idSizes,
      });

      const cardEl = container.firstElementChild;
      // Wait for images inside the card to settle
      const imgs = Array.from(cardEl.querySelectorAll("img"));
      await Promise.all(
        imgs.map(
          (img) =>
            new Promise((resolve) => {
              if (img.complete) return resolve();
              img.onload = () => resolve();
              img.onerror = () => resolve();
            })
        )
      );

      const canvas = await html2canvas(cardEl, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");

      const pageIndex = Math.floor(i / (cols * rowsPerPage));
      const posInPage = i % (cols * rowsPerPage);
      if (i > 0 && posInPage === 0) {
        doc.addPage();
      }
      const col = posInPage % cols;
      const rowIdx = Math.floor(posInPage / cols);
      const x = marginX + col * (cardWmm + gapX);
      const y = marginY + rowIdx * (cardHmm + gapY);

      doc.addImage(imgData, "PNG", x, y, cardWmm, cardHmm);
      if (pageIndex < 0) break;
    }

    doc.save(`Staff_ID_Cards_${new Date().toISOString().slice(0, 10)}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}
