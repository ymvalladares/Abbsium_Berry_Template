import { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, Button, TextField, FormControl, Select, MenuItem } from '@mui/material';
import { alpha, useColorScheme } from '@mui/material/styles';
import { useDropzone } from 'react-dropzone';
import {
  IconVideo,
  IconPhoto,
  IconTypography,
  IconUpload,
  IconHash,
  IconLock,
  IconSend,
  IconArrowRight,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandYoutube,
  IconBrandTiktok,
  IconX
} from '@tabler/icons-react';
import { useNotification } from 'contexts/NotificationContext';
import { useConnections } from '../../../hooks/useConnections';
import { usePublish } from '../../../hooks/usePublish';
import PreviewModal from './components/PreviewModal';

const TABS = [
  { id: 'video', label: 'Video', icon: IconVideo },
  { id: 'image', label: 'Image', icon: IconPhoto },
  { id: 'text', label: 'Text Post', icon: IconTypography }
];

const PLATFORM_CARDS = [
  { id: 'facebook', name: 'Facebook', icon: IconBrandFacebook, color: '#1877F2' },
  { id: 'instagram', name: 'Instagram', icon: IconBrandInstagram, color: '#E4405F' },
  { id: 'youtube', name: 'YouTube', icon: IconBrandYoutube, color: '#FF0000' },
  { id: 'tiktok', name: 'TikTok', icon: IconBrandTiktok, color: '#000000' }
];

const ACCEPTED_VIDEO = { 'video/*': [] };
const ACCEPTED_IMAGE = { 'image/*': [] };

export default function PostComposer() {
  const notify = useNotification();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { connectedPlatforms, pages, fetchPages } = useConnections();

  const { posting, networkStatuses, publishSummary, publish } = usePublish({ notify });

  const [tab, setTab] = useState('video');
  const [platforms, setPlatforms] = useState([]);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [privacy, setPrivacy] = useState('public');
  const [hashtags, setHashtags] = useState('');
  const [showHashtagInput, setShowHashtagInput] = useState(false);
  const [fileError, setFileError] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const validateAndSetFile = useCallback((f) => {
    if (!f) {
      setFileError(null);
      return true;
    }
    const isVideo = f.type.startsWith('video');
    const isImage = f.type.startsWith('image');
    if (!isVideo && !isImage) {
      setFileError('Only image and video files are allowed');
      return false;
    }
    if (isVideo) {
      if (f.type !== 'video/mp4' && !f.name.toLowerCase().endsWith('.mp4')) {
        setFileError('Video must be MP4 format');
        return false;
      }
      const maxSize = 256 * 1024 * 1024;
      if (f.size > maxSize) {
        setFileError('Video must be under 256MB');
        return false;
      }
    }
    if (isImage) {
      const maxSize = 10 * 1024 * 1024;
      if (f.size > maxSize) {
        setFileError('Images must be under 10MB');
        return false;
      }
    }
    setFileError(null);
    return true;
  }, []);

  const handleFileDrop = useCallback(
    (f) => {
      if (validateAndSetFile(f)) {
        setFiles([f]);
      } else {
        notify.error(fileError, 'File Validation Error');
      }
    },
    [validateAndSetFile, fileError, notify]
  );

  const handleFileRemove = useCallback(() => {
    setFiles([]);
    setFileError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: tab === 'video' ? ACCEPTED_VIDEO : tab === 'image' ? ACCEPTED_IMAGE : {},
    multiple: false,
    onDrop: (accepted) => {
      if (accepted[0]) handleFileDrop(accepted[0]);
    },
    noClick: false
  });

  const togglePlatform = useCallback((id) => {
    setPlatforms((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }, []);

  const file = files[0];
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  const descCharCount = description.length;

  const reset = useCallback(() => {
    setPlatforms([]);
    setFiles([]);
    setDescription('');
    setTitle('');
    setScheduleEnabled(false);
    setScheduleDate('');
    setScheduleTime('');
    setPrivacy('public');
    setHashtags('');
    setFileError(null);
    setTab('video');
    setShowPreview(false);
  }, []);

  const handlePublishNow = useCallback(() => {
    if (platforms.length === 0) {
      notify.warning('Select at least one platform', 'No Platform');
      return;
    }
    if (!file && tab !== 'text') {
      notify.warning('Upload a file first', 'No File');
      return;
    }
    setShowPreview(true);
  }, [platforms, file, tab, notify]);

  const handlePreviewPublish = useCallback(() => {
    const typeMap = { video: 'video', image: 'post', text: 'post' };
    publish({
      file,
      title,
      description: description + (hashtags ? '\n\n' + hashtags : ''),
      platforms,
      type: typeMap[tab] || 'post',
      scheduleType: scheduleEnabled ? 'scheduled' : 'now',
      scheduledDate: scheduleDate,
      scheduledTime: scheduleTime,
      reset
    });
  }, [publish, file, title, description, platforms, tab, scheduleEnabled, scheduleDate, scheduleTime, hashtags, reset]);

  return (
    <Box sx={{ py: 1, px: { xs: 0, sm: 1 }, width: '100%', position: 'relative', overflowX: 'hidden' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #1E42B4, #163590)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(30,66,180,0.35)'
          }}
        >
          <IconSend size={24} style={{ color: '#fff' }} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.2, color: isDark ? '#e2e8f0' : '#1a1a2e' }}>Create Post</Typography>
          <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280' }}>
            Share your content across multiple platforms with one click
          </Typography>
        </Box>
      </Box>

      {/* Progress bar */}
      <Box sx={{ height: 4, borderRadius: 2, bgcolor: isDark ? 'rgba(30,66,180,0.15)' : '#C7D2FE', mb: 3, overflow: 'hidden' }}>
        <Box
          sx={{
            height: '100%',
            width: '65%',
            borderRadius: 2,
            background: 'linear-gradient(90deg, #1E42B4, #163590, #3B5FDE)',
            transition: 'width 0.4s ease'
          }}
        />
      </Box>

      {/* Tabs */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: { xs: 1, sm: 2 }, mb: 3 }}>
        {TABS.map((t) => {
          const active = tab === t.id;
          const Icon = t.icon;
          return (
            <Box
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setFiles([]);
                setFileError(null);
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: { xs: 0.5, sm: 1.5 },
                py: 1.75,
                px: { xs: 1, sm: 2 },
                borderRadius: 3,
                cursor: 'pointer',
                border: '2px solid',
                borderColor: active ? '#1E42B4' : isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB',
                bgcolor: active ? '#1E42B4' : isDark ? 'rgba(255,255,255,0.04)' : '#fff',
                color: active ? '#fff' : isDark ? '#cbd5e1' : '#374151',
                transition: 'all 0.2s ease',
                minWidth: 0,
                '&:hover': { borderColor: '#1E42B4', bgcolor: active ? '#1E42B4' : isDark ? 'rgba(30,66,180,0.1)' : '#E8EEFF' }
              }}
            >
              <Icon size={22} style={{ color: active ? '#fff' : isDark ? '#cbd5e1' : '#374151' }} />
              <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.72rem', sm: '0.95rem' } }}>{t.label}</Typography>
            </Box>
          );
        })}
      </Box>

      {/* Upload Area */}
      {(tab === 'video' || tab === 'image') && !file && (
        <Box
          {...getRootProps()}
          sx={{
            borderRadius: 3,
            border: '2px dashed',
            borderColor: isDragActive ? '#1E42B4' : isDark ? 'rgba(30,66,180,0.2)' : '#93A8E8',
            bgcolor: isDragActive ? (isDark ? 'rgba(30,66,180,0.1)' : '#E8EEFF') : (isDark ? 'rgba(30,66,180,0.06)' : '#EEF1FE'),
            cursor: 'pointer',
            p: 4,
            textAlign: 'center',
            mb: 2,
            transition: 'all 0.2s ease',
            position: 'relative'
          }}
        >
          <input {...getInputProps()} />
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: isDark ? 'linear-gradient(135deg, rgba(30,66,180,0.2), rgba(30,66,180,0.1))' : 'linear-gradient(135deg, #C7D2FE, #A5B4FC)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}
            >
              {tab === 'video' ? (
                <IconVideo size={40} style={{ color: '#1E42B4' }} />
              ) : (
                <IconPhoto size={40} style={{ color: '#1E42B4' }} />
              )}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: -2,
                  right: -2,
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: '#1E42B4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `3px solid ${isDark ? '#1e293b' : '#fff'}`
                }}
              >
                <IconUpload size={14} style={{ color: '#fff' }} />
              </Box>
            </Box>
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: isDark ? '#e2e8f0' : '#1a1a2e', mb: 0.5 }}>
            Upload Your {tab === 'video' ? 'Video' : 'Image'}
          </Typography>
          <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280', mb: 0.25 }}>
            Drag and drop your {tab} here, or click to browse
          </Typography>
          <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#64748b' : '#9CA3AF', mb: 2 }}>
            {tab === 'video' ? 'Supports MP4, MOV, AVI \u2022 3 min \u2013 10 min recommended' : 'Supports JPG, PNG, GIF \u2022 Max 10MB'}
          </Typography>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 4,
              py: 1.25,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #1E42B4, #163590)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.95rem',
              boxShadow: '0 4px 14px rgba(30,66,180,0.3)'
            }}
          >
            <IconUpload size={18} />
            Choose File
          </Box>
          {fileError && <Typography sx={{ mt: 1.5, color: '#EF4444', fontSize: '0.85rem', fontWeight: 600 }}>{fileError}</Typography>}
        </Box>
      )}

      {/* File preview when uploaded */}
      {file && (
        <Box
          sx={{
            borderRadius: 3,
            border: `2px solid ${isDark ? 'rgba(30,66,180,0.2)' : '#93A8E8'}`,
            bgcolor: isDark ? 'rgba(30,66,180,0.06)' : '#EEF1FE',
            p: { xs: 2, sm: 3 },
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              width: { xs: 80, sm: 120 },
              height: { xs: 56, sm: 80 },
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: isDark ? '#1e293b' : '#E5E7EB',
              flexShrink: 0,
              position: 'relative'
            }}
          >
            {file.type.startsWith('image') ? (
              <Box component="img" src={previewUrl} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Box component="video" src={previewUrl} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: isDark ? '#e2e8f0' : '#1a1a2e' }}>{file.name}</Typography>
            <Typography sx={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '0.8rem' }}>{(file.size / 1024 / 1024).toFixed(1)} MB</Typography>
          </Box>
          <Button onClick={handleFileRemove} size="small" sx={{ minWidth: 0, color: '#EF4444' }}>
            <IconX size={20} />
          </Button>
        </Box>
      )}

      {/* Select Platforms */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <IconSend size={22} style={{ color: '#1E42B4' }} />
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: isDark ? '#e2e8f0' : '#1a1a2e' }}>Select Platforms</Typography>
            <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#6b7280' }}>Choose where you want to publish your content</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
          {PLATFORM_CARDS.map((p) => {
            const selected = platforms.includes(p.id);
            const connected = connectedPlatforms.includes(p.id);
            const Icon = p.icon;
            const account = pages[p.id];
            return (
              <Box
                key={p.id}
                onClick={() => connected && togglePlatform(p.id)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 2,
                  borderRadius: 3,
                  cursor: connected ? 'pointer' : 'not-allowed',
                  border: '2px solid',
                  borderColor: selected ? p.color : isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB',
                  bgcolor: selected ? alpha(p.color, 0.04) : isDark ? 'rgba(255,255,255,0.03)' : '#fff',
                  opacity: connected ? 1 : 0.4,
                  transition: 'all 0.2s ease',
                  '&:hover': connected ? { borderColor: p.color, boxShadow: `0 4px 12px ${alpha(p.color, 0.15)}` } : {}
                }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Icon size={30} style={{ color: p.color }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: isDark ? '#e2e8f0' : '#1a1a2e', lineHeight: 1.2 }}>{p.name}</Typography>
                  {connected && account ? (
                    <Typography
                      sx={{
                        fontSize: '0.72rem',
                        color: isDark ? '#94a3b8' : '#6b7280',
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        lineHeight: 1.3
                      }}
                    >
                      {account.accountName}
                    </Typography>
                  ) : (
                    <Typography sx={{ fontSize: '0.72rem', color: isDark ? '#64748b' : '#9CA3AF', fontWeight: 500, lineHeight: 1.3 }}>Not connected</Typography>
                  )}
                </Box>
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: '2px solid',
                    borderColor: selected ? p.color : isDark ? 'rgba(255,255,255,0.15)' : '#D1D5DB',
                    bgcolor: selected ? p.color : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease',
                    flexShrink: 0
                  }}
                >
                  {selected && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#fff' }} />}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Post Details */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1,
              background: 'linear-gradient(135deg, #1E42B4, #163590)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconSend size={14} style={{ color: '#fff' }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: isDark ? '#e2e8f0' : '#1a1a2e' }}>Post Details</Typography>
        </Box>
        <Box
          sx={{
            borderRadius: 3,
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB'}`,
            bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#fff',
            p: 2.5,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5
          }}
        >
          <TextField
            fullWidth
            placeholder="Add a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#F9FAFB',
                fontSize: '0.95rem',
                color: isDark ? '#e2e8f0' : '#1a1a2e',
                '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB' },
                '&:hover fieldset': { borderColor: '#1E42B4' },
                '&.Mui-focused fieldset': { borderColor: '#1E42B4', borderWidth: '1.5px' },
                '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(30,66,180,0.1)' }
              },
              '& .MuiOutlinedInput-input': {
                py: 1.25,
                fontSize: '0.95rem',
                color: isDark ? '#e2e8f0' : '#1a1a2e'
              },
              '& .MuiInputBase-input::placeholder': {
                color: isDark ? '#64748b' : '#9CA3AF',
                fontSize: '0.95rem'
              }
            }}
          />
          <TextField
            multiline
            minRows={3}
            fullWidth
            placeholder="Add a compelling description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#F9FAFB',
                fontSize: '0.95rem',
                color: isDark ? '#e2e8f0' : '#1a1a2e',
                '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB' },
                '&:hover fieldset': { borderColor: '#1E42B4' },
                '&.Mui-focused fieldset': { borderColor: '#1E42B4', borderWidth: '1.5px' },
                '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(30,66,180,0.1)' }
              },
              '& .MuiOutlinedInput-input': {
                py: 1.25,
                fontSize: '0.95rem',
                color: isDark ? '#e2e8f0' : '#1a1a2e'
              },
              '& .MuiInputBase-input::placeholder': {
                color: isDark ? '#64748b' : '#9CA3AF',
                fontSize: '0.95rem'
              }
            }}
          />
          <Typography
            sx={{
              position: 'absolute',
              bottom: 12,
              right: 16,
              fontSize: '0.75rem',
              color: isDark ? '#64748b' : '#9CA3AF'
            }}
          >
            {descCharCount}/2200
          </Typography>
        </Box>
      </Box>

      {/* Hashtags, Privacy, Review */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, mb: 3, flexWrap: 'wrap' }}>
        <Box
          onClick={() => setShowHashtagInput(!showHashtagInput)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 0.5, sm: 0.75 },
            px: { xs: 1, sm: 2 },
            py: 0.9,
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: showHashtagInput ? '#1E42B4' : isDark ? 'rgba(255,255,255,0.1)' : '#D1D5DB',
            bgcolor: showHashtagInput ? (isDark ? 'rgba(30,66,180,0.12)' : '#E8EEFF') : (isDark ? 'rgba(255,255,255,0.04)' : '#fff'),
            cursor: 'pointer',
            transition: 'all 0.2s',
            height: 40
          }}
        >
          <IconHash size={15} style={{ color: '#1E42B4' }} />
          <Typography sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.82rem' }, color: showHashtagInput ? '#1E42B4' : isDark ? '#cbd5e1' : '#374151' }}>
            {showHashtagInput ? 'Hashtags' : 'Add Hashtags'}
          </Typography>
          {hashtags && (
            <Box
              sx={{
                ml: 0.5,
                px: 1,
                py: 0.25,
                borderRadius: 1.5,
                bgcolor: '#1E42B4',
                minWidth: 18,
                height: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Typography sx={{ fontSize: '0.65rem', color: '#fff', fontWeight: 700 }}>{(hashtags.match(/#/g) || []).length}</Typography>
            </Box>
          )}
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 0.5, sm: 0.75 },
            px: { xs: 0.75, sm: 1.5 },
            borderRadius: 2.5,
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#D1D5DB'}`,
            bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#fff',
            height: 40
          }}
        >
          <IconLock size={15} style={{ color: isDark ? '#94a3b8' : '#6b7280' }} />
          <FormControl sx={{ minWidth: { xs: 55, sm: 78 }, height: 40 }}>
            <Select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
              displayEmpty
              sx={{
                border: 'none',
                fontSize: { xs: '0.7rem', sm: '0.82rem' },
                fontWeight: 600,
                height: 38,
                color: isDark ? '#e2e8f0' : '#374151',
                '& .MuiSelect-select': { 
                  py: 0.5, 
                  px: { xs: 0.25, sm: 1 },
                  display: 'flex',
                  alignItems: 'center'
                },
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                '&:hover .MuiOutlinedInput-notchedOutline': { border: 'none' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { border: 'none' },
                '& .MuiSelect-icon': { 
                  right: { xs: 4, sm: 8 },
                  color: isDark ? '#94a3b8' : '#6b7280'
                }
              }}
            >
              <MenuItem value="public">Public</MenuItem>
              <MenuItem value="friends">Friends</MenuItem>
              <MenuItem value="private">Private</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Button
          onClick={handlePublishNow}
          disabled={posting}
          startIcon={<IconSend size={16} />}
          endIcon={<IconArrowRight size={16} />}
          sx={{
            ml: 'auto',
            px: { xs: 2, sm: 3 },
            height: 40,
            borderRadius: 2.5,
            background: 'linear-gradient(135deg, #1E42B4, #163590)',
            color: '#fff',
            fontWeight: 700,
            fontSize: { xs: '0.75rem', sm: '0.88rem' },
            textTransform: 'none',
            boxShadow: '0 4px 14px rgba(30,66,180,0.3)',
            '&:hover': { background: 'linear-gradient(135deg, #163590, #0F2870)', boxShadow: '0 6px 20px rgba(30,66,180,0.4)' },
            '&:disabled': { opacity: 0.6 }
          }}
        >
          Review
        </Button>
      </Box>

      {/* Hashtags input */}
      {showHashtagInput && (
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            placeholder="Enter hashtags separated by spaces (e.g. #socialmedia #content #marketing)"
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#F9FAFB',
                fontSize: '0.95rem',
                color: isDark ? '#e2e8f0' : '#1a1a2e',
                '& fieldset': { borderColor: '#1E42B4', borderWidth: '1.5px' },
                '&:hover fieldset': { borderColor: '#163590' },
                '&.Mui-focused fieldset': { borderColor: '#163590', borderWidth: '1.5px' },
                '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(30,66,180,0.1)' }
              },
              '& .MuiOutlinedInput-input': { py: 1.25, fontSize: '0.95rem', color: isDark ? '#e2e8f0' : '#1a1a2e' },
              '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#9CA3AF', fontSize: '0.95rem' }
            }}
          />
        </Box>
      )}

      {/* Preview Modal */}
      <PreviewModal
        open={showPreview}
        onClose={() => setShowPreview(false)}
        onPublish={handlePreviewPublish}
        posting={posting}
        publishSummary={publishSummary}
        networkStatuses={networkStatuses}
        file={file}
        previewUrl={previewUrl}
        title={title}
        description={description}
        hashtags={hashtags}
        platforms={platforms}
        tab={tab}
      />
    </Box>
  );
}
