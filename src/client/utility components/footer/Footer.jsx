import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Divider,
  Grid2,
  IconButton,
  Link,
  Typography,
  Button,
  alpha,
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DirectionsIcon from '@mui/icons-material/Directions';
import { LOGO_URL } from '../../../branding';

const SCHOOL = {
  name: 'American Public School',
  nameHindi: 'अमेरिकन पब्लिक स्कूल',
  address: 'Paibigha Kodihara Road, Pai Bigha, Bihar 804424',
  plusCode: '3W39+86R',
  phoneDisplay: '093089 40377',
  phoneLink: 'tel:+919308940377',
  opens: 'Opens 7:15 AM',
  mapsLink: 'https://www.google.com/maps/search/?api=1&query=American+Public+School+Paibigha+Kodihara+Road+Pai+Bigha+Bihar+804424',
};

const R = '4px';
const PRIMARY = '#4f46e5';
const NAVY = '#0f172a';
const ACCENTS = ['#4f46e5', '#ec4899', '#f59e0b', '#10b981'];

const QUICK_LINKS = [
  { label: 'About', to: '/#about' },
  { label: 'Academics', to: '/#academics' },
  { label: 'Admission', to: '/#admission' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'Contact', to: '/contact' },
];

const ContactRow = ({ icon, color, children, href }) => (
  <Box
    component={href ? 'a' : 'div'}
    href={href}
    {...(href && href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.1,
      mb: 1.25,
      textDecoration: 'none',
      color: alpha('#e2e8f0', 0.88),
      fontSize: '0.78rem',
      lineHeight: 1.5,
      '&:hover': href ? { color: '#fff' } : undefined,
    }}
  >
    <Box sx={{ width: 24, height: 24, borderRadius: R, bgcolor: alpha(color, 0.18), color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </Box>
    <Box sx={{ pt: 0.25 }}>{children}</Box>
  </Box>
);

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: { xs: 4, md: 4.5 },
        color: 'rgba(255,255,255,0.75)',
        background: `linear-gradient(180deg, ${NAVY} 0%, #111827 100%)`,
        borderTop: '3px solid',
        borderImage: 'linear-gradient(90deg,#4f46e5,#ec4899,#f59e0b,#10b981,#0ea5e9) 1',
      }}
    >
      <Container maxWidth="lg">
        <Grid2 container spacing={{ xs: 3, md: 4 }}>
          {/* Brand */}
          <Grid2 size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
              <Box component="img" src={LOGO_URL} alt={`${SCHOOL.name} logo`} sx={{ width: 30, height: 30, objectFit: 'contain' }} />
              <Box>
                <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem', lineHeight: 1.2 }}>{SCHOOL.name}</Typography>
                <Typography sx={{ fontSize: '0.7rem', color: '#94a3b8' }}>{SCHOOL.nameHindi}</Typography>
              </Box>
            </Box>
            <Typography sx={{ mb: 2, maxWidth: 320, color: alpha('#e2e8f0', 0.8), fontSize: '0.78rem', lineHeight: 1.65 }}>
              Quality education, discipline and all-round growth for every child.
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              {[FacebookIcon, TwitterIcon, LinkedInIcon, YouTubeIcon].map((Icon, i) => (
                <IconButton
                  key={i}
                  aria-label="social link"
                  size="small"
                  sx={{
                    color: ACCENTS[i],
                    bgcolor: alpha(ACCENTS[i], 0.14),
                    borderRadius: R,
                    '&:hover': { color: '#fff', bgcolor: ACCENTS[i] },
                  }}
                >
                  <Icon fontSize="small" />
                </IconButton>
              ))}
            </Box>
          </Grid2>

          {/* Quick links */}
          <Grid2 size={{ xs: 6, md: 2 }}>
            <Typography sx={{ color: '#fff', fontWeight: 700, mb: 1.25, fontSize: '0.8rem' }}>Quick Links</Typography>
            {QUICK_LINKS.map((item, i) => (
              <Link
                key={item.label}
                component={RouterLink}
                to={item.to}
                underline="none"
                sx={{
                  display: 'block',
                  color: alpha('#e2e8f0', 0.8),
                  fontSize: '0.78rem',
                  mb: 0.9,
                  borderLeft: `2px solid ${ACCENTS[i % ACCENTS.length]}`,
                  pl: 1,
                  transition: 'all .2s ease',
                  '&:hover': { color: '#fff', pl: 1.5 },
                }}
              >
                {item.label}
              </Link>
            ))}
          </Grid2>

          {/* Contact */}
          <Grid2 size={{ xs: 12, sm: 6, md: 3.5 }}>
            <Typography sx={{ color: '#fff', fontWeight: 700, mb: 1.25, fontSize: '0.8rem' }}>Contact Us</Typography>
            <ContactRow icon={<PhoneIcon sx={{ fontSize: 15 }} />} color="#10b981" href={SCHOOL.phoneLink}>
              {SCHOOL.phoneDisplay}
            </ContactRow>
            <ContactRow icon={<LocationOnIcon sx={{ fontSize: 15 }} />} color="#ec4899" href={SCHOOL.mapsLink}>
              {SCHOOL.address}
              <Box component="span" sx={{ display: 'block', color: '#94a3b8', fontFamily: 'monospace', fontSize: '0.7rem' }}>
                Plus Code: {SCHOOL.plusCode}
              </Box>
            </ContactRow>
            <ContactRow icon={<AccessTimeIcon sx={{ fontSize: 15 }} />} color="#f59e0b">
              {SCHOOL.opens}
            </ContactRow>
          </Grid2>

          {/* Portal */}
          <Grid2 size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Typography sx={{ color: '#fff', fontWeight: 700, mb: 1.25, fontSize: '0.8rem' }}>Portal Access</Typography>
            <Typography sx={{ color: alpha('#e2e8f0', 0.8), fontSize: '0.78rem', mb: 1.5, lineHeight: 1.6 }}>
              Students, teachers, parents and staff can sign in to the school portal.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                size="small"
                disableElevation
                sx={{ background: `linear-gradient(135deg, ${PRIMARY}, #8b5cf6)`, borderRadius: R, textTransform: 'none', fontWeight: 700, fontSize: '0.76rem' }}
              >
                Go to Login
              </Button>
              <Button
                component="a"
                href={SCHOOL.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="small"
                startIcon={<DirectionsIcon sx={{ fontSize: 15 }} />}
                sx={{ borderRadius: R, textTransform: 'none', fontWeight: 700, fontSize: '0.76rem', color: '#fbbf24', borderColor: alpha('#fbbf24', 0.5), '&:hover': { borderColor: '#fbbf24', bgcolor: alpha('#fbbf24', 0.1) } }}
              >
                Directions
              </Button>
            </Box>
          </Grid2>
        </Grid2>

        <Divider sx={{ borderColor: '#1e293b', my: 3 }} />
        <Typography sx={{ color: alpha('#e2e8f0', 0.7), fontSize: '0.7rem', textAlign: { xs: 'center', sm: 'left' } }}>
          © {new Date().getFullYear()} {SCHOOL.name}. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}