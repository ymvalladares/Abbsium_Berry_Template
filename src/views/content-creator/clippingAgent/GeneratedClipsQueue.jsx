import { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  Box,
  Typography,
  Stack,
  LinearProgress,
  Button,
  Fade,
  Zoom,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
  Collapse,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha, useColorScheme } from '@mui/material/styles';
import {
  IconCheck,
  IconDownload,
  IconScissors,
  IconFlame,
  IconPlayerPlay,
  IconDeviceMobile,
  IconDeviceTv,
  IconSquare,
  IconUpload,
  IconHash,
  IconClock,
  IconShare,
  IconTrash,
  IconX,
  IconChevronDown,
  IconChevronUp,
  IconSparkles,
  IconBulb,
  IconTarget,
  IconRefresh
} from '@tabler/icons-react';

import { ACCENT, GRADIENT_MAIN, glowShadow } from '../../chat/aiUi';

const HASHTAG_SETS = [
  ['#viral', '#fyp', '#trending', '#foryou'],
  ['#shorts', '#reels', '#content', '#creator'],
  ['#viralvideo', '#explore', '#new', '#mustwatch'],
  ['#trending', '#foryoupage', '#viral2026', '#clips']
];

const BEST_TIMES = ['9:00 AM', '12:30 PM', '6:00 PM', '8:30 PM', '10:00 PM'];

const HOOK_VARIANTS = [
  ['Wait for it...', "You won't believe this", 'This changed everything'],
  ['Stop scrolling!', "Here's the secret", 'Nobody talks about this'],
  ['POV: You discover...', 'The truth about...', 'I wish I knew this'],
  ['This is insane', 'Watch till the end', 'Game changer alert']
];

const STATUS_LABELS = {
  pending: 'Waiting to start...',
  downloading: 'Downloading video...',
  transcribing: 'Transcribing audio...',
  processing: 'Finding best moments...',
  completed: 'All clips ready',
  failed: 'Generation failed'
};

const ClipCard = memo(function ClipCard({ clip, i, aspectRatio, isDark, FormatIcon, hasRealClips, jobProgress, jobMessage }) {
  const ready = hasRealClips && clip.status === 'ready';
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const videoRef = useRef(null);

  const togglePlay = useCallback(() => {
    if (!clip.videoUrl) return;
    if (!videoLoaded) {
      setVideoLoaded(true);
    }
    setIsPlaying((prev) => !prev);
    setVideoError(false);
  }, [clip.videoUrl, videoLoaded]);

  useEffect(() => {
    return () => {
      setIsPlaying(false);
      setVideoLoaded(false);
      setVideoError(false);
    };
  }, []);

  useEffect(() => {
    if (videoLoaded && videoRef.current && isPlaying) {
      videoRef.current.play().catch(() => {
        setVideoError(true);
        setIsPlaying(false);
      });
    }
  }, [videoLoaded, isPlaying]);

  const scoreColor = clip.viralScore >= 85 ? '#10b981' : clip.viralScore >= 70 ? '#f59e0b' : '#ef4444';

  return (
    <Zoom key={clip.id} in timeout={300 + i * 80}>
      <Box
        sx={{
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid',
          borderColor: ready ? alpha('#fff', 0.08) : alpha('#2563eb', 0.08),
          bgcolor: isDark ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          willChange: 'transform',
          transform: 'translateZ(0)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': ready
            ? {
                borderColor: alpha('#2563eb', 0.25),
                boxShadow: `0 16px 48px ${alpha('#2563eb', 0.12)}, 0 0 0 1px ${alpha('#2563eb', 0.1)}`,
                transform: 'translate3d(0, -6px, 0) scale(1.01)'
              }
            : {}
        }}
      >
        <Box
          sx={{
            aspectRatio,
            bgcolor: '#0a0a0a',
            position: 'relative',
            overflow: 'hidden',
            borderRadius: ready ? '20px 20px 0 0' : '20px'
          }}
        >
          {isPlaying && videoLoaded && clip.videoUrl ? (
            <>
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                onEnded={() => {
                  setIsPlaying(false);
                  setVideoLoaded(false);
                }}
                onError={() => {
                  setVideoError(true);
                  setIsPlaying(false);
                  setVideoLoaded(false);
                }}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', willChange: 'transform' }}
              >
                <source src={clip.videoUrl} type="video/mp4" />
              </video>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPlaying(false);
                }}
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' }
                }}
              >
                <IconX size={16} />
              </IconButton>
            </>
          ) : videoError ? (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 2,
                p: 3,
                bgcolor: '#0a0a0a'
              }}
            >
              <Typography sx={{ fontSize: '0.7rem', color: '#ef4444', textAlign: 'center' }}>Video format not compatible</Typography>
              <Button
                size="small"
                variant="outlined"
                sx={{ color: '#fff', fontSize: '0.7rem', borderColor: alpha('#fff', 0.3), borderRadius: '12px' }}
                onClick={() => window.open(clip.videoUrl, '_blank')}
              >
                Open in new tab
              </Button>
            </Box>
          ) : ready ? (
            <>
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
                    background: `linear-gradient(135deg, hsl(${clip.viralScore * 3.6}, 60%, 18%), hsl(${clip.viralScore * 3.6 + 40}, 50%, 8%))`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FormatIcon size={40} style={{ color: 'rgba(255,255,255,0.08)' }} />
                </Box>
              )}

              <Box
                onClick={togglePlay}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.1)' }
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: 'rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(16px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid rgba(255,255,255,0.15)',
                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    willChange: 'transform',
                    transform: 'translateZ(0)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                    '&:hover': { transform: 'translateZ(0) scale(1.08)', bgcolor: 'rgba(255,255,255,0.2)' }
                  }}
                >
                  <IconPlayerPlay size={28} style={{ color: '#fff', marginLeft: 4 }} />
                </Box>
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: '14px',
                  bgcolor: scoreColor,
                  zIndex: 1,
                  boxShadow: `0 2px 8px ${alpha(scoreColor, 0.4)}`
                }}
              >
                <IconFlame size={12} style={{ color: '#fff' }} />
                <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff' }}>{clip.viralScore}</Typography>
              </Box>

              {clip.hookTime && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 14,
                    right: 14,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: '14px',
                    bgcolor: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(8px)',
                    zIndex: 1
                  }}
                >
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#fff' }}>{clip.hookTime}</Typography>
                </Box>
              )}
            </>
          ) : (
            <Stack spacing={1.5} alignItems="center" sx={{ py: 8 }}>
              <Box sx={{ position: 'relative', width: 52, height: 52 }}>
                <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="26" cy="26" r="22" fill="none" stroke={alpha('#2563eb', 0.1)} strokeWidth="3" />
                  <circle
                    cx="26"
                    cy="26"
                    r="22"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${jobProgress} ${100 - jobProgress}`}
                    strokeDashoffset="0"
                    pathLength="100"
                    style={{ transition: 'stroke-dasharray 0.3s ease' }}
                  />
                </svg>
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563eb' }}>{Math.round(jobProgress)}%</Typography>
                </Box>
              </Box>
              {!hasRealClips && (
                <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textAlign: 'center', px: 1 }}>
                  {jobMessage || 'Processing...'}
                </Typography>
              )}
            </Stack>
          )}
        </Box>

        <Box sx={{ p: 2 }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 1.5 }}>
            <Box sx={{ flex: 1, mr: 2 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3, mb: 0.5, letterSpacing: '-0.01em' }}>
                {clip.title || `Clip #${i + 1}`}
              </Typography>
              {clip.duration && <Typography sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>{clip.duration}s</Typography>}
            </Box>
            {ready && clip.videoUrl && !isPlaying && (
              <Tooltip title="Download">
                <IconButton
                  size="small"
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '14px',
                    bgcolor: alpha('#2563eb', 0.08),
                    color: '#2563eb',
                    '&:hover': { bgcolor: alpha('#2563eb', 0.15) }
                  }}
                  onClick={() => window.open(clip.videoUrl, '_blank')}
                >
                  <IconDownload size={16} />
                </IconButton>
              </Tooltip>
            )}
          </Stack>

          {ready && (
            <>
              <Box sx={{ height: 1, background: `linear-gradient(90deg, transparent, ${alpha('#2563eb', 0.15)}, transparent)`, mb: 1.5 }} />

              <Box onClick={() => setShowDetails(!showDetails)} sx={{ cursor: 'pointer', py: 0.5 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#2563eb', letterSpacing: '0.02em' }}>
                    AI Insights
                  </Typography>
                  {showDetails ? <IconChevronUp size={16} color="#2563eb" /> : <IconChevronDown size={16} color="#2563eb" />}
                </Stack>
              </Box>

              <Collapse in={showDetails}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mt: 1.5 }}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: isDark ? alpha('#fff', 0.07) : alpha(scoreColor, 0.15),
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                      backdropFilter: 'blur(10px)',
                      willChange: 'transform',
                      transform: 'translateZ(0)',
                      transition: 'transform 0.2s, border-color 0.2s',
                      '&:hover': { borderColor: alpha(scoreColor, 0.4), transform: 'translate3d(0, -1px, 0)' }
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '12px',
                        bgcolor: alpha(scoreColor, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 1
                      }}
                    >
                      <IconTarget size={16} color={scoreColor} />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.62rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}
                    >
                      Viral Potential
                    </Typography>
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: 'text.primary', mt: 0.25, lineHeight: 1.3 }}>
                      {clip.viralScore >= 85
                        ? 'High engagement expected'
                        : clip.viralScore >= 70
                          ? 'Good potential for reach'
                          : 'Consider stronger hook'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: scoreColor, mt: 0.75 }}>
                      Score {clip.viralScore}/100
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: isDark ? alpha('#fff', 0.07) : alpha('#3b82f6', 0.15),
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                      backdropFilter: 'blur(10px)',
                      willChange: 'transform',
                      transform: 'translateZ(0)',
                      transition: 'transform 0.2s, border-color 0.2s',
                      '&:hover': { borderColor: alpha('#3b82f6', 0.4), transform: 'translate3d(0, -1px, 0)' }
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '12px',
                        bgcolor: alpha('#3b82f6', 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 1
                      }}
                    >
                      <IconBulb size={16} color="#3b82f6" />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.62rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}
                    >
                      Best Hook
                    </Typography>
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: 'text.primary', mt: 0.25, lineHeight: 1.3 }}>
                      {clip.hooks?.[0] || 'Start with a question'}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: isDark ? alpha('#fff', 0.07) : alpha('#10b981', 0.15),
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                      backdropFilter: 'blur(10px)',
                      willChange: 'transform',
                      transform: 'translateZ(0)',
                      transition: 'transform 0.2s, border-color 0.2s',
                      '&:hover': { borderColor: alpha('#10b981', 0.4), transform: 'translate3d(0, -1px, 0)' }
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '12px',
                        bgcolor: alpha('#10b981', 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 1
                      }}
                    >
                      <IconClock size={16} color="#10b981" />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.62rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}
                    >
                      Best Time to Post
                    </Typography>
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: 'text.primary', mt: 0.25, lineHeight: 1.3 }}>
                      {clip.bestTime || '12:30 PM'}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: isDark ? alpha('#fff', 0.07) : alpha('#2563eb', 0.15),
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.75)',
                      backdropFilter: 'blur(10px)',
                      willChange: 'transform',
                      transform: 'translateZ(0)',
                      transition: 'transform 0.2s, border-color 0.2s',
                      '&:hover': { borderColor: alpha('#2563eb', 0.4), transform: 'translate3d(0, -1px, 0)' }
                    }}
                  >
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
                      <IconHash size={14} color="#2563eb" />
                      <Typography
                        sx={{
                          fontSize: '0.62rem',
                          fontWeight: 600,
                          color: 'text.secondary',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        Recommended Hashtags
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {clip.hashtags?.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          sx={{
                            borderRadius: '10px',
                            height: 26,
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            bgcolor: alpha('#2563eb', 0.08),
                            color: '#2563eb',
                            border: '1px solid',
                            borderColor: alpha('#2563eb', 0.14),
                            '&:hover': { bgcolor: alpha('#2563eb', 0.15) }
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                </Box>
              </Collapse>
            </>
          )}
        </Box>
      </Box>
    </Zoom>
  );
});

export default function GeneratedClipsQueue({
  clips,
  isGenerating,
  jobStatus,
  jobProgress,
  jobMessage,
  clipCount,
  format,
  onPublish,
  onCleanup,
  onReset
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [localClips, setLocalClips] = useState([]);
  const [isCleaning, setIsCleaning] = useState(false);

  useEffect(() => {
    let mounted = true;

    if (clips && clips.length > 0) {
      if (mounted) setLocalClips(clips);
      return;
    }

    if (!clipCount || !isGenerating) return;

    const initial = Array.from({ length: clipCount }).map((_, i) => ({
      id: i,
      progress: 0,
      status: 'generating',
      viralScore: Math.floor(Math.random() * 30) + 65,
      hookTime: '0:00',
      hashtags: HASHTAG_SETS[i % HASHTAG_SETS.length],
      hooks: HOOK_VARIANTS[i % HOOK_VARIANTS.length],
      bestTime: BEST_TIMES[i % BEST_TIMES.length],
      videoUrl: null,
      thumbnailUrl: null
    }));

    if (mounted) setLocalClips(initial);

    return () => {
      mounted = false;
    };
  }, [clips, clipCount, isGenerating]);

  if (!localClips.length) return null;

  const hasRealClips = clips && clips.length > 0;
  const allReady = hasRealClips ? localClips.every((c) => c.status === 'ready') : false;
  const avgScore = Math.round(localClips.reduce((sum, c) => sum + c.viralScore, 0) / localClips.length);

  const FormatIcon = format === '9:16' ? IconDeviceMobile : format === '1:1' ? IconSquare : IconDeviceTv;
  const aspectRatio = format === '9:16' ? '9/16' : format === '1:1' ? '1/1' : '16/9';

  return (
    <Fade in>
      <Stack spacing={2.5}>
        <Box
          sx={{
            borderRadius: '28px',
            border: '1px solid',
            borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.04),
            bgcolor: isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(250, 251, 252, 0.6)',
            backdropFilter: 'blur(24px)',
            overflow: 'hidden',
            boxShadow: isDark ? '0 8px 40px rgba(0,0,0,0.3)' : '0 8px 40px rgba(0,0,0,0.04)'
          }}
        >
          <Box
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderBottom: '1px solid',
              borderColor: isDark ? alpha('#fff', 0.04) : alpha('#000', 0.04),
              bgcolor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(59,130,246,0.02)'
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
              <Box
                sx={{
                  width: { xs: 44, sm: 48 },
                  height: { xs: 44, sm: 48 },
                  borderRadius: '16px',
                  bgcolor: allReady ? alpha('#10b981', 0.12) : alpha('#2563eb', 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {allReady ? (
                  <IconCheck size={22} color="#10b981" />
                ) : isGenerating ? (
                  <CircularProgress size={22} sx={{ color: '#2563eb' }} />
                ) : (
                  <IconScissors size={22} color="#2563eb" />
                )}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.1rem' }, letterSpacing: '-0.02em' }}>
                  {allReady ? 'All clips ready' : jobMessage || STATUS_LABELS[jobStatus] || 'Processing...'}
                </Typography>
                {!hasRealClips && isGenerating && jobProgress > 0 && jobProgress < 100 && (
                  <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.25 }}>
                    {Math.round(jobProgress)}% complete
                  </Typography>
                )}
              </Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                {allReady && (
                  <>
                    <Chip
                      icon={<IconScissors size={14} />}
                      label={`${localClips.length} clips`}
                      size="small"
                      sx={{
                        borderRadius: '14px',
                        fontWeight: 700,
                        height: 28,
                        fontSize: '0.75rem',
                        bgcolor: alpha('#2563eb', 0.1),
                        color: '#2563eb',
                        '& .MuiChip-icon': { color: '#2563eb' }
                      }}
                    />
                    <Chip
                      icon={<IconSparkles size={14} />}
                      label={`Avg ${avgScore}%`}
                      size="small"
                      sx={{
                        borderRadius: '14px',
                        fontWeight: 700,
                        height: 28,
                        fontSize: '0.75rem',
                        bgcolor: alpha('#f59e0b', 0.1),
                        color: '#f59e0b',
                        '& .MuiChip-icon': { color: '#f59e0b' }
                      }}
                    />
                  </>
                )}
                {allReady && onReset && (
                  <Button
                    size="small"
                    startIcon={<IconRefresh size={16} />}
                    onClick={onReset}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      color: ACCENT,
                      border: '1px solid',
                      borderColor: alpha(ACCENT, 0.25),
                      bgcolor: alpha(ACCENT, 0.06),
                      borderRadius: '12px',
                      '&:hover': { bgcolor: alpha(ACCENT, 0.12), borderColor: alpha(ACCENT, 0.4) }
                    }}
                  >
                    New
                  </Button>
                )}
              </Stack>
            </Stack>
            {!allReady && isGenerating && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={jobProgress || 0}
                  sx={{
                    height: 6,
                    borderRadius: '12px',
                    bgcolor: alpha('#2563eb', 0.06),
                    '& .MuiLinearProgress-bar': { borderRadius: '12px', background: 'linear-gradient(90deg, #2563eb, #3b82f6)' }
                  }}
                />
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: clipCount <= 3 ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)'
              },
              gap: { xs: 2, sm: 2.5 },
              p: { xs: 2, sm: 2.5 }
            }}
          >
            {localClips.map((clip, i) => (
              <ClipCard
                key={clip.id}
                clip={clip}
                i={i}
                aspectRatio={aspectRatio}
                isDark={isDark}
                FormatIcon={FormatIcon}
                hasRealClips={hasRealClips}
                jobProgress={jobProgress}
                jobMessage={jobMessage}
              />
            ))}
          </Box>

          {allReady && (
            <Box
              sx={{
                borderTop: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.04) : alpha('#000', 0.04),
                p: { xs: 2, sm: 2.5 },
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: { xs: 1, sm: 2 },
                bgcolor: isDark ? 'rgba(0,0,0,0.15)' : 'rgba(59,130,246,0.015)'
              }}
            >
              <Button
                size="small"
                startIcon={<IconDownload size={18} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.85rem' },
                  color: 'text.secondary',
                  borderRadius: '14px',
                  px: { xs: 1.5, sm: 2 },
                  '&:hover': { bgcolor: alpha('#2563eb', 0.06) }
                }}
                onClick={() => {
                  localClips.forEach((clip) => {
                    if (clip.videoUrl) window.open(clip.videoUrl, '_blank');
                  });
                }}
              >
                Download All
              </Button>
              <Button
                size="small"
                startIcon={<IconShare size={18} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.85rem' },
                  color: 'text.secondary',
                  borderRadius: '14px',
                  px: { xs: 1.5, sm: 2 },
                  '&:hover': { bgcolor: alpha('#2563eb', 0.06) }
                }}
              >
                Share
              </Button>
              <Button
                size="small"
                variant="contained"
                startIcon={<IconUpload size={18} />}
                onClick={onPublish}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: { xs: '0.8rem', sm: '0.85rem' },
                  borderRadius: '14px',
                  px: { xs: 2, sm: 3 },
                  background: GRADIENT_MAIN,
                  boxShadow: glowShadow('59,130,246', 0.4, 16),
                  '&:hover': { background: GRADIENT_MAIN, filter: 'brightness(1.1)', boxShadow: glowShadow('59,130,246', 0.5, 20) }
                }}
              >
                Publish
              </Button>
              {onCleanup && (
                <Button
                  size="small"
                  startIcon={isCleaning ? <CircularProgress size={16} sx={{ color: '#ef4444' }} /> : <IconTrash size={16} />}
                  disabled={isCleaning}
                  onClick={async () => {
                    setIsCleaning(true);
                    await onCleanup();
                    setIsCleaning(false);
                  }}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: { xs: '0.75rem', sm: '0.8rem' },
                    color: '#ef4444',
                    borderRadius: '14px',
                    px: { xs: 1.5, sm: 2 },
                    '&:hover': { bgcolor: alpha('#ef4444', 0.06) },
                    '&:disabled': { opacity: 0.5 }
                  }}
                >
                  {isMobile ? 'Free Space' : 'Free Disk Space'}
                </Button>
              )}
            </Box>
          )}
        </Box>
      </Stack>
    </Fade>
  );
}
