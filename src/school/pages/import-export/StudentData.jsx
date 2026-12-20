import React, { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import { clearImportExportNotice, importStudentData } from "../../../state/importExportSlice";

const ACCENT = "#4f46e5";
const ACCENT_HOVER = "#4338ca";
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50MB

const SAMPLE_HEADERS = [
  "session", "username", "student_class", "section", "roll_no", "first_name", "last_name",
  "sms_number", "whatsapp_number", "other_number", "student_status", "admission_no",
  "registration_no", "admission_session", "admission_date", "date_of_birth", "gender",
  "mode_of_transport", "father_name", "father_aadhar", "father_occupation", "father_email",
  "father_qualifications", "mother_name", "mother_aadhar", "mother_occupation", "mother_email",
  "mother_qualifications", "student_current_address", "student_permanent_address", "status",
  "admitted_in_class", "biometeric_id", "biometeric_shift", "religion", "category", "caste",
  "nationality", "only_child", "medium", "aadhar_no", "house_name", "blood_group",
  "weight_kg", "height_cm", "dissability", "health_allergies", "guardian_name",
  "guardian_relation", "guardian_occupation", "guardian_email", "guardian_address",
  "guardian_qualifications", "additional_info", "hostel_room_type", "recent_medical_issues",
  "email", "relevant_medical_document", "previous_school_name", "previous_class",
  "board_or_university", "passing_year", "percentage_marks", "place", "reference",
  "previous_school_leave_reason", "class_of_leaving", "section_of_leaving", "date_of_leaving",
  "leaving_reason", "academic_leaving_year",
];

const SAMPLE_ROWS = [
  [
    "2022-2023", "GMSS22", "LKG", "D", 0, "ANSHU KUMARI", 0,
    "7766554433", "7744332211", 0, "currentlystudying", "1979",
    "7450", "2022-2023", "2019/05/20", "2015/05/20", "Male",
    "self", "KK ranjan", "334456677", "Business", "abctest@gmail.com",
    "Graduate", "Hello", "65754543535", "Housewife", "mother@gmail.com",
    "Graduate", "MUUBARAKPUR, PO+PS-MARHOWRAH SARAN BIHAR 841418", "MUUBARAKPUR, PO+PS-MARHOWRAH SARAN BIHAR 841418", "TRUE",
    "Class 1", "GMSS13", "Shift-1", "HINDU", "ST", "aaaaa",
    "Indian", "yes", "english", "54545445", "", "a",
    25, 3.5, "", "", "",
    "", "a", "a", "a",
    "a", "", "", "",
    "", "", "", "LKG",
    "", "", "", "", "",
    "", "", "", "",
    "", "",
  ],
  [
    "2022-2023", "GMSS24", "LKG", "D", 2, "NITU KUMARI", 0,
    "8899776655", 0, 0, "currentlystudying", "1937",
    "7451", "2022-2023", "2019/05/21", "2016/05/21", "Female",
    "self", "CHOTTE", "424242442", "Job", "abctest@gmail.com",
    "Graduate", "KIRAN DEVI", "3443434343", "Job", "mother@gmail.com",
    "Graduate", "NEW COLONY MARHOWRAH CHAPRA", "NEW COLONY MARHOWRAH CHAPRA", "TRUE",
    "Class 2", "GMSS14", "Shift-2", "HINDU", "General", "aaaaa",
    "Indian", "no", "english", "54545445", "", "b",
    26, 4.5, "", "", "",
    "", "", "", "",
    "", "", "", "",
    "", "", "", "",
    "", "", "", "", "",
    "", "", "", "",
    "", "",
  ],
];

export default function StudentData() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { saving = false, importResult = null, error = null, success = null } = useSelector(
    (state) => state.importExport || {}
  );

  const [selectedFile, setSelectedFile] = useState(null);
  const [localError, setLocalError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setLocalError("");
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError("File size exceeds maximum limit of 50MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleDownloadSample = (e) => {
    e.preventDefault();
    const worksheet = XLSX.utils.aoa_to_sheet([SAMPLE_HEADERS, ...SAMPLE_ROWS]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, "student_data_sample.xlsx");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setLocalError("Please choose an Excel/CSV file first.");
      return;
    }
    setLocalError("");

    try {
      console.log("Reading file:", selectedFile.name, selectedFile.type, selectedFile.size);
      const buffer = await selectedFile.arrayBuffer();
      console.log("File buffer read successfully, size:", buffer.byteLength);
      
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setLocalError("The selected file contains no sheets.");
        return;
      }

      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" });
      console.log("Parsed rows from Excel:", rows.length, "rows");
      console.log("First row sample:", rows[0]);
      
      if (!rows.length) {
        setLocalError("No student rows found in the selected file.");
        return;
      }

      console.log("Dispatching importStudentData with", rows.length, "rows");
      const result = await dispatch(
        importStudentData({
          fileName: selectedFile.name,
          rows,
        })
      );

      console.log("Import result:", result);
      
      if (!result.error) {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Error during file upload:", err);
      setLocalError(err?.message || "Unable to read the selected file.");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(160deg, #eef2ff 0%, #f8fafc 45%, #fff7ed 100%)", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          borderTop: "3px solid #4f46e5",
          maxWidth: 760,
          mx: "auto",
          border: "1px solid #e5e7eb",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.07)",
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography
            sx={{ fontSize: "13px", fontWeight: 700, color: "#4338ca", background: "#eef2ff", borderLeft: "4px solid #db2777", borderRadius: "3px", px: 1.25, py: 0.75, mb: 1.5 }}
          >
            Upload Student
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5 }}>
            {[
              ["1. Download the sample", "#eff6ff", "#1d4ed8"],
              ["2. Fill in your data", "#fff7ed", "#c2410c"],
              ["3. Choose the file and upload", "#ecfdf5", "#047857"],
            ].map(([text, bg, color]) => (
              <Box key={text} sx={{ flex: 1, fontSize: "12px", fontWeight: 600, textAlign: "center", p: 0.75, borderRadius: "3px", backgroundColor: bg, color }}>
                {text}
              </Box>
            ))}
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (!file) return;
                if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
                  setLocalError("Please drop an Excel or CSV file.");
                  return;
                }
                handleFileChange({ target: { files: [file], value: "" } });
              }}
              sx={{
                flex: 1,
                transition: "all .2s ease",
                "&:hover": { borderColor: "#4f46e5", backgroundColor: "#eef2ff" },
                display: "flex",
                alignItems: "center",
                border: "2px dashed #4f46e566",
                borderRadius: "4px",
                px: 1,
                py: 1,
                minWidth: { xs: "100%", sm: 290 },
                backgroundColor: "#ffffff",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                hidden
                onChange={handleFileChange}
              />
              <Button
                variant="outlined"
                size="small"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  color: "#4338ca",
                  backgroundColor: "#eef2ff",
                  borderColor: "#4f46e5",
                  flexShrink: 0,
                  borderRadius: "3px",
                  py: 0.25,
                  px: 1.25,
                  mr: 1.25,
                  minWidth: "auto",
                  "&:hover": { backgroundColor: "#fff", borderColor: "#4338ca" },
                }}
              >
                Choose File
              </Button>
              <Typography
                sx={{
                  fontSize: "12.5px",
                  color: selectedFile ? "#1e293b" : "#64748b",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {selectedFile ? selectedFile.name : "Drop file here or choose"}
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={handleUpload}
              disabled={saving}
              sx={{
                background: `linear-gradient(90deg, ${ACCENT}, #db2777)`,
                color: "#fff",
                transition: "all .2s ease",
                "&:hover": { backgroundColor: ACCENT_HOVER, transform: "translateY(-1px)" },
                "&.Mui-disabled": { opacity: 0.55, color: "#fff" },
                textTransform: "none",
                fontWeight: 500,
                fontSize: "12px",
                borderRadius: "4px",
                px: 2.5,
                height: 35,
                boxShadow: "none",
              }}
            >
              {saving ? "Uploading..." : "Upload"}
            </Button>
          </Stack>

          <Typography sx={{ fontSize: "11.5px", color: "#64748b", mt: 0.75, mb: 1.25 }}>
            Max file size: 50MB
          </Typography>

          <Link
            href="#download-sample"
            underline="hover"
            onClick={handleDownloadSample}
            sx={{
              display: "inline-block",
              fontSize: "12px",
              color: "#1d4ed8",
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "3px",
              px: 1.25,
              py: 0.5,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Download Sample
          </Link>

          {localError && (
            <Alert severity="error" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {localError}
            </Alert>
          )}

          {importResult && (
            <Alert severity="success" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {`Imported: ${importResult.importedCount || 0}, Updated: ${importResult.updatedCount || 0}, Skipped: ${importResult.skippedCount || 0}`}
              {importResult.errors?.length > 0 && (
                <Box component="ul" sx={{ m: 0, mt: 1, pl: 2.5, fontSize: "12px" }}>
                  {importResult.errors.map((errMsg, idx) => (
                    <li key={idx}>{errMsg}</li>
                  ))}
                </Box>
              )}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearImportExportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearImportExportNotice())}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearImportExportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearImportExportNotice())}
          variant="filled"
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}