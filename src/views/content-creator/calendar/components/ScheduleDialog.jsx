import { useState, useRef, useEffect } from 'react';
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
  LinearProgress
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  Close,
  CloudUploadOutlined,
  CalendarMonthOutlined,
  AccessTimeOutlined,
  CheckCircleOutline,
  Schedule,
  PhotoCamera,
  VideoFile
} from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import { PLATFORMS as ALL_PLATFORMS } from '../constants';
import { useConnections } from '../../../../hooks/useConnections';
import { socialAPI } from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';

export default function ScheduleDialog({ open, onClose, onSave }) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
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
      '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)', borderWidth: '1.5px' },
      '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(59,130,246,0.3)' },
      '&.Mui-focused fieldset': { borderColor: '#3b82f6', borderWidth: '2px' },
      '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(59,130,246,0.1)' }
    },
    '& .MuiInputLabel-root': { fontSize: '0.9rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b' },
    '& .MuiInputBase-input': { fontSize: '0.9rem', py: 1.75, color: isDark ? '#e2e8f0' : '#1e293b' }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: '24px', sm: '28px' },
          maxHeight: '94vh',
          mx: { xs: 1, sm: 0 },
          width: { xs: 'calc(100% - 16px)', sm: '100%' },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: isDark ? '#0f172a' : '#ffffff',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(59,130,246,0.1)'}`,
          boxShadow: isDark
            ? '0 40px 80px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.03) inset'
            : '0 40px 80px -20px rgba(30,58,138,0.2), 0 0 0 1px rgba(59,130,246,0.05) inset'
        }
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          p: { xs: 2.5, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: isDark
            ? 'linear-gradient(180deg, rgba(59,130,246,0.06) 0%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(59,130,246,0.03) 0%, transparent 100%)',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(59,130,246,0.06)'}`
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px -6px rgba(59,130,246,0.4)'
            }}
          >
            <Schedule sx={{ fontSize: 22, color: '#fff' }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.05rem', sm: '1.15rem' },
                letterSpacing: '-0.02em',
                color: isDark ? '#f1f5f9' : '#0f172a'
              }}
            >
              Schedule Post
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#64748b', fontWeight: 500, mt: 0.25 }}>
              Plan your content for later
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          sx={{
            height: 38,
            width: 38,
            borderRadius: '12px',
            bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(100,116,139,0.04)',
            color: isDark ? '#64748b' : '#94a3b8',
            transition: 'all 0.2s',
            '&:hover': { bgcolor: isDark ? 'rgba(251,113,133,0.1)' : 'rgba(239,68,68,0.06)', color: '#ef4444', transform: 'rotate(90deg)' }
          }}
        >
          <Close fontSize="small" />
        </IconButton>
      </Box>

      {/* BODY */}
      <DialogContent sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto' }}>
        {/* DROPZONE */}
        <Box
          onClick={() => fileInputRef.current?.click()}
          sx={{
            position: 'relative',
            borderRadius: '20px',
            border: '2px dashed',
            borderColor: selectedFile
              ? isDark
                ? 'rgba(16,185,129,0.3)'
                : 'rgba(16,185,129,0.4)'
              : isDark
                ? 'rgba(255,255,255,0.06)'
                : 'rgba(100,116,139,0.15)',
            bgcolor: selectedFile
              ? isDark
                ? 'rgba(16,185,129,0.04)'
                : 'rgba(16,185,129,0.02)'
              : isDark
                ? 'rgba(255,255,255,0.02)'
                : 'rgba(100,116,139,0.02)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            p: { xs: 3, sm: 4 },
            '&:hover': {
              borderColor: selectedFile ? '#10b981' : '#3b82f6',
              bgcolor: selectedFile
                ? isDark
                  ? 'rgba(16,185,129,0.06)'
                  : 'rgba(16,185,129,0.03)'
                : isDark
                  ? 'rgba(59,130,246,0.04)'
                  : 'rgba(59,130,246,0.03)',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 32px -8px rgba(0,0,0,0.1)'
            }
          }}
        >
          <input type="file" ref={fileInputRef} hidden accept="video/*,image/*" onChange={handleFileChange} />
          {selectedFile ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '14px',
                  bgcolor: isDark ? 'rgba(16,185,129,0.1)' : 'rgba(16,185,129,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {isVideo ? <VideoFile sx={{ fontSize: 26, color: '#10b981' }} /> : <PhotoCamera sx={{ fontSize: 26, color: '#10b981' }} />}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#e2e8f0' : '#1e293b',
                    fontSize: '0.9rem',
                    mb: 0.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {selectedFile.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.75rem' }}>
                    {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                  </Typography>
                  <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: isDark ? '#475569' : '#cbd5e1' }} />
                  <Typography sx={{ color: '#10b981', fontSize: '0.75rem', fontWeight: 600 }}>Ready</Typography>
                </Box>
              </Box>
              <CheckCircleOutline sx={{ fontSize: 24, color: '#10b981' }} />
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '16px',
                  bgcolor: isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5
                }}
              >
                <CloudUploadOutlined sx={{ fontSize: 28, color: isDark ? '#64748b' : '#94a3b8' }} />
              </Box>
              <Typography sx={{ fontWeight: 600, color: isDark ? '#cbd5e1' : '#475569', fontSize: '0.9rem', mb: 0.5 }}>
                Upload Media
              </Typography>
              <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.78rem' }}>Video or Image • Max 50MB</Typography>
            </Box>
          )}
        </Box>

        {/* PLATFORMS */}
        <Box>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '0.8rem',
              color: isDark ? '#94a3b8' : '#64748b',
              mb: 1.5,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Platforms
          </Typography>
          {PLATFORMS.length === 0 ? (
            <Box
              sx={{
                p: 2.5,
                borderRadius: '16px',
                bgcolor: isDark ? 'rgba(251,191,36,0.06)' : 'rgba(251,191,36,0.08)',
                border: '1px dashed',
                borderColor: isDark ? 'rgba(251,191,36,0.2)' : 'rgba(251,191,36,0.3)',
                textAlign: 'center'
              }}
            >
              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: isDark ? '#fbbf24' : '#d97706', mb: 0.5 }}>
                No connected platforms
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#94a3b8' : '#64748b' }}>
                Connect your social media accounts to schedule posts
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {PLATFORMS.map((p) => {
                const isSelected = selPlats.includes(p.id);
                return (
                  <Tooltip key={p.id} title={p.name} arrow placement="top">
                    <Box
                      onClick={() => togglePlatform(p.id)}
                      sx={{
                        p: 1.25,
                        borderRadius: '14px',
                        cursor: 'pointer',
                        border: '1.5px solid',
                        borderColor: isSelected ? '#3b82f6' : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(100,116,139,0.1)',
                        bgcolor: isSelected ? (isDark ? 'rgba(59,130,246,0.12)' : 'rgba(59,130,246,0.06)') : 'transparent',
                        transition: 'all 0.25s',
                        position: 'relative',
                        '&:hover': {
                          borderColor: isSelected ? '#3b82f6' : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(59,130,246,0.2)',
                          bgcolor: isSelected
                            ? isDark
                              ? 'rgba(59,130,246,0.15)'
                              : 'rgba(59,130,246,0.08)'
                            : isDark
                              ? 'rgba(255,255,255,0.03)'
                              : 'rgba(59,130,246,0.03)'
                        }
                      }}
                    >
                      <p.icon size={22} style={{ color: isSelected ? '#3b82f6' : isDark ? '#64748b' : '#94a3b8' }} />
                      {isSelected && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: -4,
                            right: -4,
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            bgcolor: '#3b82f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(59,130,246,0.4)'
                          }}
                        >
                          <CheckCircleOutline sx={{ fontSize: 9, color: '#fff' }} />
                        </Box>
                      )}
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
          )}
        </Box>

        {/* FORM */}
        <TextField fullWidth label="Title" size="medium" value={title} onChange={(e) => setTitle(e.target.value)} sx={inputStyles} />
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Caption"
          size="medium"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          sx={inputStyles}
        />

        {/* DATE & TIME - DateTimePicker */}
        <Box>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '0.8rem',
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
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '16px',
                      bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.6)',
                      backdropFilter: 'blur(12px)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)', borderWidth: '1.5px' },
                      '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(59,130,246,0.3)' },
                      '&.Mui-focused fieldset': { borderColor: '#3b82f6', borderWidth: '2px' },
                      '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(59,130,246,0.1)' }
                    },
                    '& .MuiInputLabel-root': { fontSize: '0.9rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b' },
                    '& .MuiInputBase-input': { fontSize: '0.9rem', py: 1.75, color: isDark ? '#e2e8f0' : '#1e293b' }
                  }
                },
                layout: {
                  sx: {
                    '& .MuiPickersLayout-actionBar button': {
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 600,
                      '&.MuiButton-contained': {
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        boxShadow: '0 4px 14px -3px rgba(59,130,246,0.4)',
                        '&:hover': { boxShadow: '0 6px 20px -3px rgba(59,130,246,0.5)' }
                      }
                    },
                    '& .MuiPickersDay-root.Mui-selected': {
                      bgcolor: '#3b82f6',
                      color: '#fff',
                      '&:hover': { bgcolor: '#2563eb' }
                    },
                    '& .MuiClockPointer-root': { bgcolor: '#3b82f6' },
                    '& .MuiClockPointer-thumb': { borderColor: '#3b82f6', bgcolor: '#fff' }
                  }
                }
              }}
              label="Select date & time"
              format="MMM D, YYYY h:mm A"
            />
          </LocalizationProvider>
          {selectedDateTime && (
            <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTimeOutlined sx={{ fontSize: 16, color: '#3b82f6' }} />
              <Typography sx={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 600 }}>
                {dayjs(selectedDateTime).format('dddd, MMMM D, YYYY [at] h:mm A')}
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
              bgcolor: isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.03)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.08)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
              <CircularProgress size={18} sx={{ color: '#3b82f6' }} />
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
                bgcolor: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.06)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: '10px',
                  background: 'linear-gradient(90deg, #60a5fa, #3b82f6)'
                }
              }}
            />
          </Box>
        )}
      </DialogContent>

      {/* FOOTER */}
      <Box
        sx={{
          p: { xs: 2, sm: 2.5 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(59,130,246,0.06)'}`,
          bgcolor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(248,250,252,0.5)'
        }}
      >
        <Button
          onClick={handleClose}
          disabled={uploading}
          sx={{
            color: isDark ? '#94a3b8' : '#64748b',
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
            borderRadius: '14px',
            px: 2.5,
            py: 1,
            '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(100,116,139,0.06)' }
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
            borderRadius: '14px',
            px: 3,
            py: 1.1,
            fontWeight: 700,
            fontSize: '0.9rem',
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            boxShadow: '0 8px 24px -6px rgba(59,130,246,0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              boxShadow: '0 12px 32px -6px rgba(59,130,246,0.5)',
              transform: 'translateY(-1px)'
            },
            '&:disabled': {
              background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(100,116,139,0.12)',
              boxShadow: 'none',
              color: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(100,116,139,0.4)'
            }
          }}
        >
          {uploading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Schedule'}
        </Button>
      </Box>
    </Dialog>
  );
}
