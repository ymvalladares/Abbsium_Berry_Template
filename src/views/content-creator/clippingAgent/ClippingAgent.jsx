import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Stack,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Fade,
  CircularProgress,
  Chip,
  LinearProgress,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha, useColorScheme } from '@mui/material/styles';
import {
  IconScissors,
  IconLink,
  IconX,
  IconTarget,
  IconChevronLeft,
  IconSparkles,
  IconDeviceMobile,
  IconDeviceTv,
  IconSquare,
  IconCheck,
  IconRefresh,
  IconArrowRight,
  IconBrandTiktok,
  IconBrandInstagram,
  IconBrandYoutube,
  IconWand
} from '@tabler/icons-react';

import GeneratedClipsQueue from './GeneratedClipsQueue';
import { useNotification } from 'contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { clippingAPI } from 'services/AxiosService';
import { clippingSignalR } from 'services/ClippingSignalRService';
import { ACCENT, GRADIENT_MAIN, glowShadow, glassCard, gradientIconBox, gradientText, AuroraLayer, glassInput } from '../../chat/aiUi';

const getYoutubeId = (url) => {
  const m = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  return m && m[2].length === 11 ? m[2] : null;
};

const CLIP_COUNTS = [
  { value: 3, label: '3', sub: 'Quick' },
  { value: 5, label: '5', sub: 'Balanced' },
  { value: 10, label: '10', sub: 'Complete' }
];

const ASPECT_RATIOS = [
  { id: '9:16', label: '9:16', sub: 'Vertical', icon: IconDeviceMobile, platforms: 'TikTok, Reels, Shorts' },
  { id: '1:1', label: '1:1', sub: 'Square', icon: IconSquare, platforms: 'Feed, Profile' },
  { id: '16:9', label: '16:9', sub: 'Landscape', icon: IconDeviceTv, platforms: 'YouTube, Vimeo' }
];

const PLATFORMS = [
  { icon: IconBrandTiktok, label: 'TikTok', color: '#000' },
  { icon: IconBrandInstagram, label: 'Reels', color: '#E4405F' },
  { icon: IconBrandYoutube, label: 'Shorts', color: '#FF0000' }
];

const transformClipData = (c) => {
  const hashtags = c.hashtags ? (typeof c.hashtags === 'string' ? c.hashtags.split(',') : c.hashtags) : ['#viral', '#fyp', '#trending'];
  const hooks = c.hookText ? [c.hookText] : ['Wait for it...'];
  return {
    id: c.id,
    progress: 100,
    status: 'ready',
    viralScore: Math.round(c.engagementScore || 75),
    hookTime: `${Math.floor(c.startTimeSeconds / 60)}:${String(c.startTimeSeconds % 60).padStart(2, '0')}`,
    hashtags,
    hooks,
    bestTime: c.bestTimeToPost || '9:00 AM',
    videoUrl: c.videoUrl,
    thumbnailUrl: c.thumbnailUrl,
    title: c.title,
    description: c.description,
    duration: c.durationSeconds
  };
};

export default function ClippingAgent() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const notify = useNotification();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [url, setUrl] = useState('');
  const [clipCount, setClipCount] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [isGenerating, setIsGenerating] = useState(false);
  const [startGen, setStartGen] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState('pending');
  const [jobProgress, setJobProgress] = useState(0);
  const [jobMessage, setJobMessage] = useState('');
  const [generatedClips, setGeneratedClips] = useState([]);

  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  const videoId = useMemo(() => getYoutubeId(url), [url]);
  const canNext = step === 0 ? Boolean(videoId) : true;

  useEffect(() => {
    clippingSignalR.start();

    const unsubscribe = clippingSignalR.onStatusChange(async (type, data) => {
      if (type === 'progress') {
        if (data.jobId !== currentJobId) return;
        setJobStatus(data.status);
        setJobProgress(data.progress);
        setJobMessage(data.message || '');
      } else if (type === 'completed') {
        if (data.jobId !== currentJobId) return;
        setJobStatus('completed');
        setJobProgress(100);
        try {
          const res = await clippingAPI.getJob(data.jobId);
          const job = res.data;
          if (job.clips && job.clips.length > 0) {
            const clips = job.clips.map(transformClipData);
            setGeneratedClips(clips);
            setIsGenerating(false);
            notifyRef.current.success(`${clips.length} clips generated successfully!`, 'Clips Ready');
          }
        } catch (err) {
          console.error('Failed to fetch completed job:', err);
          setIsGenerating(false);
        }
      } else if (type === 'failed') {
        if (data.jobId !== currentJobId) return;
        setJobStatus('failed');
        setJobProgress(0);
        setIsGenerating(false);
        notifyRef.current.error(data.error || 'Clip generation failed', 'Error');
      }
    });

    return () => {
      unsubscribe();
    };
  }, [currentJobId]);

  const handleGenerate = async () => {
    try {
      setStartGen(true);
      setIsGenerating(true);
      setJobStatus('pending');
      setJobProgress(0);
      setJobMessage('Starting...');
      setGeneratedClips([]);

      const res = await clippingAPI.createJob(url, clipCount, 30, 60, aspectRatio);
      const jobId = res.data.jobId;
      setCurrentJobId(jobId);
      clippingSignalR.trackJob(jobId);

      notify.info('Clip generation started. This may take a few minutes.', 'Generating Clips');
    } catch (err) {
      setIsGenerating(false);
      setStartGen(false);
      setJobProgress(0);
      setJobMessage('');
      notify.error(err.response?.data?.message || 'Failed to create clip job', 'Error');
    }
  };

  const handlePublish = () => {
    notify.success('Opening post composer with generated clips', 'Ready to Publish');
    navigate('/platform/content/post');
  };

  const handleCleanup = async () => {
    if (!currentJobId) {
      notify.error('No job ID found', 'Error');
      return;
    }
    try {
      const confirmed = window.confirm(
        'This will delete all clips from S3 storage. Make sure you have downloaded or published them first. Continue?'
      );
      if (!confirmed) return;

      console.log('Cleaning up job:', currentJobId);
      await clippingAPI.cleanupPublishedClips(currentJobId);
      console.log('Cleanup successful');
      notify.success('Clips removed from S3. You saved storage space!', 'Storage Cleaned');
      setGeneratedClips([]);
    } catch (err) {
      console.error('Cleanup error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to cleanup clips';
      notify.error(msg, 'Error');
    }
  };

  const reset = () => {
    setUrl('');
    setClipCount(5);
    setAspectRatio('9:16');
    setIsGenerating(false);
    setStartGen(false);
    setStep(0);
    setCurrentJobId(null);
    setJobStatus('pending');
    setJobProgress(0);
    setJobMessage('');
    setGeneratedClips([]);
  };

  const StepIndicator = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
      {[0, 1].map((i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            onClick={() => i < step && setStep(i)}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: step === i ? GRADIENT_MAIN : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(59,130,246,0.06)',
              border: step === i ? 'none' : `1.5px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(59,130,246,0.15)'}`,
              cursor: i < step ? 'pointer' : 'default',
              transition: 'all 0.3s',
              boxShadow: step === i ? glowShadow('59,130,246', 0.4, 12) : 'none'
            }}
          >
            {i < step ? (
              <IconCheck size={14} color={isDark ? '#fff' : ACCENT} />
            ) : (
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, color: step === i ? '#fff' : 'text.secondary' }}>{i + 1}</Typography>
            )}
          </Box>
          {i < 1 && (
            <Box
              sx={{
                width: 60,
                height: 2,
                borderRadius: 1,
                bgcolor: i < step ? ACCENT : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.1)',
                transition: 'all 0.3s'
              }}
            />
          )}
        </Box>
      ))}
      <Box sx={{ ml: 'auto', display: { xs: 'none', sm: 'block' } }}>
        <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary', letterSpacing: '0.04em' }}>
          Step {step + 1} of 2
        </Typography>
      </Box>
    </Box>
  );

  const GenerationProgressPanel = () => (
    <Box
      sx={{
        ...glassCard(isDark),
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: 'fit-content',
        position: isMobile ? 'static' : 'sticky',
        top: isMobile ? 'auto' : 100
      }}
    >
      <AuroraLayer isDark={isDark} />

      <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 2.5, sm: 3 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
          <Box
            sx={{
              ...gradientIconBox(40, '14px'),
              '@keyframes aiPulse': {
                '0%': { boxShadow: glowShadow('59,130,246', 0.35, 14) },
                '50%': { boxShadow: glowShadow('59,130,246', 0.65, 22) },
                '100%': { boxShadow: glowShadow('59,130,246', 0.35, 14) }
              },
              animation: isGenerating ? 'aiPulse 2s ease-in-out infinite' : undefined
            }}
          >
            <IconSparkles size={20} color="#fff" />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em' }}>AI Processing</Typography>
            <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>Real-time generation stats</Typography>
          </Box>
          {jobStatus === 'completed' && (
            <Chip
              size="small"
              icon={<IconCheck size={12} />}
              label="Ready"
              sx={{
                borderRadius: '12px',
                height: 24,
                fontSize: '0.65rem',
                fontWeight: 700,
                bgcolor: alpha('#10b981', 0.12),
                color: '#10b981',
                boxShadow: glowShadow('16,185,129', 0.3, 8),
                '& .MuiChip-icon': { color: '#10b981' }
              }}
            />
          )}
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
          {[
            { label: 'Clips', value: clipCount, icon: IconScissors, color: '#3b82f6' },
            {
              label: 'Format',
              value: aspectRatio,
              icon: aspectRatio === '9:16' ? IconDeviceMobile : aspectRatio === '1:1' ? IconSquare : IconDeviceTv,
              color: '#60a5fa'
            },
            {
              label: 'Status',
              value: jobStatus === 'completed' ? 'Ready' : jobStatus,
              icon: jobStatus === 'completed' ? IconCheck : IconSparkles,
              color: jobStatus === 'completed' ? '#10b981' : '#2563eb'
            },
            { label: 'Progress', value: `${Math.round(jobProgress)}%`, icon: IconTarget, color: '#f59e0b' }
          ].map((item, i) => (
            <Box
              key={i}
              sx={{
                p: 1.5,
                borderRadius: '16px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255,255,255,0.07)' : alpha(ACCENT, 0.1),
                bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.25s',
                '&:hover': { borderColor: alpha(item.color, 0.4), boxShadow: glowShadow('59,130,246', 0.12, 12) }
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '10px',
                  background: `linear-gradient(135deg, ${alpha(item.color, 0.18)}, ${alpha(item.color, 0.06)})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1,
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12)`
                }}
              >
                <item.icon size={14} color={item.color} />
              </Box>
              <Typography
                sx={{
                  fontSize: '0.6rem',
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  lineHeight: 1.2
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  color: 'text.primary',
                  letterSpacing: '-0.01em',
                  mt: 0.15,
                  textTransform: 'capitalize'
                }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 2.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary' }}>
              {jobStatus === 'completed' ? 'Generation complete' : 'Generation progress'}
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b' }}>{Math.round(jobProgress)}%</Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={jobProgress || 0}
            sx={{
              height: 8,
              borderRadius: '8px',
              bgcolor: isDark ? 'rgba(59,130,246,0.1)' : alpha(ACCENT, 0.1),
              boxShadow: `inset 0 1px 2px rgba(0,0,0,0.08)`,
              '& .MuiLinearProgress-bar': {
                borderRadius: '8px',
                background:
                  jobStatus === 'completed' ? 'linear-gradient(90deg, #10b981, #34d399)' : 'linear-gradient(90deg, #60a5fa, #2563eb)'
              }
            }}
          />
          {jobMessage && jobStatus !== 'completed' && (
            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', mt: 1 }}>{jobMessage}</Typography>
          )}
        </Box>

        <Box sx={{ height: 1, background: `linear-gradient(90deg, transparent, ${alpha(ACCENT, 0.2)}, transparent)`, my: 2.5 }} />

        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', mb: 1.5, letterSpacing: '-0.01em' }}>Target Platforms</Typography>
        <Stack spacing={1}>
          {PLATFORMS.map((p, i) => {
            const Icon = p.icon;
            return (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.25,
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255,255,255,0.07)' : alpha(ACCENT, 0.1),
                  bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: alpha(p.color, 0.35), bgcolor: alpha(p.color, 0.06), transform: 'translateY(-1px)' }
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '10px',
                    bgcolor: alpha(p.color, isDark ? 0.15 : 0.08),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1)`
                  }}
                >
                  <Icon size={16} color={p.color} />
                </Box>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.primary' }}>{p.label}</Typography>
                <Box
                  sx={{
                    ml: 'auto',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: '#10b981',
                    boxShadow: `0 0 8px ${alpha('#10b981', 0.6)}`
                  }}
                />
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ py: { xs: 1.5, sm: 2 }, width: '100%', maxWidth: '100%' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={gradientIconBox(40, '14px')}>
            <IconScissors size={18} color="#fff" />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.15rem' }, letterSpacing: '-0.02em', ...gradientText }}>
              Clipping Agent
            </Typography>
            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.15 }}>Turn long videos into viral short clips</Typography>
          </Box>
        </Stack>
        {startGen && (
          <Button
            size="small"
            startIcon={<IconRefresh size={14} />}
            onClick={reset}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '12px',
              fontSize: '0.75rem',
              color: ACCENT,
              border: '1px solid',
              borderColor: alpha(ACCENT, 0.25),
              bgcolor: alpha(ACCENT, 0.06),
              '&:hover': { bgcolor: alpha(ACCENT, 0.12), borderColor: alpha(ACCENT, 0.4) }
            }}
          >
            New
          </Button>
        )}
      </Stack>

      {!startGen && (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 2.5, alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
            <Box sx={{ ...glassCard(isDark), overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <AuroraLayer isDark={isDark} />

              <Box sx={{ p: { xs: 2.5, sm: 3 }, flex: 1, position: 'relative', zIndex: 1 }}>
                <StepIndicator />

                {step === 0 && (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>Paste your video URL</Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.5 }}>
                        We'll find the best moments and turn them into short clips automatically
                      </Typography>
                    </Box>

                    <TextField
                      size="small"
                      fullWidth
                      placeholder="https://youtube.com/watch?v=..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <IconLink size={16} color={videoId ? '#10b981' : isDark ? '#64748b' : '#94a3b8'} />
                          </InputAdornment>
                        ),
                        endAdornment: url && (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setUrl('')} sx={{ p: 0.5 }}>
                              <IconX size={14} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                      sx={{ ...glassInput(isDark), '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />

                    {videoId && (
                      <Fade in timeout={300}>
                        <Box
                          sx={{
                            borderRadius: 3,
                            overflow: 'hidden',
                            border: '1px solid',
                            borderColor: isDark ? 'rgba(255,255,255,0.1)' : alpha(ACCENT, 0.15),
                            boxShadow: glowShadow('59,130,246', 0.2, 20)
                          }}
                        >
                          <Box sx={{ position: 'relative', paddingTop: '56.25%', bgcolor: '#000' }}>
                            <iframe
                              src={`https://www.youtube.com/embed/${videoId}`}
                              title="Preview"
                              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                              allowFullScreen
                            />
                          </Box>
                        </Box>
                      </Fade>
                    )}
                  </Stack>
                )}

                {step === 1 && (
                  <Stack spacing={3}>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>Quick settings</Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.5 }}>
                        Choose how many clips and what format you need
                      </Typography>
                    </Box>

                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          color: 'text.secondary',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          mb: 1.25
                        }}
                      >
                        Number of clips
                      </Typography>
                      <Stack direction="row" spacing={1.25}>
                        {CLIP_COUNTS.map((c) => {
                          const sel = clipCount === c.value;
                          return (
                            <Box
                              key={c.value}
                              onClick={() => setClipCount(c.value)}
                              sx={{
                                flex: 1,
                                py: { xs: 1.5, sm: 2 },
                                px: { xs: 1, sm: 1.5 },
                                borderRadius: '18px',
                                border: '2px solid',
                                borderColor: sel ? ACCENT : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(59,130,246,0.15)',
                                bgcolor: sel ? alpha(ACCENT, 0.08) : isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
                                cursor: 'pointer',
                                textAlign: 'center',
                                transition: 'all 0.2s',
                                position: 'relative',
                                boxShadow: sel ? glowShadow('59,130,246', 0.25, 14) : 'none',
                                '&:hover': { borderColor: ACCENT, transform: 'translateY(-1px)' }
                              }}
                            >
                              {sel && (
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: 6,
                                    right: 6,
                                    width: 18,
                                    height: 18,
                                    borderRadius: '50%',
                                    bgcolor: '#10b981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 8px rgba(16,185,129,0.4)'
                                  }}
                                >
                                  <IconCheck size={10} color="#fff" />
                                </Box>
                              )}
                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  fontSize: { xs: '1.3rem', sm: '1.5rem' },
                                  color: sel ? ACCENT : 'text.primary',
                                  lineHeight: 1
                                }}
                              >
                                {c.value}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '0.7rem',
                                  color: sel ? ACCENT : 'text.secondary',
                                  fontWeight: 700,
                                  mt: 0.3,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.04em'
                                }}
                              >
                                {c.sub}
                              </Typography>
                            </Box>
                          );
                        })}
                      </Stack>
                    </Box>

                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          color: 'text.secondary',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          mb: 1.25
                        }}
                      >
                        Aspect ratio
                      </Typography>
                      <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                        {ASPECT_RATIOS.map((r) => {
                          const sel = aspectRatio === r.id;
                          const Icon = r.icon;
                          return (
                            <Box
                              key={r.id}
                              onClick={() => setAspectRatio(r.id)}
                              sx={{
                                flex: { xs: '1 1 calc(33.333% - 10px)', sm: 1 },
                                minWidth: { xs: 'calc(33.333% - 10px)', sm: 0 },
                                p: { xs: 1.25, sm: 1.5 },
                                borderRadius: '18px',
                                border: '2px solid',
                                borderColor: sel ? ACCENT : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(59,130,246,0.15)',
                                bgcolor: sel ? alpha(ACCENT, 0.08) : isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.7)',
                                cursor: 'pointer',
                                textAlign: 'center',
                                transition: 'all 0.2s',
                                position: 'relative',
                                boxShadow: sel ? glowShadow('59,130,246', 0.25, 14) : 'none',
                                '&:hover': { borderColor: ACCENT, transform: 'translateY(-1px)' }
                              }}
                            >
                              {sel && (
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: 6,
                                    right: 6,
                                    width: 18,
                                    height: 18,
                                    borderRadius: '50%',
                                    bgcolor: '#10b981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 8px rgba(16,185,129,0.4)'
                                  }}
                                >
                                  <IconCheck size={10} color="#fff" />
                                </Box>
                              )}
                              <Box
                                sx={{
                                  width: 36,
                                  height: 36,
                                  mx: 'auto',
                                  mb: 0.75,
                                  borderRadius: '12px',
                                  background: sel ? GRADIENT_MAIN : alpha(ACCENT, 0.1),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  boxShadow: sel ? glowShadow('59,130,246', 0.35, 10) : 'none',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <Icon size={16} color={sel ? '#fff' : ACCENT} />
                              </Box>
                              <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: sel ? ACCENT : 'text.primary' }}>
                                {r.label}
                              </Typography>
                              <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600, mt: 0.2 }}>
                                {r.sub}
                              </Typography>
                              {!isMobile && (
                                <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', mt: 0.5, lineHeight: 1.3 }}>
                                  {r.platforms}
                                </Typography>
                              )}
                            </Box>
                          );
                        })}
                      </Stack>
                    </Box>
                  </Stack>
                )}
              </Box>

              <Box
                sx={{
                  borderTop: '1px solid',
                  borderColor: isDark ? 'rgba(255,255,255,0.06)' : alpha(ACCENT, 0.12),
                  px: { xs: 2.5, sm: 3 },
                  py: { xs: 1.5, sm: 2 },
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  position: 'relative',
                  zIndex: 1,
                  bgcolor: isDark ? 'rgba(0,0,0,0.15)' : 'rgba(59,130,246,0.015)'
                }}
              >
                <Box>
                  {step > 0 && (
                    <Button
                      size="small"
                      startIcon={<IconChevronLeft size={14} />}
                      onClick={() => setStep((s) => s - 1)}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        color: 'text.secondary',
                        '&:hover': { bgcolor: alpha(ACCENT, 0.08), color: ACCENT }
                      }}
                    >
                      Back
                    </Button>
                  )}
                </Box>
                <Box>
                  {step < 1 ? (
                    <Button
                      size="small"
                      endIcon={<IconArrowRight size={14} />}
                      onClick={() => setStep((s) => s + 1)}
                      disabled={!canNext}
                      variant="contained"
                      sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: '12px',
                        px: 3,
                        py: 1,
                        fontSize: '0.8rem',
                        backgroundImage: GRADIENT_MAIN,
                        boxShadow: glowShadow('59,130,246', 0.5, 16),
                        transition: 'all 0.25s',
                        '&:hover': {
                          backgroundImage: GRADIENT_MAIN,
                          filter: 'brightness(1.1) saturate(1.1)',
                          boxShadow: glowShadow('59,130,246', 0.65, 20),
                          transform: 'translateY(-1px)'
                        },
                        '&:disabled': { bgcolor: alpha(ACCENT, 0.3), backgroundImage: 'none', boxShadow: 'none' }
                      }}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      startIcon={isGenerating ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <IconSparkles size={14} />}
                      disabled={!canNext || isGenerating}
                      onClick={handleGenerate}
                      variant="contained"
                      sx={{
                        px: 3,
                        py: 1,
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        backgroundImage: GRADIENT_MAIN,
                        boxShadow: glowShadow('59,130,246', 0.5, 16),
                        transition: 'all 0.25s',
                        '&:hover': {
                          backgroundImage: GRADIENT_MAIN,
                          filter: 'brightness(1.1) saturate(1.1)',
                          boxShadow: glowShadow('59,130,246', 0.65, 20),
                          transform: 'translateY(-1px)'
                        },
                        '&:disabled': { bgcolor: alpha(ACCENT, 0.3), backgroundImage: 'none', boxShadow: 'none' }
                      }}
                    >
                      {isGenerating ? 'Generating...' : `Generate ${clipCount} clips`}
                    </Button>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              width: { xs: '100%', lg: 420 },
              minWidth: { lg: 420 },
              maxWidth: { lg: 420 },
              flexShrink: 0,
              display: { xs: 'block', lg: 'block' }
            }}
          >
            <Box sx={{ ...glassCard(isDark), overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <AuroraLayer isDark={isDark} />

              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ p: { xs: 2.5, sm: 3 }, pb: 0, position: 'relative', zIndex: 1 }}
              >
                <Box sx={gradientIconBox(40, '14px')}>
                  <IconSparkles size={20} color="#fff" />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em' }}>How it works</Typography>
                  <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>AI-powered clipping in 3 steps</Typography>
                </Box>
              </Stack>

              <Stack spacing={2} sx={{ flex: 1, p: { xs: 2.5, sm: 3 }, pt: { xs: 2, sm: 2.5 }, position: 'relative', zIndex: 1 }}>
                {[
                  {
                    step: '01',
                    title: 'Paste a video URL',
                    desc: 'Any YouTube, Vimeo or direct video link. 10-30 min videos work best for quality clips.',
                    icon: IconLink,
                    color: '#60a5fa',
                    bg: alpha('#60a5fa', 0.12)
                  },
                  {
                    step: '02',
                    title: 'AI finds the best moments',
                    desc: 'Our AI analyzes the transcript and identifies the most engaging, viral-worthy segments automatically.',
                    icon: IconWand,
                    color: '#2563eb',
                    bg: alpha('#2563eb', 0.12)
                  },
                  {
                    step: '03',
                    title: 'Get ready-to-post clips',
                    desc: 'Receive 3-10 short clips in 2-5 minutes, each with viral score, hashtags, and posting tips.',
                    icon: IconScissors,
                    color: '#14b8a6',
                    bg: alpha('#14b8a6', 0.12)
                  }
                ].map((item, i) => (
                  <Box
                    key={i}
                    sx={{
                      p: 2,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255,255,255,0.07)' : alpha(ACCENT, 0.12),
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.25s',
                      '&:hover': {
                        borderColor: alpha(ACCENT, 0.3),
                        boxShadow: glowShadow('59,130,246', 0.15, 14),
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                      <Box
                        sx={{
                          position: 'relative',
                          width: 44,
                          height: 44,
                          borderRadius: '14px',
                          bgcolor: item.bg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <item.icon size={20} color={item.color} />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: -4,
                            right: -4,
                            width: 18,
                            height: 18,
                            borderRadius: '50%',
                            bgcolor: item.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 2px 8px ${alpha(item.color, 0.5)}`
                          }}
                        >
                          <Typography sx={{ fontSize: '0.5rem', fontWeight: 800, color: '#fff' }}>{item.step}</Typography>
                        </Box>
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', mb: 0.25, color: 'text.primary' }}>{item.title}</Typography>
                        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', lineHeight: 1.5 }}>{item.desc}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Box>
        </Box>
      )}

      {startGen && (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 2.5, alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
            <GeneratedClipsQueue
              clips={generatedClips}
              isGenerating={isGenerating}
              jobStatus={jobStatus}
              jobProgress={jobProgress}
              jobMessage={jobMessage}
              clipCount={clipCount}
              format={aspectRatio}
              onPublish={handlePublish}
              onCleanup={handleCleanup}
              onReset={reset}
            />
          </Box>

          {!isMobile && (
            <Box sx={{ width: 420, minWidth: 420, maxWidth: 420, flexShrink: 0 }}>
              <GenerationProgressPanel />
            </Box>
          )}
        </Box>
      )}

      {startGen && isMobile && (
        <Box sx={{ mt: 2.5 }}>
          <GenerationProgressPanel />
        </Box>
      )}
    </Box>
  );
}
