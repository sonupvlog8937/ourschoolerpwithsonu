import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Typography,
  Grid2,
  Card,
  CardContent,
  Box,
  Container,
  Button,
  Chip,
  IconButton,
  Fab,
  Zoom,
  alpha,
  Snackbar,
  Alert,
  CircularProgress,
  TextField,
  MenuItem,
  Dialog,
} from '@mui/material';
import { motion } from 'framer-motion';
import axios from 'axios';
import { baseUrl } from '../../../environment';
import { LOGO_URL } from '../../../branding';

import MenuBookIcon from '@mui/icons-material/MenuBook';
import ScienceIcon from '@mui/icons-material/Science';
import ComputerIcon from '@mui/icons-material/Computer';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChatIcon from '@mui/icons-material/Chat';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PinDropIcon from '@mui/icons-material/PinDrop';
import DirectionsIcon from '@mui/icons-material/Directions';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

const SCHOOL_INFO = {
  name: 'American Public School',
  nameHindi: 'अमेरिकन पब्लिक स्कूल',
  address: 'Paibigha Kodihara Road, Pai Bigha, Bihar 804424',
  plusCode: '3W39+86R',
  phoneDisplay: '93089 40377',
  phoneLink: 'tel:+919308940377',
  opens: 'Opens 7:15 AM',
  mapsLink:
    'https://www.google.com/maps/search/?api=1&query=American+Public+School+Paibigha+Kodihara+Road+Pai+Bigha+Bihar+804424',
};

// WhatsApp chat (number in international format, no + or spaces)
const WHATSAPP_NUMBER = '919308940377';
const WHATSAPP_MESSAGE =
  'Namaste! Main American Public School ke admission aur fees ke baare me jaankari lena chahta/chahti hoon. Kripya details share karein. 🙏\n\nHello! I would like to know about admission and fees at American Public School. Please share the details.';
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

const R = '4px';
const C = {
  page: '#ffffff',
  paper: '#ffffff',
  border: '#e6e9f0',
  heading: '#0f172a',
  body: '#5b6472',
  muted: '#94a3b8',
  primary: '#4f46e5',
  primaryDark: '#3730a3',
  primarySoft: '#eef2ff',
};
const GRADIENT = 'linear-gradient(135deg, #4f46e5 0%, #8b5cf6 60%, #ec4899 100%)';

const chipSx = (color, extra = {}) => ({
  bgcolor: alpha(color, 0.12),
  color,
  fontWeight: 700,
  fontSize: '0.62rem',
  letterSpacing: '0.05em',
  height: 22,
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.28)}`,
  '& .MuiChip-label': { px: 1 },
  ...extra,
});

const SectionHeading = ({ badge, title, subtitle, color = C.primary }) => (
  <Box sx={{ textAlign: 'center', maxWidth: 660, mx: 'auto' }}>
    <Chip label={badge} size="small" sx={{ ...chipSx(color), mb: 1.5, textTransform: 'uppercase' }} />
    <Typography
      variant="h4"
      sx={{ fontWeight: 800, color: C.heading, mb: 1, fontSize: { xs: '1.2rem', md: '1.55rem' }, lineHeight: 1.25 }}
    >
      {title}
    </Typography>
    {subtitle && (
      <Typography variant="body1" sx={{ color: C.body, lineHeight: 1.6, fontSize: { xs: '0.8rem', md: '0.86rem' } }}>
        {subtitle}
      </Typography>
    )}
  </Box>
);

// ─── School photos (shown fully on both mobile & desktop) ───
const IMAGES = [
  { src: 'https://res.cloudinary.com/dn7ko6gut/image/upload/v1797626251/Screenshot_2026-12-19_020318_qoxzzb.png', title: 'School Life 1', color: '#4f46e5' },
  { src: 'https://res.cloudinary.com/dn7ko6gut/image/upload/v1797626246/Screenshot_2026-12-19_020226_mewdac.png', title: 'School Life 2', color: '#ec4899' },
  { src: 'https://res.cloudinary.com/dn7ko6gut/image/upload/v1797626246/Screenshot_2026-12-19_020252_xtsbrd.png', title: 'School Life 3', color: '#f59e0b' },
  { src: 'https://res.cloudinary.com/dn7ko6gut/image/upload/v1797626248/Screenshot_2026-12-19_020342_s5obph.png', title: 'School Life 4', color: '#10b981' },
  { src: 'https://res.cloudinary.com/dn7ko6gut/image/upload/v1797626241/Screenshot_2026-12-19_020355_td4y2h.png', title: 'School Life 5', color: '#0ea5e9' },
];

// Hero slider: image is never cropped (object-fit: contain) and a blurred copy fills the empty space
const HeroSlider = () => {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const n = IMAGES.length;

  const go = useCallback((d) => setIdx((i) => (i + d + n) % n), [n]);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => go(1), 4500);
    return () => clearInterval(t);
  }, [paused, go]);

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const onTouchEnd = (e) => {
    if (touchX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    }
    touchX.current = null;
    setPaused(false);
  };

  const arrowSx = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 3,
    color: '#fff',
    bgcolor: 'rgba(15,23,42,0.45)',
    borderRadius: R,
    '&:hover': { bgcolor: 'rgba(15,23,42,0.75)' },
    display: { xs: 'none', sm: 'inline-flex' },
  };

  return (
    <Box
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      sx={{ position: 'relative', height: { xs: 230, sm: 360, md: 480 }, bgcolor: '#0f172a', overflow: 'hidden' }}
    >
      {IMAGES.map((img, i) => (
        <Box
          key={img.src}
          aria-hidden={i !== idx}
          sx={{ position: 'absolute', inset: 0, opacity: i === idx ? 1 : 0, transition: 'opacity .7s ease', pointerEvents: 'none' }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${img.src})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(22px)',
              transform: 'scale(1.15)',
              opacity: 0.65,
            }}
          />
          <Box
            component="img"
            src={img.src}
            alt={img.title}
            loading={i === 0 ? 'eager' : 'lazy'}
            sx={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        </Box>
      ))}

      {/* bottom caption */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 2,
          px: { xs: 1.5, md: 3 },
          pt: 4,
          pb: 1.25,
          background: 'linear-gradient(180deg, transparent, rgba(15,23,42,0.75))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Box component="img" src={LOGO_URL} alt="" sx={{ width: 22, height: 22, objectFit: 'contain', bgcolor: '#fff', borderRadius: R, p: 0.25 }} />
          <Typography noWrap sx={{ color: '#fff', fontWeight: 700, fontSize: { xs: '0.74rem', md: '0.84rem' } }}>
            {SCHOOL_INFO.name}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.6 }}>
          {IMAGES.map((img, i) => (
            <Box
              key={i}
              role="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIdx(i)}
              sx={{
                width: i === idx ? 20 : 8,
                height: 6,
                borderRadius: '2px',
                bgcolor: i === idx ? img.color : 'rgba(255,255,255,0.55)',
                cursor: 'pointer',
                transition: 'all .3s ease',
              }}
            />
          ))}
        </Box>
      </Box>

      <IconButton aria-label="Previous" onClick={() => go(-1)} size="small" sx={{ ...arrowSx, left: 12 }}>
        <ChevronLeftIcon />
      </IconButton>
      <IconButton aria-label="Next" onClick={() => go(1)} size="small" sx={{ ...arrowSx, right: 12 }}>
        <ChevronRightIcon />
      </IconButton>
    </Box>
  );
};

const SCHOOL_CARDS = [
  {
    label: 'Call Us',
    value: SCHOOL_INFO.phoneDisplay,
    sub: 'Tap to call',
    href: SCHOOL_INFO.phoneLink,
    icon: <PhoneIcon sx={{ fontSize: 20 }} />,
    color: '#10b981',
    bg: '#ecfdf5',
  },
  {
    label: 'Location',
    value: 'Pai Bigha, Bihar',
    sub: `${SCHOOL_INFO.address.split(',')[0]} · 804424`,
    href: SCHOOL_INFO.mapsLink,
    icon: <LocationOnIcon sx={{ fontSize: 20 }} />,
    color: '#ec4899',
    bg: '#fdf2f8',
  },
  {
    label: 'School Timing',
    value: '7:15 AM',
    sub: 'Opening time',
    icon: <AccessTimeIcon sx={{ fontSize: 20 }} />,
    color: '#f59e0b',
    bg: '#fffbeb',
  },
  {
    label: 'Plus Code',
    value: SCHOOL_INFO.plusCode,
    sub: 'Find us on Google Maps',
    href: SCHOOL_INFO.mapsLink,
    icon: <PinDropIcon sx={{ fontSize: 20 }} />,
    color: '#3b82f6',
    bg: '#eff6ff',
  },
];

const ACADEMIC_WINGS = [
  {
    title: 'Pre-Primary Wing',
    classes: 'Playgroup, Nursery, LKG & UKG',
    desc: 'Activity-based joyful learning focusing on phonics, motor skills, storytelling, and creative expression.',
    icon: <MenuBookIcon sx={{ fontSize: 20 }} />,
    color: '#3b82f6',
    bg: '#eff6ff',
  },
  {
    title: 'Primary & Middle Wing',
    classes: 'Class 1st to Class 8th',
    desc: 'Strong foundation in Mathematics, Science, Languages, Social Studies, and Computer Education.',
    icon: <ComputerIcon sx={{ fontSize: 20 }} />,
    color: '#10b981',
    bg: '#ecfdf5',
  },
  {
    title: 'Secondary Wing',
    classes: 'Class 9th to Class 12th',
    desc: 'Board exam preparation with focused guidance, regular tests, and practical learning.',
    icon: <ScienceIcon sx={{ fontSize: 20 }} />,
    color: '#f59e0b',
    bg: '#fffbeb',
  },
  {
    title: 'Sports & Co-Curriculars',
    classes: 'All Classes',
    desc: 'Games, yoga, music, art, debate, and competitions for all-round growth of every child.',
    icon: <SportsSoccerIcon sx={{ fontSize: 20 }} />,
    color: '#ec4899',
    bg: '#fdf2f8',
  },
];

const CLASS_OPTIONS = [
  'Play', 'Nursery', 'LKG', 'UKG', '1st', '2nd', '3rd', '4th',
  '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th',
];

const INITIAL_ADMISSION = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  classApplied: '',
  fatherName: '',
  motherName: '',
  guardianPhone: '',
  email: '',
  currentAddress: '',
};

const inputSx = {
  '& .MuiInputBase-root': { fontSize: 13, borderRadius: R },
  '& .MuiInputLabel-root': { fontSize: 13 },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#a5b4fc' },
  '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 3px ${alpha('#8b5cf6', 0.14)}` },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6', borderWidth: 1.5 },
};

const Home = () => {
  const [showFab, setShowFab] = useState(false);
  const [admissionForm, setAdmissionForm] = useState(INITIAL_ADMISSION);
  const [admissionSchools, setAdmissionSchools] = useState([]);
  const [defaultAdmissionSchoolId, setDefaultAdmissionSchoolId] = useState('');
  const [admissionSchoolsLoading, setAdmissionSchoolsLoading] = useState(true);
  const [admissionSchoolsError, setAdmissionSchoolsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ open: false, severity: 'success', text: '' });
  const [lightbox, setLightbox] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    axios.get(`${baseUrl}/school/public/admission-schools`)
      .then((response) => {
        if (cancelled) return;
        const schools = Array.isArray(response.data?.data) ? response.data.data : [];
        const defaultSchoolId = response.data?.defaultSchoolId || '';
        setAdmissionSchools(schools);
        setDefaultAdmissionSchoolId(defaultSchoolId);
        if (!defaultSchoolId) {
          setAdmissionSchoolsError('American Public School is not available in the school database.');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAdmissionSchoolsError(
            err.response?.data?.message || 'Unable to load the school list.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setAdmissionSchoolsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowFab(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Make "/#about", "/#admission" etc. links scroll smoothly (works from every page)
  useEffect(() => {
    if (!location.hash) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [location.hash, location.key]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToAdmission = () => document.getElementById('admission')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleField = (key, value) => {
    setAdmissionForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdmissionSubmit = async (e) => {
    e.preventDefault();
    if (!defaultAdmissionSchoolId) {
      setNotice({
        open: true,
        severity: 'error',
        text: admissionSchoolsError || 'The default school is not available.',
      });
      return;
    }

    if (
      !admissionForm.firstName.trim() ||
      !admissionForm.lastName.trim() ||
      !admissionForm.dateOfBirth ||
      !admissionForm.gender ||
      !admissionForm.classApplied ||
      !admissionForm.fatherName.trim() ||
      !admissionForm.guardianPhone.trim() ||
      !admissionForm.currentAddress.trim()
    ) {
      setNotice({ open: true, severity: 'error', text: 'Please fill all required fields marked with *.' });
      return;
    }

    if (!/^\d{10}$/.test(admissionForm.guardianPhone.trim())) {
      setNotice({ open: true, severity: 'error', text: 'Guardian phone number must be exactly 10 digits.' });
      return;
    }

    setSubmitting(true);
    try {
      const resp = await axios.post(`${baseUrl}/school/public/apply`, {
        schoolId: defaultAdmissionSchoolId,
        firstName: admissionForm.firstName.trim(),
        lastName: admissionForm.lastName.trim(),
        dateOfBirth: admissionForm.dateOfBirth,
        gender: admissionForm.gender,
        classApplied: admissionForm.classApplied,
        fatherName: admissionForm.fatherName.trim(),
        motherName: admissionForm.motherName.trim(),
        guardianPhone: admissionForm.guardianPhone.trim(),
        email: admissionForm.email.trim(),
        currentAddress: admissionForm.currentAddress.trim(),
      });
      const appNo = resp.data?.data?.applicationNo;
      setNotice({
        open: true,
        severity: 'success',
        text: appNo
          ? `Online admission submitted successfully! Application No: ${appNo}`
          : 'Online admission submitted successfully!',
      });
      setAdmissionForm(INITIAL_ADMISSION);
    } catch (err) {
      setNotice({
        open: true,
        severity: 'error',
        text: err.response?.data?.message || 'Unable to submit online admission. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ width: '100%', overflowX: 'hidden', bgcolor: C.page }}>
      {/* ── 1. Hero slider ── */}
      <HeroSlider />

      {/* ── 2. Welcome strip + CTA ── */}
      <Box sx={{ background: 'linear-gradient(90deg,#0f172a,#1e1b4b,#0f172a)', py: { xs: 2.5, md: 3 } }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'center' }, justifyContent: 'space-between', gap: 2 }}>
            <Box>
              <Typography sx={{ color: '#fde68a', fontWeight: 700, fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Admission Open
              </Typography>
              <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: { xs: '1.15rem', md: '1.45rem' }, lineHeight: 1.25 }}>
                {SCHOOL_INFO.name}
              </Typography>
              <Typography sx={{ color: alpha('#e2e8f0', 0.8), fontSize: '0.78rem' }}>
                {SCHOOL_INFO.nameHindi} · {SCHOOL_INFO.address}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
              <Button
                onClick={scrollToAdmission}
                variant="contained"
                disableElevation
                startIcon={<HowToRegIcon sx={{ fontSize: 17 }} />}
                sx={{ flex: { xs: 1, md: 'none' }, borderRadius: R, textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', background: GRADIENT }}
              >
                Apply Now
              </Button>
              <Button
                component="a"
                href={SCHOOL_INFO.phoneLink}
                variant="contained"
                disableElevation
                startIcon={<PhoneIcon sx={{ fontSize: 17 }} />}
                sx={{ flex: { xs: 1, md: 'none' }, borderRadius: R, textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
              >
                Call {SCHOOL_INFO.phoneDisplay}
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ── 3. Info cards ── */}
      <Container maxWidth="lg" sx={{ pt: { xs: 3.5, md: 5 }, pb: { xs: 4.5, md: 6 } }}>
        <Grid2 container spacing={{ xs: 1.5, md: 2 }}>
          {SCHOOL_CARDS.map((card, i) => (
            <Grid2 size={{ xs: 6, md: 3 }} key={i}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                style={{ height: '100%' }}
              >
                <Box
                  component={card.href ? 'a' : 'div'}
                  href={card.href}
                  {...(card.href && card.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  sx={{
                    display: 'block',
                    textDecoration: 'none',
                    p: { xs: 1.5, md: 2 },
                    borderRadius: R,
                    bgcolor: card.bg,
                    height: '100%',
                    border: `1px solid ${alpha(card.color, 0.25)}`,
                    borderTop: `3px solid ${card.color}`,
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 12px 26px ${alpha(card.color, 0.2)}` },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: R,
                      bgcolor: card.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      mb: 1.1,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 800, color: card.color, fontSize: { xs: '0.9rem', md: '1.05rem' }, lineHeight: 1.2, wordBreak: 'break-word' }}>
                    {card.value}
                  </Typography>
                  <Typography sx={{ color: C.heading, fontWeight: 700, mt: 0.5, mb: 0.25, fontSize: '0.76rem' }}>
                    {card.label}
                  </Typography>
                  <Typography sx={{ color: C.body, fontWeight: 500, fontSize: '0.66rem', lineHeight: 1.4 }}>
                    {card.sub}
                  </Typography>
                </Box>
              </motion.div>
            </Grid2>
          ))}
        </Grid2>
      </Container>

      {/* ── 4. About ── */}
      <Box id="about" sx={{ scrollMarginTop: 80, py: { xs: 5, md: 8 }, background: 'linear-gradient(180deg,#f8fafc 0%,#f5f3ff 100%)' }}>
        <Container maxWidth="lg">
          <SectionHeading
            badge="About Our School"
            title={`Welcome to ${SCHOOL_INFO.name}`}
            subtitle="Nurturing young minds with strong moral values, modern academics, and holistic development."
          />
          <Box sx={{ height: { xs: 24, md: 34 } }} />
          <Grid2 container spacing={{ xs: 2, md: 3 }} alignItems="stretch">
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', borderRadius: R, border: `1px solid ${C.border}`, borderTop: `3px solid ${C.primary}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                  <Typography sx={{ fontWeight: 800, color: C.heading, mb: 1.25, fontSize: '1rem' }}>
                    Our Vision & Mission
                  </Typography>
                  <Typography sx={{ color: C.body, lineHeight: 1.7, mb: 2, fontSize: '0.82rem' }}>
                    Located at <strong>{SCHOOL_INFO.address}</strong>, {SCHOOL_INFO.name} is committed to quality
                    education that balances academic excellence, discipline, and creativity.
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.1 }}>
                    {[
                      'Experienced & caring teachers focused on individual attention',
                      'Safe and disciplined learning environment',
                      'Activity-based learning with sports and co-curriculars',
                      'Regular parent-teacher communication and progress tracking',
                    ].map((point, i) => (
                      <Box key={point} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircleIcon sx={{ fontSize: 16, color: ['#10b981', '#ec4899', '#f59e0b', '#0ea5e9'][i], flexShrink: 0 }} />
                        <Typography sx={{ color: C.heading, fontSize: '0.8rem', fontWeight: 500 }}>{point}</Typography>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', borderRadius: R, border: `1px solid ${C.border}`, borderTop: '3px solid #ec4899', boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.25, md: 3 }, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  <Typography sx={{ fontWeight: 800, color: C.heading, fontSize: '1rem' }}>School Details</Typography>
                  {[
                    { k: 'School Name', v: SCHOOL_INFO.name, c: '#4f46e5' },
                    { k: 'Phone', v: SCHOOL_INFO.phoneDisplay, c: '#10b981', href: SCHOOL_INFO.phoneLink },
                    { k: 'Address', v: SCHOOL_INFO.address, c: '#ec4899' },
                    { k: 'Plus Code', v: SCHOOL_INFO.plusCode, c: '#3b82f6' },
                    { k: 'Timing', v: SCHOOL_INFO.opens, c: '#f59e0b' },
                  ].map((row) => (
                    <Box
                      key={row.k}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 2,
                        p: 1.1,
                        borderRadius: R,
                        bgcolor: alpha(row.c, 0.06),
                        borderLeft: `3px solid ${row.c}`,
                      }}
                    >
                      <Typography sx={{ fontWeight: 600, color: C.body, fontSize: '0.76rem', flexShrink: 0 }}>{row.k}</Typography>
                      <Typography
                        component={row.href ? 'a' : 'p'}
                        href={row.href}
                        sx={{ fontWeight: 700, color: C.heading, fontSize: '0.76rem', textAlign: 'right', textDecoration: 'none', m: 0 }}
                      >
                        {row.v}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* ── 5. Academics ── */}
      <Box id="academics" sx={{ scrollMarginTop: 80, py: { xs: 5, md: 8 }, bgcolor: C.paper }}>
        <Container maxWidth="lg">
          <SectionHeading
            badge="Academics"
            color="#10b981"
            title="Academic Programs & Curriculum"
            subtitle="Structured learning pathways designed to build curiosity, clarity, and confidence."
          />
          <Box sx={{ height: { xs: 24, md: 34 } }} />
          <Grid2 container spacing={{ xs: 1.5, md: 2 }}>
            {ACADEMIC_WINGS.map((wing, idx) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                <Box
                  sx={{
                    p: 2.25,
                    height: '100%',
                    borderRadius: R,
                    bgcolor: wing.bg,
                    border: `1px solid ${alpha(wing.color, 0.25)}`,
                    borderTop: `3px solid ${wing.color}`,
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 12px 24px ${alpha(wing.color, 0.18)}` },
                  }}
                >
                  <Box sx={{ width: 36, height: 36, borderRadius: R, bgcolor: wing.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1.25 }}>
                    {wing.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 800, color: C.heading, fontSize: '0.9rem', mb: 0.3 }}>{wing.title}</Typography>
                  <Typography sx={{ display: 'block', color: wing.color, fontWeight: 700, mb: 0.9, fontSize: '0.7rem' }}>{wing.classes}</Typography>
                  <Typography sx={{ color: C.body, fontSize: '0.77rem', lineHeight: 1.6 }}>{wing.desc}</Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 6. Online Admission ── */}
      <Box id="admission" sx={{ scrollMarginTop: 80, py: { xs: 5, md: 8 }, background: 'linear-gradient(180deg,#eef2ff 0%,#fdf2f8 100%)' }}>
        <Container maxWidth="md">
          <SectionHeading
            badge="Admission Open"
            color="#4f46e5"
            title="Online Admission Form"
            subtitle={`Fill in the student and guardian details below to apply for admission at ${SCHOOL_INFO.name}.`}
          />
          <Box sx={{ height: 24 }} />
          <Card sx={{ borderRadius: R, border: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}`, boxShadow: `0 12px 30px ${alpha('#0f172a', 0.08)}` }}>
            <CardContent sx={{ p: { xs: 2, md: 3.5 } }}>
              <Box component="form" onSubmit={handleAdmissionSubmit} noValidate>
                <Grid2 container spacing={{ xs: 1.5, md: 2 }}>
                  <Grid2 size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      required
                      disabled
                      sx={inputSx}
                      label="School Name"
                      value={defaultAdmissionSchoolId}
                      helperText={
                        admissionSchoolsError ||
                        (admissionSchoolsLoading ? 'Loading schools...' : '')
                      }
                      error={Boolean(admissionSchoolsError)}
                    >
                      {admissionSchools.map((school) => (
                        <MenuItem key={school._id} value={school._id} sx={{ fontSize: 13 }}>
                          {school.school_name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size="small" required sx={inputSx} label="Student First Name" value={admissionForm.firstName} onChange={(e) => handleField('firstName', e.target.value)} />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size="small" required sx={inputSx} label="Student Last Name" value={admissionForm.lastName} onChange={(e) => handleField('lastName', e.target.value)} />
                  </Grid2>

                  <Grid2 size={{ xs: 12, sm: 4 }}>
                    <TextField fullWidth size="small" required sx={inputSx} type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} value={admissionForm.dateOfBirth} onChange={(e) => handleField('dateOfBirth', e.target.value)} />
                  </Grid2>
                  <Grid2 size={{ xs: 6, sm: 4 }}>
                    <TextField fullWidth select size="small" required sx={inputSx} label="Gender" value={admissionForm.gender} onChange={(e) => handleField('gender', e.target.value)}>
                      {['Male', 'Female', 'Other'].map((g) => (
                        <MenuItem key={g} value={g} sx={{ fontSize: 13 }}>{g}</MenuItem>
                      ))}
                    </TextField>
                  </Grid2>
                  <Grid2 size={{ xs: 6, sm: 4 }}>
                    <TextField fullWidth select size="small" required sx={inputSx} label="Class Applied" value={admissionForm.classApplied} onChange={(e) => handleField('classApplied', e.target.value)}>
                      {CLASS_OPTIONS.map((cls) => (
                        <MenuItem key={cls} value={cls} sx={{ fontSize: 13 }}>{cls}</MenuItem>
                      ))}
                    </TextField>
                  </Grid2>

                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size="small" required sx={inputSx} label="Father's / Guardian Name" value={admissionForm.fatherName} onChange={(e) => handleField('fatherName', e.target.value)} />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size="small" sx={inputSx} label="Mother's Name" value={admissionForm.motherName} onChange={(e) => handleField('motherName', e.target.value)} />
                  </Grid2>

                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      required
                      sx={inputSx}
                      label="Guardian Phone (10 digits)"
                      inputProps={{ inputMode: 'numeric' }}
                      value={admissionForm.guardianPhone}
                      onChange={(e) => handleField('guardianPhone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size="small" sx={inputSx} type="email" label="Email (Optional)" value={admissionForm.email} onChange={(e) => handleField('email', e.target.value)} />
                  </Grid2>

                  <Grid2 size={{ xs: 12 }}>
                    <TextField fullWidth size="small" required multiline rows={2} sx={inputSx} label="Current Address" value={admissionForm.currentAddress} onChange={(e) => handleField('currentAddress', e.target.value)} />
                  </Grid2>

                  <Grid2 size={{ xs: 12 }}>
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disableElevation
                      disabled={submitting || admissionSchoolsLoading || !defaultAdmissionSchoolId}
                      startIcon={!submitting ? <HowToRegIcon /> : null}
                      sx={{
                        py: 1.1,
                        borderRadius: R,
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '0.86rem',
                        background: GRADIENT,
                        transition: 'all .2s ease',
                        '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 10px 22px ${alpha('#8b5cf6', 0.4)}` },
                        '&.Mui-disabled': { background: alpha('#8b5cf6', 0.4), color: '#fff' },
                      }}
                    >
                      {submitting ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Submit Online Admission'}
                    </Button>
                  </Grid2>
                </Grid2>
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>

      {/* ── 7. Gallery ── */}
      <Box id="gallery" sx={{ scrollMarginTop: 80, py: { xs: 5, md: 8 }, bgcolor: C.paper }}>
        <Container maxWidth="lg">
          <SectionHeading
            badge="Campus Gallery"
            color="#ec4899"
            title={`Life at ${SCHOOL_INFO.name}`}
            subtitle="Tap any photo to view it in full size."
          />
          <Box sx={{ height: { xs: 24, md: 34 } }} />
          <Grid2 container spacing={{ xs: 1.5, md: 2 }}>
            {IMAGES.map((item, idx) => (
              <Grid2 size={{ xs: 6, sm: 4, md: idx < 2 ? 6 : 4 }} key={idx}>
                <Card
                  onClick={() => setLightbox(idx)}
                  sx={{
                    cursor: 'pointer',
                    borderRadius: R,
                    border: `1px solid ${C.border}`,
                    borderTop: `3px solid ${item.color}`,
                    boxShadow: 'none',
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 12px 24px ${alpha(item.color, 0.22)}` },
                  }}
                >
                  <Box sx={{ position: 'relative', aspectRatio: '16 / 10', bgcolor: '#0f172a', overflow: 'hidden' }}>
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `url(${item.src})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(16px)',
                        transform: 'scale(1.15)',
                        opacity: 0.7,
                      }}
                    />
                    <Box
                      component="img"
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      sx={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                  </Box>
                  <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Typography noWrap sx={{ fontWeight: 700, color: C.heading, fontSize: '0.78rem' }}>{item.title}</Typography>
                    <Chip
                      icon={<PhotoLibraryIcon sx={{ fontSize: '12px !important', color: `${item.color} !important` }} />}
                      label="Gallery"
                      size="small"
                      sx={{ height: 20, fontSize: '0.6rem', fontWeight: 700, borderRadius: R, bgcolor: alpha(item.color, 0.12), color: item.color, display: { xs: 'none', sm: 'inline-flex' } }}
                    />
                  </CardContent>
                </Card>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Lightbox */}
      <Dialog
        open={lightbox !== null}
        onClose={() => setLightbox(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, bgcolor: '#0f172a', m: { xs: 1, sm: 3 }, maxHeight: '92vh' } }}
      >
        {lightbox !== null && (
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 0.5, sm: 1.5 } }}>
            <IconButton
              aria-label="Close"
              onClick={() => setLightbox(null)}
              size="small"
              sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2, color: '#fff', bgcolor: 'rgba(0,0,0,0.5)', borderRadius: R, '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label="Previous photo"
              onClick={() => setLightbox((i) => (i - 1 + IMAGES.length) % IMAGES.length)}
              size="small"
              sx={{ position: 'absolute', left: 8, zIndex: 2, color: '#fff', bgcolor: 'rgba(0,0,0,0.5)', borderRadius: R, '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' } }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              aria-label="Next photo"
              onClick={() => setLightbox((i) => (i + 1) % IMAGES.length)}
              size="small"
              sx={{ position: 'absolute', right: 8, zIndex: 2, color: '#fff', bgcolor: 'rgba(0,0,0,0.5)', borderRadius: R, '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' } }}
            >
              <ChevronRightIcon />
            </IconButton>
            <Box
              component="img"
              src={IMAGES[lightbox].src}
              alt={IMAGES[lightbox].title}
              sx={{ maxWidth: '100%', maxHeight: '86vh', objectFit: 'contain', display: 'block' }}
            />
          </Box>
        )}
      </Dialog>

      {/* ── 8. Contact CTA ── */}
      <Box sx={{ py: { xs: 5, md: 7 }, px: 2, background: 'linear-gradient(135deg,#1e1b4b 0%,#4f46e5 55%,#ec4899 100%)', color: '#fff', textAlign: 'center' }}>
        <Container maxWidth="md">
          <Chip
            icon={<LocationOnIcon sx={{ fontSize: '14px !important', color: '#fde68a !important' }} />}
            label={SCHOOL_INFO.address}
            size="small"
            sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: '#fff', fontWeight: 600, fontSize: '0.7rem', mb: 2, border: '1px solid rgba(255,255,255,0.3)', borderRadius: R, maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 }, height: 'auto' }}
          />
          <Typography sx={{ fontWeight: 800, mb: 1.25, fontSize: { xs: '1.25rem', md: '1.7rem' } }}>
            Have Questions About Admission?
          </Typography>
          <Typography sx={{ mb: 3, opacity: 0.9, maxWidth: 520, mx: 'auto', fontSize: '0.82rem' }}>
            Call us on {SCHOOL_INFO.phoneDisplay} or visit our campus for fee structure and academic counselling.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.25, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              component="a"
              href={SCHOOL_INFO.phoneLink}
              variant="contained"
              disableElevation
              startIcon={<PhoneIcon sx={{ fontSize: 17 }} />}
              sx={{ px: 3, py: 1, borderRadius: R, fontWeight: 700, fontSize: '0.82rem', textTransform: 'none', bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
            >
              Call Now
            </Button>
            <Button
              component={RouterLink}
              to="/contact"
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              disableElevation
              sx={{ px: 3, py: 1, borderRadius: R, fontWeight: 700, fontSize: '0.82rem', textTransform: 'none', bgcolor: '#fff', color: C.primary, '&:hover': { bgcolor: '#f5f3ff' } }}
            >
              Contact Us
            </Button>
            <Button
              component="a"
              href={SCHOOL_INFO.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              startIcon={<DirectionsIcon sx={{ fontSize: 17 }} />}
              sx={{ px: 3, py: 1, borderRadius: R, fontWeight: 700, fontSize: '0.82rem', textTransform: 'none', color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.12)' } }}
            >
              Directions
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ─── WhatsApp (always visible) ─── */}
      <Fab
        component="a"
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 16,
          zIndex: 1300,
          width: 52,
          height: 52,
          borderRadius: R,
          bgcolor: '#25D366',
          color: '#fff',
          boxShadow: `0 8px 20px ${alpha('#25D366', 0.5)}`,
          '&:hover': { bgcolor: '#1ebe5b', transform: 'translateY(-2px)' },
          transition: 'all .2s ease',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: R,
            border: '2px solid #25D366',
            animation: 'waPulse 2s ease-out infinite',
          },
          '@keyframes waPulse': {
            '0%': { transform: 'scale(1)', opacity: 0.7 },
            '100%': { transform: 'scale(1.5)', opacity: 0 },
          },
        }}
      >
        <WhatsAppIcon sx={{ fontSize: 28 }} />
      </Fab>

      {/* ─── Scroll to top & chat ─── */}
      <Zoom in={showFab}>
        <Fab
          size="small"
          aria-label="Back to top"
          onClick={scrollToTop}
          sx={{ position: 'fixed', bottom: 140, right: 22, zIndex: 1200, borderRadius: R, boxShadow: `0 8px 20px ${alpha('#0f172a', 0.18)}`, bgcolor: C.paper, color: C.primary, border: `1px solid ${C.border}`, '&:hover': { bgcolor: C.primarySoft } }}
        >
          <KeyboardArrowUpIcon fontSize="small" />
        </Fab>
      </Zoom>
      <Zoom in={showFab}>
        <Fab
          size="small"
          aria-label="Contact"
          component={RouterLink}
          to="/contact"
          sx={{ position: 'fixed', bottom: 84, right: 22, zIndex: 1200, borderRadius: R, bgcolor: C.primary, color: '#fff', boxShadow: `0 8px 20px ${alpha(C.primary, 0.4)}`, '&:hover': { bgcolor: C.primaryDark } }}
        >
          <ChatIcon fontSize="small" />
        </Fab>
      </Zoom>

      <Snackbar open={notice.open} autoHideDuration={6000} onClose={() => setNotice((n) => ({ ...n, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setNotice((n) => ({ ...n, open: false }))} severity={notice.severity} variant="filled" sx={{ width: '100%', borderRadius: R, fontSize: '0.82rem' }}>
          {notice.text}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Home;