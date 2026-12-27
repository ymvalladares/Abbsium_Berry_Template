import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Dialog,
  DialogContent,
  TextField,
  Button,
  Tooltip,
  CircularProgress,
  LinearProgress,
  Slide,
  useMediaQuery,
  alpha
} from '@mui/material';
import { useTheme, useColorScheme } from '@mui/material/styles';
import {
  Close,
  CloudUploadOutlined,
  CalendarMonthOutlined,
  AccessTimeOutlined,
  CheckCircleOutline,
  Schedule,
  PhotoCamera,
  VideoFile,
  DeleteOutline
} from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import { PLATFORMS as ALL_PLATFORMS } from '../constants';
import { useConnections } from '../../../../hooks/useConnections';
import { socialAPI } from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function ScheduleDialog({ open, onClose, onSave }) {
  const theme = useTheme();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const notify = useNotification();
  const fileInputRef = useRef(null);
  const { connectedPlatforms, fetchPages } = useConnections();

  const [selPlats, setSelPlats] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedDateTime, setSelectedDateTime] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Filter only connected platforms
  const PLATFORMS = ALL_PLATFORMS.filter((p) => connectedPlatforms.includes(p.id));

  // Fetch connections when dialog opens
  useEffect(() => {
    if (open) {
      fetchPages();
    }
  }, [open, fetchPages]);

  const togglePlatform = (id) => setSelPlats((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleClose = () => {
    setSelectedFile(null);
    setSelPlats([]);
    setTitle('');
    setCaption('');
    setSelectedDateTime(null);
    setUploading(false);
    setUploadProgress(0);
    if (onClose) onClose();
  };

  const handleSave = async () => {
    if (selPlats.length === 0) {
      notify.warning('Select at least one platform', 'No Platform');
      return;
    }
    if (!selectedDateTime) {
      notify.warning('Please select a date and time', 'Missing Schedule');
      return;
    }
    if (!title.trim() && !caption.trim()) {
      notify.warning('Add a title or caption', 'Missing Content');
      return;
    }

    const scheduledDate = selectedDateTime.toDate();
    const now = new Date();
    if (scheduledDate <= now) {
      notify.warning('Please select a future date and time', 'Invalid Schedule');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      let s3Url = null;

      if (selectedFile) {
        const presignedResponse = await socialAPI.getPresignedUrl(selectedFile.name, selectedFile.type);
        const data = presignedResponse.data;
        const uploadUrl = data.url || data.Url;
        const key = data.key || data.Key;
        const contentType = data.contentType || data.ContentType || selectedFile.type;

        await socialAPI.uploadToS3(uploadUrl, selectedFile, contentType, (percent) => {
          setUploadProgress(percent);
        });

        s3Url = data.publicUrl || data.PublicUrl;
        if (!s3Url) {
          const baseUrl = import.meta.env.VITE_S3_PUBLIC_URL || 'https://s3.amazonaws.com/abbsiumapp/';
          s3Url = `${baseUrl}${key}`;
        }
      }

      const platformNames = selPlats.map((id) => PLATFORMS.find((p) => p.id === id)?.name).filter(Boolean);
      const isVideoFile = selectedFile?.type?.startsWith('video');

      const payload = {
        videoUrl: isVideoFile ? s3Url : null,
        photoUrl: !isVideoFile && s3Url ? s3Url : null,
        title: title.trim(),
        caption: caption.trim(),
        platforms: platformNames,
        isShort: false,
        scheduleType: 'scheduled',
        scheduledFor: scheduledDate.toISOString()
      };

      const response = await socialAPI.publishAsync(payload);

      if (response.data.status === 'scheduled') {
        notify.success(`Post scheduled for ${dayjs(scheduledDate).format('MMM D, YYYY [at] h:mm A')}`, 'Post Scheduled');
        window.dispatchEvent(new Event('refresh-scheduled-posts'));
        if (onSave) onSave({ title, caption, platforms: selPlats, date: selectedDateTime });
        handleClose();
      } else {
        notify.error('Failed to schedule post', 'Schedule Error');
      }
    } catch (err) {
      console.error('Schedule error:', err);
      notify.error(err.response?.data?.message || 'Failed to schedule post', 'Schedule Error');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const isVideo = selectedFile?.type?.startsWith('video');

  const inputStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '16px',
      bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.6)',
      backdropFilter: 'blur(12px)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(30,66,180,0.12)', borderWidth: '1.5px' },
      '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(30,66,180,0.3)' },
      '&.Mui-focused fieldset': { borderColor: '#1E42B4', borderWidth: '2px' },
      '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(30,66,180,0.1)' }
    },
    '& .MuiInputLabel-root': { fontSize: '0.9rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b' },
    '& .MuiInputBase-input': { fontSize: '0.9rem', py: 1.75, color: isDark ? '#e2e8f0' : '#1e293b' }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen={isMobile}
      maxWidth="sm"
      fullWidth
      TransitionComponent={isMobile ? Transition : undefined}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : { sm: '28px' },
          maxHeight: isMobile ? '100vh' : '94vh',
          height: isMobile ? '100vh' : 'auto',
          mx: isMobile ? 0 : { sm: 0 },
          width: { xs: '100%', sm: '100%' },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: isDark ? '#0f172a' : '#ffffff',
          border: isMobile ? 'none' : `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(30,66,180,0.1)'}`,
          boxShadow: isDark
            ? '0 40px 80px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.03) inset'
            : '0 40px 80px -20px rgba(30,58,138,0.2), 0 0 0 1px rgba(30,66,180,0.05) inset'
        }
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: isDark
            ? 'linear-gradient(180deg, rgba(30,66,180,0.08) 0%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(30,66,180,0.04) 0%, transparent 100%)',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(30,66,180,0.08)'}`,
          flexShrink: 0
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
          <Box
            sx={{
              width: { xs: 40, sm: 44 },
              height: { xs: 40, sm: 44 },
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #1E42B4 0%, #163590 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px -6px rgba(30,66,180,0.4)'
            }}
          >
            <Schedule sx={{ fontSize: { xs: 20, sm: 22 }, color: '#fff' }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1rem', sm: '1.15rem' },
                letterSpacing: '-0.02em',
                color: isDark ? '#f1f5f9' : '#0f172a'
              }}
            >
              Schedule Post
            </Typography>
            {!isMobile && (
              <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#64748b', fontWeight: 500, mt: 0.25 }}>
                Plan your content for later
              </Typography>
            )}
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          sx={{
            height: { xs: 36, sm: 38 },
            width: { xs: 36, sm: 38 },
            borderRadius: '12px',
            bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(100,116,139,0.06)',
            color: isDark ? '#94a3b8' : '#64748b',
            transition: 'all 0.2s',
            '&:hover': { bgcolor: isDark ? 'rgba(251,113,133,0.12)' : 'rgba(239,68,68,0.08)', color: '#ef4444', transform: 'rotate(90deg)' }
          }}
        >
          <Close fontSize="small" />
        </IconButton>
      </Box>

      {/* BODY */}
      <DialogContent sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: { xs: 2.5, sm: 3 }, overflowY: 'auto', flex: 1 }}>
        {/* DROPZONE - Mejorada para móviles */}
        <Box
          onClick={() => fileInputRef.current?.click()}
          sx={{
            position: 'relative',
            borderRadius: { xs: '16px', sm: '20px' },
            border: '2px dashed',
            borderColor: selectedFile
              ? isDark
                ? 'rgba(16,185,129,0.4)'
                : 'rgba(16,185,129,0.5)'
              : isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(100,116,139,0.2)',
            bgcolor: selectedFile
              ? isDark
                ? 'rgba(16,185,129,0.06)'
                : 'rgba(16,185,129,0.04)'
              : isDark
                ? 'rgba(255,255,255,0.03)'
                : 'rgba(100,116,139,0.03)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            p: { xs: 2.5, sm: 4 },
            minHeight: { xs: 100, sm: 120 },
            display: 'flex',
            alignItems: 'center',
            '&:hover': {
              borderColor: selectedFile ? '#10b981' : '#1E42B4',
              bgcolor: selectedFile
                ? isDark
                  ? 'rgba(16,185,129,0.08)'
                  : 'rgba(16,185,129,0.05)'
                : isDark
                  ? 'rgba(30,66,180,0.06)'
                  : 'rgba(30,66,180,0.04)',
              transform: isMobile ? 'none' : 'translateY(-2px)',
              boxShadow: isMobile ? 'none' : '0 8px 32px -8px rgba(0,0,0,0.1)'
            },
            '&:active': {
              transform: 'scale(0.98)',
              borderColor: '#1E42B4'
            }
          }}
        >
          <input type="file" ref={fileInputRef} hidden accept="video/*,image/*" onChange={handleFileChange} />
          {selectedFile ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              <Box
                sx={{
                  width: { xs: 48, sm: 52 },
                  height: { xs: 48, sm: 52 },
                  borderRadius: '14px',
                  bgcolor: isDark ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {isVideo ? <VideoFile sx={{ fontSize: { xs: 24, sm: 26 }, color: '#10b981' }} /> : <PhotoCamera sx={{ fontSize: { xs: 24, sm: 26 }, color: '#10b981' }} />}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#e2e8f0' : '#1e293b',
                    fontSize: { xs: '0.85rem', sm: '0.9rem' },
                    mb: 0.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {selectedFile.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                    {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                  </Typography>
                  <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: isDark ? '#475569' : '#cbd5e1' }} />
                  <Typography sx={{ color: '#10b981', fontSize: { xs: '0.7rem', sm: '0.75rem' }, fontWeight: 600 }}>Ready</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton
                  size="small"
                  onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                  sx={{
                    bgcolor: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)',
                    color: '#ef4444',
                    '&:hover': { bgcolor: isDark ? 'rgba(239,68,68,0.2)' : 'rgba(239,68,68,0.12)' }
                  }}
                >
                  <DeleteOutline sx={{ fontSize: 18 }} />
                </IconButton>
                <CheckCircleOutline sx={{ fontSize: 24, color: '#10b981' }} />
              </Box>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <Box
                sx={{
                  width: { xs: 52, sm: 56 },
                  height: { xs: 52, sm: 56 },
                  borderRadius: '16px',
                  bgcolor: isDark ? 'rgba(30,66,180,0.08)' : 'rgba(30,66,180,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: { xs: 1, sm: 1.5 }
                }}
              >
                <CloudUploadOutlined sx={{ fontSize: { xs: 26, sm: 28 }, color: isDark ? '#64748b' : '#94a3b8' }} />
              </Box>
              <Typography sx={{ fontWeight: 600, color: isDark ? '#cbd5e1' : '#475569', fontSize: { xs: '0.85rem', sm: '0.9rem' }, mb: 0.5 }}>
                {isMobile ? 'Tap to upload media' : 'Click to upload media'}
              </Typography>
              <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: { xs: '0.72rem', sm: '0.78rem' } }}>Video or Image • Max 50MB</Typography>
            </Box>
          )}
        </Box>

        {/* PLATFORMS */}
        <Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: '0.75rem', sm: '0.8rem' },
              color: isDark ? '#94a3b8' : '#64748b',
              mb: 1.5,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Publish to
          </Typography>
          {PLATFORMS.length === 0 ? (
            <Box
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: '14px', sm: '16px' },
                bgcolor: isDark ? 'rgba(251,191,36,0.08)' : 'rgba(251,191,36,0.1)',
                border: '1px dashed',
                borderColor: isDark ? 'rgba(251,191,36,0.25)' : 'rgba(251,191,36,0.35)',
                textAlign: 'center'
              }}
            >
              <Typography sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.85rem' }, color: isDark ? '#fbbf24' : '#d97706', mb: 0.5 }}>
                No connected platforms
              </Typography>
              <Typography sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, color: isDark ? '#94a3b8' : '#64748b' }}>
                Connect your social media accounts to schedule posts
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {PLATFORMS.map((p) => {
                const isSelected = selPlats.includes(p.id);
                const Icon = p.icon;
                return (
                  <Box
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      px: 2,
                      py: 1.25,
                      borderRadius: '14px',
                      cursor: 'pointer',
                      border: '1.5px solid',
                      borderColor: isSelected
                        ? isDark
                          ? alpha(p.color, 0.5)
                          : alpha(p.color, 0.4)
                        : isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(100,116,139,0.1)',
                      bgcolor: isSelected
                        ? isDark
                          ? alpha(p.color, 0.1)
                          : alpha(p.color, 0.06)
                        : isDark
                          ? 'rgba(255,255,255,0.02)'
                          : 'rgba(255,255,255,0.6)',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                      '&:hover': {
                        borderColor: isSelected
                          ? isDark
                            ? alpha(p.color, 0.6)
                            : alpha(p.color, 0.5)
                          : isDark
                            ? 'rgba(255,255,255,0.12)'
                            : 'rgba(100,116,139,0.2)',
                        bgcolor: isSelected
                          ? isDark
                            ? alpha(p.color, 0.14)
                            : alpha(p.color, 0.09)
                          : isDark
                            ? 'rgba(255,255,255,0.04)'
                            : 'rgba(255,255,255,0.8)',
                        transform: 'translateX(2px)'
                      },
                      '&:active': {
                        transform: 'scale(0.98)'
                      }
                    }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '10px',
                        bgcolor: isSelected
                          ? isDark
                            ? alpha(p.color, 0.2)
                            : alpha(p.color, 0.12)
                          : isDark
                            ? 'rgba(255,255,255,0.05)'
                            : 'rgba(0,0,0,0.04)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Icon size={20} style={{ color: isSelected ? p.color : isDark ? '#64748b' : '#94a3b8' }} />
                    </Box>
                    <Typography
                      sx={{
                        flex: 1,
                        fontWeight: isSelected ? 600 : 500,
                        fontSize: '0.875rem',
                        color: isSelected
                          ? isDark
                            ? p.color
                            : p.color
                          : isDark
                            ? '#cbd5e1'
                            : '#475569',
                        transition: 'color 0.2s ease'
                      }}
                    >
                      {p.name}
                    </Typography>
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: isSelected ? p.color : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(100,116,139,0.2)',
                        bgcolor: isSelected ? p.color : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease',
                        flexShrink: 0
                      }}
                    >
                      {isSelected && <CheckCircleOutline sx={{ fontSize: 13, color: '#fff' }} />}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>

        {/* FORM */}
        <TextField
          fullWidth
          label="Title"
          size="medium"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your post a title..."
          sx={inputStyles}
        />
        <TextField
          fullWidth
          multiline
          rows={isMobile ? 2 : 3}
          label="Caption"
          size="medium"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write your caption here..."
          sx={inputStyles}
        />

        {/* DATE & TIME - DateTimePicker */}
        <Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: '0.75rem', sm: '0.8rem' },
              color: isDark ? '#94a3b8' : '#64748b',
              mb: 1.5,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Schedule Date & Time
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              value={selectedDateTime}
              onChange={(newValue) => setSelectedDateTime(newValue)}
              minDateTime={dayjs().add(1, 'minute')}
              slots={{
                openPickerIcon: () => <CalendarMonthOutlined sx={{ fontSize: 20, color: isDark ? '#64748b' : '#94a3b8' }} />
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: 'medium',
                  placeholder: 'Select date & time',
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '16px',
                      bgcolor: isDark ? 'rgba(15,23,42,0.5)' : 'rgba(255,255,255,0.7)',
                      backdropFilter: 'blur(12px)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(30,66,180,0.15)', borderWidth: '1.5px' },
                      '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(30,66,180,0.35)' },
                      '&.Mui-focused fieldset': { borderColor: '#1E42B4', borderWidth: '2px' },
                      '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(30,66,180,0.12)' }
                    },
                    '& .MuiInputLabel-root': { fontSize: '0.9rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b' },
                    '& .MuiInputBase-input': { fontSize: { xs: '0.85rem', sm: '0.9rem' }, py: 1.75, color: isDark ? '#e2e8f0' : '#1e293b' }
                  }
                },
                layout: {
                  sx: {
                    '& .MuiPickersLayout-actionBar button': {
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 600,
                      '&.MuiButton-contained': {
                        background: 'linear-gradient(135deg, #1E42B4 0%, #163590 100%)',
                        boxShadow: '0 4px 14px -3px rgba(30,66,180,0.4)',
                        '&:hover': { boxShadow: '0 6px 20px -3px rgba(30,66,180,0.5)' }
                      }
                    },
                    '& .MuiPickersDay-root.Mui-selected': {
                      bgcolor: '#1E42B4',
                      color: '#fff',
                      '&:hover': { bgcolor: '#163590' }
                    },
                    '& .MuiClockPointer-root': { bgcolor: '#1E42B4' },
                    '& .MuiClockPointer-thumb': { borderColor: '#1E42B4', bgcolor: '#fff' }
                  }
                }
              }}
              label="Select date & time"
              format={isMobile ? "MMM D, h:mm A" : "MMM D, YYYY h:mm A"}
            />
          </LocalizationProvider>
          {selectedDateTime && (
            <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTimeOutlined sx={{ fontSize: 16, color: '#1E42B4' }} />
              <Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' }, color: '#1E42B4', fontWeight: 600 }}>
                {dayjs(selectedDateTime).format(isMobile ? 'ddd, MMM D [at] h:mm A' : 'dddd, MMMM D, YYYY [at] h:mm A')}
              </Typography>
            </Box>
          )}
        </Box>

        {/* UPLOAD PROGRESS */}
        {uploading && (
          <Box
            sx={{
              p: 2.5,
              borderRadius: '18px',
              bgcolor: isDark ? 'rgba(30,66,180,0.06)' : 'rgba(30,66,180,0.03)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(30,66,180,0.1)' : 'rgba(30,66,180,0.08)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
              <CircularProgress size={18} sx={{ color: '#1E42B4' }} />
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: isDark ? '#e2e8f0' : '#475569' }}>
                Uploading {uploadProgress}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{
                height: 6,
                borderRadius: '10px',
                bgcolor: isDark ? 'rgba(30,66,180,0.08)' : 'rgba(30,66,180,0.06)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: '10px',
                  background: 'linear-gradient(90deg, #3B5FDE, #1E42B4)'
                }
              }}
            />
          </Box>
        )}
      </DialogContent>

      {/* FOOTER */}
      <Box
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(30,66,180,0.08)'}`,
          bgcolor: isDark ? 'rgba(0,0,0,0.25)' : 'rgba(248,250,252,0.6)',
          flexShrink: 0
        }}
      >
        <Button
          onClick={handleClose}
          disabled={uploading}
          sx={{
            color: isDark ? '#94a3b8' : '#64748b',
            textTransform: 'none',
            fontWeight: 600,
            fontSize: { xs: '0.85rem', sm: '0.9rem' },
            borderRadius: '12px',
            px: { xs: 2, sm: 2.5 },
            py: { xs: 0.75, sm: 1 },
            '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(100,116,139,0.08)' }
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={uploading || !selectedDateTime || selPlats.length === 0 || connectedPlatforms.length === 0}
          sx={{
            textTransform: 'none',
            borderRadius: '12px',
            px: { xs: 2.5, sm: 3 },
            py: { xs: 0.85, sm: 1.1 },
            fontWeight: 700,
            fontSize: { xs: '0.85rem', sm: '0.9rem' },
            background: 'linear-gradient(135deg, #1E42B4 0%, #163590 100%)',
            boxShadow: '0 8px 24px -6px rgba(30,66,180,0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #163590 0%, #0F2870 100%)',
              boxShadow: '0 12px 32px -6px rgba(30,66,180,0.5)',
              transform: 'translateY(-1px)'
            },
            '&:active': {
              transform: 'translateY(0)'
            },
            '&:disabled': {
              background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(100,116,139,0.15)',
              boxShadow: 'none',
              color: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(100,116,139,0.4)'
            }
          }}
        >
          {uploading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Schedule Post'}
        </Button>
      </Box>
    </Dialog>
  );
}
