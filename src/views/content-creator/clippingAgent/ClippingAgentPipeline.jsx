import { useState, useEffect, useMemo, useRef } from 'react';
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
  Select,
  MenuItem,
  FormControl
} from '@mui/material';
import { alpha, useColorScheme } from '@mui/material/styles';
import {
  IconLink,
  IconX,
  IconPlayerPlay,
  IconScissors,
  IconSparkles,
  IconCloud,
  IconCheck,
  IconArrowRight,
  IconDeviceMobile,
  IconDeviceTv,
  IconSquare,
  IconDownload,
  IconClock,
  IconRefresh,
  IconMovie,
  IconEye,
  IconDotsVertical,
  IconChevronDown
} from '@tabler/icons-react';
import { ACCENT, glowShadow, glassCard, gradientText, AuroraLayer, glassInput } from '../../chat/aiUi';
import clipAgentImg from 'assets/images/content_creator_img/clipAgentImg.png';

const getYoutubeId = (url) => {
  const m = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  return m && m[2].length === 11 ? m[2] : null;
};

const PIPELINE_STEPS = [
  { label: 'Fetching Video', sub: 'Getting your video...', icon: IconLink },
  { label: 'Analyzing Content', sub: 'Understanding the content...', icon: IconMovie },
  { label: 'Finding Highlights', sub: 'Detecting the best moments...', icon: IconScissors },
  { label: 'Generating Clips', sub: 'Creating your clips...', icon: IconCloud },
  { label: 'Done!', sub: 'Almost there...', icon: IconCheck }
];

const JOB_STATUS_MAP = {
  pending: 0,
  downloading: 0,
  transcribing: 1,
  processing: 2,
  generating: 3,
  completed: 4,
  failed: 4
};

const PURPLE = '#5B21B6';
const PURPLE_LIGHT = '#7C3AED';

export default function ClippingAgentPipeline({
  url,
  setUrl,
  clipCount,
  setClipCount,
  aspectRatio,
  setAspectRatio,
  isGenerating,
  startGen,
  setStartGen,
  currentJobId,
  jobStatus,
  jobProgress,
  jobMessage,
  generatedClips,
  setGeneratedClips,
  setIsGenerating,
  setCurrentJobId,
  setJobStatus,
  setJobProgress,
  setJobMessage,
  clippingAPI,
  clippingSignalR,
  notify,
  navigate
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [pipelineStep, setPipelineStep] = useState(-1);
  const [showPipeline, setShowPipeline] = useState(false);
  const [showAiBanner, setShowAiBanner] = useState(false);
  const [showClips, setShowClips] = useState(false);

  const showPipelineRef = useRef(false);
  const showAiBannerRef = useRef(false);
  const showClipsRef = useRef(false);

  const videoId = useMemo(() => getYoutubeId(url), [url]);
  const canStart = Boolean(videoId);

  useEffect(() => {
    if (!isGenerating || !jobStatus) return;
    const step = JOB_STATUS_MAP[jobStatus] ?? 0;
    setPipelineStep(step);
    if (step >= 0 && !showPipelineRef.current) {
      showPipelineRef.current = true;
      setShowPipeline(true);
    }
    if (step >= 2 && !showAiBannerRef.current) {
      showAiBannerRef.current = true;
      setShowAiBanner(true);
    }
  }, [jobStatus, isGenerating]);

  useEffect(() => {
    if (generatedClips && generatedClips.length > 0 && !showClipsRef.current) {
      showClipsRef.current = true;
      setShowClips(true);
    }
  }, [generatedClips]);

  const handleStartClipping = async () => {
    try {
      setStartGen(true);
      setIsGenerating(true);
      setJobStatus('pending');
      setJobProgress(0);
      setJobMessage('Starting...');
      setGeneratedClips([]);
      setShowPipeline(false);
      setShowAiBanner(false);
      setShowClips(false);
      setPipelineStep(-1);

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
      await clippingAPI.cleanupPublishedClips(currentJobId);
      notify.success('Clips removed from S3. You saved storage space!', 'Storage Cleaned');
      setGeneratedClips([]);
      setShowClips(false);
    } catch (err) {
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
    setCurrentJobId(null);
    setJobStatus('pending');
    setJobProgress(0);
    setJobMessage('');
    setGeneratedClips([]);
    setShowPipeline(false);
    setShowAiBanner(false);
    setShowClips(false);
    setPipelineStep(-1);
    showPipelineRef.current = false;
    showAiBannerRef.current = false;
    showClipsRef.current = false;
  };

  const FormatIcon = aspectRatio === '9:16' ? IconDeviceMobile : aspectRatio === '1:1' ? IconSquare : IconDeviceTv;

  const allDone = jobStatus === 'completed' && generatedClips && generatedClips.length > 0;

  const WaveformBars = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '3px', height: 40, ml: 'auto' }}>
      {Array.from({ length: 30 }).map((_, i) => {
        const h = 6 + Math.abs(Math.sin(i * 0.5)) * 28;
        return (
          <Box
            key={i}
            sx={{
              width: 3,
              borderRadius: '3px',
              bgcolor: alpha(PURPLE_LIGHT, 0.25 + Math.sin(i * 0.4) * 0.15),
              height: `${h}%`,
              animation: `waveBar 1.2s ease-in-out ${i * 0.04}s infinite alternate`,
              '@keyframes waveBar': {
                '0%': { scaleY: 0.3 },
                '100%': { scaleY: 1 }
              }
            }}
          />
        );
      })}
    </Box>
  );

  return (
    <Box sx={{ width: '100%', maxWidth: '100%' }}>
      {/* Title Header */}
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="center" spacing={2} sx={{ mb: 1 }}>
          <img
            src={clipAgentImg}
            alt="Clipping Agent"
            style={{
              maxWidth: 120,
              height: 'auto'
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '2rem', sm: '2.8rem' },
              letterSpacing: '-0.03em',
              color: isDark ? '#fff' : '#1a1a2e',
              ...gradientText
            }}
          >
            Clipping Agent
          </Typography>
        </Stack>
        <Typography
          sx={{
            fontSize: { xs: '0.9rem', sm: '1.05rem' },
            color: 'text.secondary',
            lineHeight: 1.6,
            maxWidth: 520,
            mx: 'auto'
          }}
        >
          Paste a video URL and let our AI find the best clips for you.
          <br />
          Turn long videos into short, engaging clips in minutes. 🚀
        </Typography>
      </Box>

      {/* URL Input Row with Dropdowns */}
      <Box
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '20px',
          border: '1px solid',
          borderColor: isDark ? alpha('#fff', 0.05) : alpha('#000', 0.04),
          bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#fff', 0.5),
          backdropFilter: 'blur(12px)',
          boxShadow: isDark ? `0 1px 3px ${alpha('#000', 0.1)}` : `0 1px 3px ${alpha('#000', 0.03)}`,
          opacity: isGenerating ? 0.5 : 1,
          transition: 'opacity 0.5s ease',
          pointerEvents: isGenerating ? 'none' : 'auto'
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'flex-end' }}
            flexWrap="wrap"
            useFlexGap
            sx={{ flexDirection: { xs: 'column', sm: 'row' } }}
          >
            <Box sx={{ width: '100%', flex: { sm: 1 }, minWidth: { sm: 260 }, flexGrow: { sm: 1 } }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  mb: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6
                }}
              >
                <IconLink size={14} color={videoId ? '#10b981' : isDark ? '#64748b' : '#94a3b8'} />
                Video URL
              </Typography>
              <TextField
                fullWidth
                disabled={isGenerating}
                placeholder="https://www.youtube.com/watch?v=example..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                InputProps={{
                  endAdornment: url && !isGenerating && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setUrl('')} sx={{ p: 0.5, color: 'text.secondary' }}>
                        <IconX size={16} />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                sx={{
                  ...glassInput(isDark),
                  '& .MuiOutlinedInput-root': { borderRadius: 3, py: 0.25 },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(PURPLE, 0.2) }
                }}
              />
            </Box>
            <Box sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { sm: 140 }, flex: { xs: '1 1 calc(50% - 8px)', sm: '0 1 140px' } }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  mb: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6
                }}
              >
                <IconSparkles size={14} color={PURPLE_LIGHT} />
                Number of Clips
              </Typography>
              <FormControl fullWidth>
                <Select
                  disabled={isGenerating}
                  value={clipCount}
                  onChange={(e) => setClipCount(e.target.value)}
                  IconComponent={IconChevronDown}
                  sx={{
                    borderRadius: 3,
                    bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.95)',
                    border: '1px solid',
                    borderColor: alpha(PURPLE, 0.2),
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: isDark ? '#fff' : '#1a1a2e',
                    height: 48,
                    py: 0.5,
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                    '& .MuiSelect-icon': { color: PURPLE_LIGHT, fontSize: 20 }
                  }}
                >
                  {[1, 2, 3, 5, 10].map((n) => (
                    <MenuItem key={n} value={n} sx={{ fontSize: '0.95rem', fontWeight: 700, py: 1.5 }}>
                      {n}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { sm: 170 }, flex: { xs: '1 1 calc(50% - 8px)', sm: '0 1 170px' } }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  mb: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6
                }}
              >
                <IconDeviceMobile size={14} color={PURPLE_LIGHT} />
                Clip Format
              </Typography>
              <FormControl fullWidth>
                <Select
                  disabled={isGenerating}
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  IconComponent={IconChevronDown}
                  sx={{
                    borderRadius: 3,
                    bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.95)',
                    border: '1px solid',
                    borderColor: alpha(PURPLE, 0.2),
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: isDark ? '#fff' : '#1a1a2e',
                    height: 48,
                    py: 0.5,
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                    '& .MuiSelect-icon': { color: PURPLE_LIGHT, fontSize: 20 }
                  }}
                >
                  <MenuItem value="9:16" sx={{ fontSize: '0.95rem', fontWeight: 700, py: 1.5 }}>
                    Vertical (9:16)
                  </MenuItem>
                  <MenuItem value="1:1" sx={{ fontSize: '0.95rem', fontWeight: 700, py: 1.5 }}>
                    Square (1:1)
                  </MenuItem>
                  <MenuItem value="16:9" sx={{ fontSize: '0.95rem', fontWeight: 700, py: 1.5 }}>
                    Landscape (16:9)
                  </MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { sm: 180 } }}>
              <Button
                disabled={!canStart || isGenerating}
                onClick={handleStartClipping}
                endIcon={isGenerating ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <IconArrowRight size={20} />}
                variant="contained"
                fullWidth
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 3,
                  px: 3.5,
                  py: 1.5,
                  fontSize: '1rem',
                  height: 48,
                  bgcolor: ACCENT,
                  color: '#fff',
                  boxShadow: glowShadow('59,130,246', 0.4, 14),
                  transition: 'all 0.25s',
                  '&:hover': {
                    filter: 'brightness(1.1)',
                    boxShadow: glowShadow('59,130,246', 0.5, 20),
                    transform: 'translateY(-1px)'
                  },
                  '&:disabled': { bgcolor: alpha(ACCENT, 0.3), boxShadow: 'none', color: alpha('#fff', 0.5) }
                }}
              >
                {isGenerating ? 'Processing...' : 'Start Clipping'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Box>

      {/* Video Preview / Processing Pipeline swap area */}
      <Box sx={{ position: 'relative', mb: 3 }}>
        <Fade in={!startGen && !!videoId} timeout={400} unmountOnExit>
          <Box>
            <Box
              sx={{
                ...glassCard(isDark),
                overflow: 'hidden',
                borderRadius: '20px',
                boxShadow: glowShadow('59,130,246', 0.12, 16)
              }}
            >
              <AuroraLayer isDark={isDark} />
              <Box sx={{ position: 'relative', paddingTop: '56.25%', bgcolor: '#000', borderRadius: '20px', overflow: 'hidden' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title="Preview"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                  allowFullScreen
                />
              </Box>
            </Box>
          </Box>
        </Fade>

        <Fade in={showPipeline} timeout={500}>
          <Box
            sx={{
              ...glassCard(isDark),
              p: { xs: 2.5, sm: 3.5 },
              overflow: 'hidden',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: isDark ? alpha(ACCENT, 0.15) : alpha(ACCENT, 0.1)
            }}
          >
            <AuroraLayer isDark={isDark} />
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3.5 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box sx={{ position: 'relative', width: 48, height: 48 }}>
                    <svg width="48" height="48" viewBox="0 0 48 48">
                      <circle cx="24" cy="24" r="20" fill="none" stroke={alpha(ACCENT, 0.12)} strokeWidth="3" />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        fill="none"
                        stroke={ACCENT}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${(jobProgress / 100) * 126} 126`}
                        style={{ transition: 'stroke-dasharray 0.5s ease', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                      />
                    </svg>
                    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {allDone ? <IconCheck size={20} color="#10b981" /> : <CircularProgress size={20} sx={{ color: ACCENT }} />}
                    </Box>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', color: isDark ? '#fff' : '#1a1a2e' }}>
                      {allDone ? 'Processing Complete!' : 'Processing Your Video...'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                      {allDone ? 'Your clips are ready to download and share.' : 'This may take a few minutes. Please keep this page open.'}
                    </Typography>
                  </Box>
                </Stack>
                <Chip
                  icon={<IconClock size={14} />}
                  label="~ 2-4 min"
                  size="small"
                  sx={{
                    borderRadius: '14px',
                    height: 30,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    bgcolor: isDark ? alpha(ACCENT, 0.1) : alpha(ACCENT, 0.06),
                    color: ACCENT,
                    border: '1px solid',
                    borderColor: alpha(ACCENT, 0.15),
                    '& .MuiChip-icon': { color: ACCENT }
                  }}
                />
              </Stack>

              {/* Stepper */}
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', px: { xs: 0, sm: 1 }, mb: 3 }}>
                {PIPELINE_STEPS.map((step, i) => {
                  const isCompleted = pipelineStep > i;
                  const isCurrent = pipelineStep === i;
                  const isPending = pipelineStep < i;
                  const Icon = step.icon;

                  return (
                    <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' }}>
                      {i < PIPELINE_STEPS.length - 1 && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 22,
                            left: '55%',
                            width: '90%',
                            height: 3,
                            borderRadius: '3px',
                            bgcolor: isCompleted ? ACCENT : alpha(ACCENT, 0.12),
                            zIndex: 0,
                            transition: 'background 0.4s'
                          }}
                        />
                      )}

                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: isCompleted
                            ? ACCENT
                            : isCurrent
                              ? alpha(ACCENT, 0.1)
                              : isDark
                                ? 'rgba(255,255,255,0.06)'
                                : 'rgba(59,130,246,0.05)',
                          border: isCurrent
                            ? `3px solid ${ACCENT}`
                            : isCompleted
                              ? 'none'
                              : `2px solid ${isDark ? 'rgba(255,255,255,0.12)' : alpha(ACCENT, 0.15)}`,
                          boxShadow: isCurrent
                            ? glowShadow('59,130,246', 0.4, 16)
                            : isCompleted
                              ? glowShadow('59,130,246', 0.3, 10)
                              : 'none',
                          zIndex: 1,
                          transition: 'all 0.4s',
                          ...(isCurrent && {
                            '@keyframes pulseRing': {
                              '0%': { boxShadow: `0 0 0 0 ${alpha(ACCENT, 0.4)}` },
                              '70%': { boxShadow: `0 0 0 14px ${alpha(ACCENT, 0)}` },
                              '100%': { boxShadow: `0 0 0 0 ${alpha(ACCENT, 0)}` }
                            },
                            animation: 'pulseRing 2s ease-in-out infinite'
                          })
                        }}
                      >
                        {isCompleted ? (
                          <IconCheck size={18} color="#fff" />
                        ) : isPending ? (
                          <Icon size={18} color={isDark ? '#475569' : '#94a3b8'} />
                        ) : (
                          <CircularProgress size={20} sx={{ color: ACCENT }} />
                        )}
                      </Box>

                      <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: { xs: '0.62rem', sm: '0.72rem' },
                            color: isCompleted || isCurrent ? (isDark ? '#fff' : '#1a1a2e') : 'text.secondary',
                            lineHeight: 1.3
                          }}
                        >
                          {step.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: { xs: '0.52rem', sm: '0.62rem' },
                            color: isCompleted || isCurrent ? 'text.secondary' : alpha(isDark ? '#fff' : '#000', 0.35),
                            mt: 0.25,
                            lineHeight: 1.2
                          }}
                        >
                          {step.sub}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <LinearProgress
                variant="determinate"
                value={jobProgress || 0}
                sx={{
                  height: 6,
                  borderRadius: '12px',
                  bgcolor: alpha(ACCENT, 0.08),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: '12px',
                    background: allDone
                      ? 'linear-gradient(90deg, #10b981, #34d399)'
                      : `linear-gradient(90deg, ${ACCENT}, ${alpha(ACCENT, 0.7)})`,
                    transition: 'all 0.5s'
                  }
                }}
              />
              {jobMessage && !allDone && (
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 1, textAlign: 'center' }}>{jobMessage}</Typography>
              )}
            </Box>
          </Box>
        </Fade>
      </Box>

      {/* AI Working Banner */}
      {showAiBanner && !allDone && (
        <Fade in timeout={500}>
          <Box
            sx={{
              ...glassCard(isDark),
              p: { xs: 2, sm: 2.5 },
              mb: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              overflow: 'hidden',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: isDark ? alpha(ACCENT, 0.12) : alpha(ACCENT, 0.08),
              bgcolor: isDark ? alpha(ACCENT, 0.06) : alpha(ACCENT, 0.04)
            }}
          >
            <AuroraLayer isDark={isDark} />

            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '16px',
                background: GRADIENT_MAIN,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 1,
                flexShrink: 0,
                boxShadow: glowShadow('59,130,246', 0.3, 12)
              }}
            >
              <Typography sx={{ fontWeight: 900, fontSize: '1rem', color: '#fff' }}>AI</Typography>
            </Box>

            <Box sx={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: ACCENT }}>Our AI is working its magic...</Typography>
              <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', mt: 0.25 }}>
                Analyzing your video and selecting the most engaging moments.
              </Typography>
            </Box>

            <Box sx={{ position: 'relative', zIndex: 1, flexShrink: 0 }}>
              <WaveformBars />
            </Box>
          </Box>
        </Fade>
      )}

      {/* Your Clips Section */}
      {showClips && generatedClips && generatedClips.length > 0 && (
        <Fade in timeout={500}>
          <Box
            sx={{
              ...glassCard(isDark),
              p: { xs: 2, sm: 3 },
              overflow: 'hidden',
              borderRadius: '20px'
            }}
          >
            <AuroraLayer isDark={isDark} />

            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '12px',
                      bgcolor: alpha(ACCENT, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <IconPlayerPlay size={18} color={ACCENT} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: isDark ? '#fff' : '#1a1a2e' }}>
                      Your Clips
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>Here are the highlights we found:</Typography>
                  </Box>
                </Stack>
                <Button
                  size="small"
                  startIcon={<IconDownload size={16} />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    borderRadius: '12px',
                    color: ACCENT,
                    border: '1px solid',
                    borderColor: alpha(ACCENT, 0.2),
                    bgcolor: alpha(ACCENT, 0.04),
                    px: 2,
                    py: 0.75,
                    '&:hover': { bgcolor: alpha(ACCENT, 0.08), borderColor: alpha(ACCENT, 0.35) }
                  }}
                  onClick={() => {
                    generatedClips.forEach((clip) => {
                      if (clip.videoUrl) window.open(clip.videoUrl, '_blank');
                    });
                  }}
                >
                  Download All
                </Button>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, 1fr)',
                    sm: 'repeat(3, 1fr)',
                    md: clipCount <= 3 ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)'
                  },
                  gap: { xs: 1.5, sm: 2 }
                }}
              >
                {generatedClips.map((clip, i) => {
                  return (
                    <Box
                      key={clip.id}
                      sx={{
                        borderRadius: '18px',
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: isDark ? alpha('#fff', 0.08) : alpha(ACCENT, 0.08),
                        bgcolor: isDark ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.85)',
                        backdropFilter: 'blur(16px)',
                        transition: 'all 0.3s',
                        '&:hover': {
                          borderColor: alpha(ACCENT, 0.25),
                          boxShadow: `0 12px 36px ${alpha(ACCENT, 0.1)}`,
                          transform: 'translateY(-4px)'
                        }
                      }}
                    >
                      <Box
                        sx={{
                          aspectRatio: '16/9',
                          bgcolor: '#0a0a0a',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        {clip.thumbnailUrl ? (
                          <img
                            src={clip.thumbnailUrl}
                            alt={clip.title}
                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Box
                            sx={{
                              position: 'absolute',
                              inset: 0,
                              background: `linear-gradient(135deg, hsl(${clip.viralScore * 3.6}, 55%, 16%), hsl(${clip.viralScore * 3.6 + 40}, 45%, 8%))`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <FormatIcon size={36} style={{ color: 'rgba(255,255,255,0.08)' }} />
                          </Box>
                        )}
                        <Box
                          sx={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'rgba(0,0,0,0.15)',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.25)' }
                          }}
                          onClick={() => clip.videoUrl && window.open(clip.videoUrl, '_blank')}
                        >
                          <Box
                            sx={{
                              width: 48,
                              height: 48,
                              borderRadius: '50%',
                              bgcolor: 'rgba(255,255,255,0.15)',
                              backdropFilter: 'blur(12px)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid rgba(255,255,255,0.2)',
                              transition: 'transform 0.2s',
                              '&:hover': { transform: 'scale(1.1)', bgcolor: 'rgba(255,255,255,0.25)' }
                            }}
                          >
                            <IconPlayerPlay size={22} style={{ color: '#fff', marginLeft: 3 }} />
                          </Box>
                        </Box>
                        {clip.duration && (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 10,
                              right: 10,
                              px: 1,
                              py: 0.3,
                              borderRadius: '8px',
                              bgcolor: 'rgba(0,0,0,0.65)',
                              backdropFilter: 'blur(8px)'
                            }}
                          >
                            <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#fff' }}>{clip.duration}s</Typography>
                          </Box>
                        )}
                      </Box>

                      <Box sx={{ p: 1.5 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.78rem', lineHeight: 1.3, mb: 0.5, letterSpacing: '-0.01em' }}>
                          {clip.title || `Clip #${i + 1}`}
                        </Typography>
                        <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', mb: 1 }}>
                          {clip.duration ? `${clip.duration}s` : '0:45'} &middot;{' '}
                          {aspectRatio === '9:16' ? 'Vertical' : aspectRatio === '1:1' ? 'Square' : 'Landscape'} ({aspectRatio})
                        </Typography>

                        <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
                          <Button
                            size="small"
                            startIcon={<IconDownload size={14} />}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.7rem',
                              borderRadius: '10px',
                              color: '#fff',
                              bgcolor: ACCENT,
                              px: 1.5,
                              py: 0.5,
                              minHeight: 28,
                              '&:hover': { filter: 'brightness(1.1)' }
                            }}
                            onClick={() => clip.videoUrl && window.open(clip.videoUrl, '_blank')}
                          >
                            Download
                          </Button>
                          <Button
                            size="small"
                            startIcon={<IconEye size={14} />}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.7rem',
                              borderRadius: '10px',
                              color: ACCENT,
                              border: '1px solid',
                              borderColor: alpha(ACCENT, 0.2),
                              bgcolor: alpha(ACCENT, 0.04),
                              px: 1.5,
                              py: 0.5,
                              minHeight: 28,
                              '&:hover': { bgcolor: alpha(ACCENT, 0.08) }
                            }}
                            onClick={() => clip.videoUrl && window.open(clip.videoUrl, '_blank')}
                          >
                            Preview
                          </Button>
                          <IconButton size="small" sx={{ color: 'text.secondary', p: 0.5 }}>
                            <IconDotsVertical size={16} />
                          </IconButton>
                        </Stack>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              {/* Action Buttons */}
              <Stack
                direction="row"
                spacing={1.5}
                justifyContent="center"
                flexWrap="wrap"
                sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: isDark ? 'rgba(255,255,255,0.06)' : alpha(ACCENT, 0.1) }}
              >
                <Button
                  size="small"
                  startIcon={<IconRefresh size={16} />}
                  onClick={reset}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    color: ACCENT,
                    border: '1px solid',
                    borderColor: alpha(ACCENT, 0.25),
                    bgcolor: alpha(ACCENT, 0.04),
                    '&:hover': { bgcolor: alpha(ACCENT, 0.08), borderColor: alpha(ACCENT, 0.4) }
                  }}
                >
                  New Clips
                </Button>
                <Button
                  size="small"
                  startIcon={<IconDownload size={16} />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    color: 'text.secondary',
                    borderRadius: '12px',
                    '&:hover': { bgcolor: alpha(ACCENT, 0.06) }
                  }}
                  onClick={() => {
                    generatedClips.forEach((clip) => {
                      if (clip.videoUrl) window.open(clip.videoUrl, '_blank');
                    });
                  }}
                >
                  Download All
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<IconArrowRight size={16} />}
                  onClick={handlePublish}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    borderRadius: '12px',
                    px: 3,
                    bgcolor: ACCENT,
                    boxShadow: glowShadow('59,130,246', 0.4, 16),
                    '&:hover': { filter: 'brightness(1.1)', boxShadow: glowShadow('59,130,246', 0.5, 20) }
                  }}
                >
                  Publish Clips
                </Button>
                <Button
                  size="small"
                  onClick={handleCleanup}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    color: '#ef4444',
                    borderRadius: '12px',
                    '&:hover': { bgcolor: alpha('#ef4444', 0.06) }
                  }}
                >
                  Free Storage
                </Button>
              </Stack>
            </Box>
          </Box>
        </Fade>
      )}
    </Box>
  );
}
