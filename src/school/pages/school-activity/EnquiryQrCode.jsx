import React, { useContext, useMemo, useState } from "react";
import { AuthContext } from "../../../context/AuthContext";
import { QRCodeSVG } from "qrcode.react";
import {
  Alert, Box, Button, Card, CardContent, Stack, Typography,
} from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { ActivityPage } from "./activityUi";

const getSchoolId = (user) => {
  if (!user) return null;
  if (user?.school?._id) return user.school._id;
  if (user?.schoolId) return user.schoolId;
  if (user?.school_id) return user.school_id;
  if (user?.school?.id) return user.school.id;
  if (typeof user?.school === "string") return user.school;
  if (user?.id && user?.role === "SCHOOL") return user.id;
  return user?.schoolId || user?.school?._id || null;
};

export default function EnquiryQrCode() {
  const { user } = useContext(AuthContext);
  const [copied, setCopied] = useState(false);

  const schoolId = getSchoolId(user);
  const formUrl = useMemo(() => {
    const url = new URL(`${window.location.origin}/admission-form`);
    if (schoolId) url.searchParams.set("school", schoolId);
    return url.toString();
  }, [schoolId]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(formUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <ActivityPage
      title="Enquiry QR Code"
      subtitle="Share this QR code so parents can submit admission enquiries online"
    >
      {!schoolId && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          School ID could not be determined from your account. The link below may not work until the school parameter is set.
        </Alert>
      )}
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems="flex-start">
        <Card variant="outlined" sx={{ p: 3, textAlign: "center", minWidth: 280 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} color="error.main" sx={{ mb: 0.5 }}>
              {user?.school_name || user?.school?.name || "School"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Admission Enquiry Form
            </Typography>
            <Box sx={{ my: 2, display: "inline-block", p: 1.5, bgcolor: "#fff", borderRadius: 1, border: "1px solid #eee" }}>
              <QRCodeSVG value={formUrl} size={200} />
            </Box>
            <Button
              size="small" variant="outlined" startIcon={<ContentCopy />}
              onClick={copyLink} sx={{ mb: 1 }}
            >
              {copied ? "Copied!" : "Copy Link"}
            </Button>
            <Typography variant="caption" display="block" color="text.secondary" sx={{ wordBreak: "break-all" }}>
              {formUrl}
            </Typography>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ p: 3, flex: 1, minWidth: 260 }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
              How it works
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              1. Print or display this QR code at your reception / notice board.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              2. Parents scan the code with their phone camera — no app needed.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              3. They fill the online admission enquiry form and submit it.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              4. Submitted enquiries appear under <b>School Activity → Admission Query</b>.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </ActivityPage>
  );
}
