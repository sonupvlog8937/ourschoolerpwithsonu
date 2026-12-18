import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box, Button, Chip, Dialog, DialogActions, DialogContent, Grid, IconButton,
  Paper, Stack, Tooltip, Typography,
} from '@mui/material';
import {
  Check as CheckIcon,
  Close as CloseIcon,
  ContentCopy as CopyIcon,
  FamilyRestroom as ParentIcon,
  Key as KeyIcon,
  Print as PrintIcon,
  School as StudentIcon,
  Security as SecurityIcon,
  Visibility as EyeIcon,
  VisibilityOff as EyeOffIcon,
} from '@mui/icons-material';

const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899)';

const copyToClipboard = async (text) => {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
};

function CredentialCard({ title, icon: Icon, username, email, password, accent, soft, border, copiedKey, onCopy, showPass, onTogglePass }) {
  const userKey = `${title}-user`;
  const passKey = `${title}-pass`;
  const allKey = `${title}-all`;

  return (
    <Paper elevation={0} sx={{
      p: 1.6, borderRadius: R, height: '100%',
      background: `linear-gradient(180deg, ${soft} 0%, #ffffff 55%)`,
      border: `1px solid ${border}`, borderTop: `3px solid ${accent}`,
    }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.2 }}>
        <Stack direction="row" spacing={0.9} alignItems="center">
          <Box sx={{ width: 28, height: 28, borderRadius: R, display: 'grid', placeItems: 'center', bgcolor: accent, color: '#fff' }}>
            <Icon sx={{ fontSize: 16 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: '12px', fontWeight: 800, color: accent, lineHeight: 1.1 }}>{title}</Typography>
            <Typography sx={{ fontSize: '10px', color: '#64748b' }}>Portal Access</Typography>
          </Box>
        </Stack>
        <Tooltip title={copiedKey === allKey ? 'Copied!' : `Copy ${title} credentials`}>
          <Button
            size="small"
            variant="outlined"
            startIcon={copiedKey === allKey ? <CheckIcon sx={{ fontSize: 13 }} /> : <CopyIcon sx={{ fontSize: 12 }} />}
            onClick={() => onCopy(allKey, `${title}\nUsername: ${username || '-'}\nPassword: ${password || '-'}`)}
            sx={{
              textTransform: 'none', fontSize: '10.5px', fontWeight: 700, borderRadius: R, py: 0.25, px: 1,
              color: copiedKey === allKey ? '#15803d' : accent,
              borderColor: copiedKey === allKey ? '#86efac' : border,
              bgcolor: copiedKey === allKey ? '#dcfce7' : '#fff',
            }}
          >
            {copiedKey === allKey ? 'Copied' : 'Copy'}
          </Button>
        </Tooltip>
      </Stack>

      <Stack spacing={1}>
        <Box sx={{ p: 1, borderRadius: R, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
          <Typography sx={{ fontSize: '9.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.4 }}>
            Username
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.2 }}>
            <Typography sx={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a', fontFamily: 'monospace' }}>
              {username || '-'}
            </Typography>
            {username ? (
              <IconButton size="small" onClick={() => onCopy(userKey, username)} sx={{ p: 0.35, color: copiedKey === userKey ? '#16a34a' : '#64748b' }}>
                {copiedKey === userKey ? <CheckIcon sx={{ fontSize: 14 }} /> : <CopyIcon sx={{ fontSize: 13 }} />}
              </IconButton>
            ) : null}
          </Stack>
          {email ? (
            <Typography sx={{ fontSize: '10px', color: '#94a3b8', mt: 0.2 }} noWrap>{email}</Typography>
          ) : null}
        </Box>

        <Box sx={{ p: 1, borderRadius: R, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
          <Typography sx={{ fontSize: '9.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.4 }}>
            Password
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.2 }}>
            <Typography sx={{ fontSize: '13px', fontWeight: 800, color: accent, fontFamily: 'monospace', letterSpacing: 1 }}>
              {password ? (showPass ? password : '••••••••') : 'Not set'}
            </Typography>
            <Stack direction="row" spacing={0.2}>
              {password ? (
                <>
                  <IconButton size="small" onClick={onTogglePass} sx={{ p: 0.35, color: '#64748b' }}>
                    {showPass ? <EyeOffIcon sx={{ fontSize: 14 }} /> : <EyeIcon sx={{ fontSize: 14 }} />}
                  </IconButton>
                  <IconButton size="small" onClick={() => onCopy(passKey, password)} sx={{ p: 0.35, color: copiedKey === passKey ? '#16a34a' : '#64748b' }}>
                    {copiedKey === passKey ? <CheckIcon sx={{ fontSize: 14 }} /> : <CopyIcon sx={{ fontSize: 13 }} />}
                  </IconButton>
                </>
              ) : null}
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
}
CredentialCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  username: PropTypes.string,
  email: PropTypes.string,
  password: PropTypes.string,
  accent: PropTypes.string.isRequired,
  soft: PropTypes.string.isRequired,
  border: PropTypes.string.isRequired,
  copiedKey: PropTypes.string,
  onCopy: PropTypes.func.isRequired,
  showPass: PropTypes.bool,
  onTogglePass: PropTypes.func.isRequired,
};

const LoginDetailsDialog = ({ open, onClose, studentName, loginCredentials }) => {
  const [copiedKey, setCopiedKey] = useState('');
  const [showPass, setShowPass] = useState(true);

  if (!loginCredentials) return null;

  const handleCopy = async (key, text) => {
    try {
      await copyToClipboard(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? '' : cur)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyBoth = () => {
    const text = [
      `Login Credentials — ${studentName || 'Student'}`,
      `Student Portal -> Username: ${loginCredentials.studentUsername || '-'} | Password: ${loginCredentials.studentPassword || '-'}`,
      `Parent Portal  -> Username: ${loginCredentials.parentUsername || '-'} | Password: ${loginCredentials.parentPassword || '-'}`,
    ].join('\n');
    handleCopy('both', text);
  };

  const handlePrint = () => {
    const w = window.open('', '_blank', 'width=640,height=520');
    if (!w) return;
    const esc = (s) => String(s || '-').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    w.document.write(`<!doctype html><html><head><title>Login Credentials - ${esc(studentName)}</title><style>
      body{font-family:Arial,sans-serif;padding:28px;color:#0f172a}
      .card{border:1px solid #cbd5e1;border-top:4px solid #4f46e5;border-radius:6px;padding:20px;max-width:520px;margin:0 auto}
      h2{margin:0 0 4px;font-size:18px;color:#4f46e5}p{margin:0 0 16px;font-size:12px;color:#64748b}
      table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left}
      th{background:#f8fafc;font-size:11px;text-transform:uppercase;color:#475569}.mono{font-family:monospace;font-weight:700}
      .note{margin-top:14px;padding:10px;background:#fff7ed;border-left:3px solid #ea580c;font-size:11.5px;color:#9a3412}
    </style></head><body><div class="card">
      <h2>Portal Login Credentials</h2>
      <p>Student: <b>${esc(studentName)}</b></p>
      <table><thead><tr><th>Portal</th><th>Username</th><th>Password</th></tr></thead><tbody>
        <tr><td><b>Student</b></td><td class="mono">${esc(loginCredentials.studentUsername)}</td><td class="mono">${esc(loginCredentials.studentPassword)}</td></tr>
        <tr><td><b>Parent</b></td><td class="mono">${esc(loginCredentials.parentUsername)}</td><td class="mono">${esc(loginCredentials.parentPassword)}</td></tr>
      </tbody></table>
      <div class="note"><b>Note:</b> Keep these credentials safe and share only with the student / parent.</div>
    </div><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{
      sx: { borderRadius: R, overflow: 'hidden', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)' },
    }}>
      {/* Rainbow Strip + Gradient Header */}
      <Box sx={{ height: 4, background: RAINBOW }} />
      <Box sx={{
        px: 2.2, py: 1.6,
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #db2777 100%)',
        color: '#fff',
      }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 34, height: 34, borderRadius: R, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.18)' }}>
              <KeyIcon sx={{ fontSize: 19 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '14px', fontWeight: 800, lineHeight: 1.2 }}>
                Portal Login Details
              </Typography>
              <Typography sx={{ fontSize: '11px', opacity: 0.9 }}>
                {studentName || 'Student Account Credentials'}
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={onClose} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.14)', '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>

      <DialogContent sx={{ p: 2.2, bgcolor: '#f8fafc' }}>
        <Grid container spacing={1.6}>
          <Grid item xs={12} sm={6}>
            <CredentialCard
              title="Student Login"
              icon={StudentIcon}
              username={loginCredentials.studentUsername}
              email={loginCredentials.studentEmail || (loginCredentials.studentUsername ? `${loginCredentials.studentUsername}@school.com` : '')}
              password={loginCredentials.studentPassword}
              accent="#4f46e5"
              soft="#eef2ff"
              border="#c7d2fe"
              copiedKey={copiedKey}
              onCopy={handleCopy}
              showPass={showPass}
              onTogglePass={() => setShowPass((p) => !p)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CredentialCard
              title="Parent Login"
              icon={ParentIcon}
              username={loginCredentials.parentUsername}
              email={loginCredentials.parentEmail || (loginCredentials.parentUsername ? `${loginCredentials.parentUsername}@school.com` : '')}
              password={loginCredentials.parentPassword}
              accent="#db2777"
              soft="#fdf2f8"
              border="#fbcfe8"
              copiedKey={copiedKey}
              onCopy={handleCopy}
              showPass={showPass}
              onTogglePass={() => setShowPass((p) => !p)}
            />
          </Grid>
        </Grid>

        <Stack direction="row" spacing={1} alignItems="center" sx={{
          mt: 1.8, px: 1.4, py: 1, borderRadius: R,
          bgcolor: '#fff7ed', border: '1px solid #fed7aa', borderLeft: '3.5px solid #ea580c',
        }}>
          <SecurityIcon sx={{ fontSize: 16, color: '#ea580c', flexShrink: 0 }} />
          <Typography sx={{ fontSize: '11px', color: '#9a3412', lineHeight: 1.4 }}>
            <b>Note:</b> Save these credentials securely and share only with the student or parent for portal login access.
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2.2, py: 1.4, borderTop: '1px solid #e2e8f0', bgcolor: '#fff', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={0.8}>
          <Button
            size="small"
            variant="outlined"
            startIcon={copiedKey === 'both' ? <CheckIcon sx={{ fontSize: 14 }} /> : <CopyIcon sx={{ fontSize: 13 }} />}
            onClick={handleCopyBoth}
            sx={{
              textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R,
              color: copiedKey === 'both' ? '#15803d' : '#4f46e5',
              borderColor: copiedKey === 'both' ? '#86efac' : '#c7d2fe',
              bgcolor: copiedKey === 'both' ? '#dcfce7' : '#eef2ff',
            }}
          >
            {copiedKey === 'both' ? 'Both Copied!' : 'Copy Both'}
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<PrintIcon sx={{ fontSize: 14 }} />}
            onClick={handlePrint}
            sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R, color: '#0284c7', borderColor: '#bae6fd', bgcolor: '#f0f9ff' }}
          >
            Print Slip
          </Button>
        </Stack>
        <Button
          onClick={onClose}
          size="small"
          variant="contained"
          disableElevation
          sx={{
            textTransform: 'none', fontSize: '11.5px', fontWeight: 700, borderRadius: R, px: 2.5,
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            '&:hover': { background: 'linear-gradient(135deg, #4338ca, #6d28d9)' },
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};

LoginDetailsDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  studentName: PropTypes.string,
  loginCredentials: PropTypes.object,
};

export default LoginDetailsDialog;
