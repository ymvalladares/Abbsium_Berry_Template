import { useState, useEffect } from 'react';
import { Box, Typography, Button, IconButton, Dialog, DialogContent, CircularProgress } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  IconEye,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconPlayerPlayFilled,
  IconPlayerPause,
  IconVolume,
  IconTextCaption,
  IconArrowsMaximize,
  IconThumbUp,
  IconMessageCircle,
  IconShare,
  IconDots,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandYoutube,
  IconBrandTiktok,
  IconSparkles,
  IconRocket,
  IconSend,
  IconCheck,
  IconRefresh
} from '@tabler/icons-react';
import Confetti from './Confetti';

const PLATFORM_INFO = {
  facebook: { name: 'Facebook', icon: IconBrandFacebook, color: '#1877F2' },
  instagram: { name: 'Instagram', icon: IconBrandInstagram, color: '#E4405F' },
  youtube: { name: 'YouTube', icon: IconBrandYoutube, color: '#FF0000' },
  tiktok: { name: 'TikTok', icon: IconBrandTiktok, color: '#000000' }
};

export default function PreviewModal({
  open,
  onClose,
  onPublish,
  posting,
  publishSummary,
  networkStatuses,
  file,
  previewUrl,
  title,
  description,
  hashtags,
  platforms,
  tab
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [viewMode, setViewMode] = useState('desktop');
  const [playing, setPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const fullText = (description || '') + (hashtags ? '\n' + hashtags : '');
  const displayText = fullText || 'Check out this amazing video! 🎬\n#Abbsium #SocialMedia #CreateShareGrow';

  const [stage, setStage] = useState('preview');

  useEffect(() => {
    if (stage === 'preview') return;
    if (posting) {
      setStage('publishing');
    } else if (publishSummary) {
      setStage('success');
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [posting, publishSummary, stage]);

  const handlePublish = () => {
    setStage('publishing');
    onPublish();
  };

  const handleDone = () => {
    setStage('preview');
    setShowConfetti(false);
    onClose();
  };

  const totalPlatforms = platforms.length;
  const completedPlatforms = publishSummary?.successful || 0;
  const progressPercent = totalPlatforms > 0 ? (completedPlatforms / totalPlatforms) * 100 : 0;

  return (
    <Dialog
      open={open}
      onClose={stage === 'preview' ? onClose : undefined}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: 'hidden',
          position: 'relative',
          bgcolor: isDark ? '#1a1a2e' : '#F0F0F5'
        }
      }}
    >
      {showConfetti && stage === 'success' && <Confetti />}

      {stage === 'preview' && (
        <DialogContent sx={{ p: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 1.5,
              bgcolor: 'transparent'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconEye size={18} style={{ color: isDark ? '#e2e8f0' : '#374151' }} />
              <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: isDark ? '#e2e8f0' : '#1a1a2e' }}>Preview</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Box
                onClick={() => setViewMode('desktop')}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: viewMode === 'desktop' ? '#1E42B4' : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <IconDeviceDesktop size={16} style={{ color: viewMode === 'desktop' ? '#fff' : isDark ? '#94a3b8' : '#6b7280' }} />
              </Box>
              <Box
                onClick={() => setViewMode('mobile')}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: viewMode === 'mobile' ? '#1E42B4' : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <IconDeviceMobile size={16} style={{ color: viewMode === 'mobile' ? '#fff' : isDark ? '#94a3b8' : '#6b7280' }} />
              </Box>
            </Box>
          </Box>

          <Box sx={{ px: 3, pt: 0, pb: 3 }}>
            <Box
              sx={{
                borderRadius: 3,
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#fff',
                boxShadow: isDark ? '0 2px 12px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.08)',
                overflow: 'hidden',
                maxWidth: viewMode === 'mobile' ? 380 : '100%',
                mx: viewMode === 'mobile' ? 'auto' : 0,
                border: isDark ? '1px solid rgba(255,255,255,0.08)' : 'none'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2.5, pb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #1E42B4, #163590)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <IconPlayerPlayFilled size={22} style={{ color: '#fff' }} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: isDark ? '#e2e8f0' : '#1a1a2e' }}>Abbsium</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#6b7280' }}>Just now</Typography>
                      <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: isDark ? '#64748b' : '#6b7280' }} />
                      <IconBrandFacebook size={12} style={{ color: '#1877F2' }} />
                    </Box>
                  </Box>
                </Box>
                <IconButton size="small" sx={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                  <IconDots size={18} />
                </IconButton>
              </Box>

              <Box sx={{ px: 2.5, pb: 2 }}>
                {title && (
                  <Typography
                    sx={{
                      fontSize: '1rem',
                      color: isDark ? '#e2e8f0' : '#1a1a2e',
                      lineHeight: 1.4,
                      fontWeight: 700,
                      mb: description || hashtags ? 1 : 0
                    }}
                  >
                    {title}
                  </Typography>
                )}
                <Typography
                  sx={{
                    fontSize: '0.92rem',
                    color: isDark ? '#cbd5e1' : '#1a1a2e',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    fontWeight: 400
                  }}
                >
                  {displayText.split('\n').map((line, i) =>
                    line.startsWith('#') ? (
                      <Typography key={i} component="span" sx={{ color: '#1E42B4', fontWeight: 600 }}>
                        {line}{' '}
                      </Typography>
                    ) : (
                      <span key={i}>
                        {line}
                        {'\n'}
                      </span>
                    )
                  )}
                </Typography>
              </Box>

              <Box sx={{ position: 'relative', bgcolor: '#1a1a2e', mx: 0 }}>
                {file && previewUrl ? (
                  file.type.startsWith('image') ? (
                    <Box component="img" src={previewUrl} sx={{ width: '100%', height: 280, objectFit: 'cover' }} />
                  ) : (
                    <Box component="video" src={previewUrl} sx={{ width: '100%', height: 280, objectFit: 'cover' }} />
                  )
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      height: 280,
                      background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 50%, #1e293b 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '60%',
                        background: 'linear-gradient(180deg, transparent 0%, rgba(30,58,95,0.5) 50%, rgba(15,23,42,0.8) 100%)'
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '30%',
                        background: 'linear-gradient(180deg, transparent, rgba(100,116,139,0.3))'
                      }}
                    />
                    <Box
                      onClick={() => setPlaying(!playing)}
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 1,
                        border: '3px solid rgba(255,255,255,0.3)',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)', transform: 'scale(1.1)' }
                      }}
                    >
                      {playing ? (
                        <IconPlayerPause size={28} style={{ color: '#fff' }} />
                      ) : (
                        <IconPlayerPlayFilled size={28} style={{ color: '#fff', marginLeft: 4 }} />
                      )}
                    </Box>
                  </Box>
                )}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 2,
                    py: 1,
                    bgcolor: 'rgba(0,0,0,0.7)',
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <IconButton size="small" sx={{ color: '#fff', minWidth: 0 }}>
                      <IconPlayerPlayFilled size={16} />
                    </IconButton>
                    <Typography sx={{ color: '#fff', fontSize: '0.75rem', fontWeight: 500 }}>0:00 / 3:45</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton size="small" sx={{ color: '#fff', minWidth: 0 }}>
                      <IconVolume size={16} />
                    </IconButton>
                    <IconButton size="small" sx={{ color: '#fff', minWidth: 0 }}>
                      <IconTextCaption size={16} />
                    </IconButton>
                    <IconButton size="small" sx={{ color: '#fff', minWidth: 0 }}>
                      <IconArrowsMaximize size={16} />
                    </IconButton>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ px: 2.5, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: '#1877F2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <IconThumbUp size={10} style={{ color: '#fff' }} />
                    </Box>
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: '#EF4444',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography sx={{ fontSize: '0.6rem', color: '#fff', lineHeight: 1 }}>❤</Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: '#F59E0B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography sx={{ fontSize: '0.6rem', color: '#fff', lineHeight: 1 }}>😮</Typography>
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 500 }}>125</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 500 }}>24 comments</Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 500 }}>32 shares</Typography>
                </Box>
              </Box>

              <Box sx={{ borderTop: '1px solid', borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB', mx: 2 }} />

              <Box sx={{ display: 'flex', px: 1, py: 0.5 }}>
                {[
                  { icon: IconThumbUp, label: 'Like' },
                  { icon: IconMessageCircle, label: 'Comment' },
                  { icon: IconShare, label: 'Share' }
                ].map((action) => {
                  const ActionIcon = action.icon;
                  return (
                    <Box
                      key={action.label}
                      sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        py: 1.25,
                        borderRadius: 2,
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6' }
                      }}
                    >
                      <ActionIcon size={18} style={{ color: isDark ? '#94a3b8' : '#6b7280' }} />
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: isDark ? '#94a3b8' : '#6b7280' }}>{action.label}</Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>

          <Box sx={{ px: 3, pb: 3 }}>
            <Box
              sx={{
                borderRadius: 3,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(37,99,235,0.1))'
                  : 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(59,130,246,0.3)' : '#BFDBFE',
                p: 2.5,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'nowrap',
                gap: 1.5
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: '#FBBF24',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconSparkles size={16} style={{ color: '#fff' }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: isDark ? '#e2e8f0' : '#1a1a2e', lineHeight: 1.3 }}>
                    Publish to all your connected accounts in one click!
                  </Typography>
                  <Typography sx={{ fontSize: '0.78rem', color: isDark ? '#94a3b8' : '#6b7280', mt: 0.25, lineHeight: 1.3 }}>
                    Save time and grow your audience effortlessly.
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    bgcolor: '#1E42B4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <IconSend size={14} style={{ color: '#fff' }} />
                </Box>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: '#1E42B4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <IconRocket size={16} style={{ color: '#fff' }} />
                </Box>
              </Box>
            </Box>
          </Box>

          <Box sx={{ px: 3, pb: 3 }}>
            <Button
              fullWidth
              onClick={handlePublish}
              disabled={posting}
              sx={{
                py: 1.75,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #3b82f6, #163590)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.95rem',
                textTransform: 'none',
                boxShadow: '0 4px 16px rgba(59,130,246,0.3)',
                '&:hover': { background: 'linear-gradient(135deg, #163590, #1d4ed8)', boxShadow: '0 6px 20px rgba(59,130,246,0.4)' },
                '&:disabled': { opacity: 0.6 }
              }}
            >
              Publish
            </Button>
          </Box>
        </DialogContent>
      )}

      {stage === 'publishing' && (
        <DialogContent sx={{ p: 0 }}>
          {showConfetti && <Confetti />}
          <Box sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <Box sx={{ mb: 3, position: 'relative', width: 88, height: 88, mx: 'auto' }}>
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  border: '3px solid',
                  borderColor: 'rgba(59,130,246,0.15)',
                  animation: 'pulse 2s ease-in-out infinite'
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  inset: 8,
                  borderRadius: '50%',
                  border: '3px solid',
                  borderColor: 'rgba(59,130,246,0.25)',
                  animation: 'pulse 2s ease-in-out infinite 0.3s'
                }}
              />
              <Box
                sx={{
                  position: 'relative',
                  width: 88,
                  height: 88,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6, #163590)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 30px rgba(59,130,246,0.3)'
                }}
              >
                <CircularProgress size={40} sx={{ color: '#fff' }} />
              </Box>
            </Box>

            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.3rem', sm: '1.5rem' }, mb: 0.5, color: '#1E42B4' }}>
              Publishing...
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: { xs: '0.85rem', sm: '0.95rem' }, mb: 3, lineHeight: 1.5 }}>
              Publishing to {totalPlatforms} platform{totalPlatforms > 1 ? 's' : ''}
            </Typography>

            <Box sx={{ mb: 3, px: { xs: 1, sm: 2 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>Progress</Typography>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E42B4' }}>
                  {completedPlatforms}/{totalPlatforms}
                </Typography>
              </Box>
              <Box sx={{ height: 8, borderRadius: 4, bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                <Box
                  sx={{
                    height: '100%',
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #3b82f6, #163590)',
                    width: `${progressPercent}%`,
                    transition: 'width 0.5s ease'
                  }}
                />
              </Box>
            </Box>

            <Box sx={{ mb: 3, maxHeight: 280, overflowY: 'auto', px: { xs: 0.5, sm: 0 } }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {platforms.map((id) => {
                  const info = PLATFORM_INFO[id] || { name: id, color: '#999', icon: IconSend };
                  const statusData = networkStatuses?.[id] || {};
                  const ok = statusData.status === 'success';
                  const err = statusData.status === 'error';
                  const progress = statusData.progress || 0;
                  const Icon = info.icon;
                  return (
                    <Box
                      key={id}
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: ok
                          ? 'rgba(76,175,80,0.06)'
                          : err
                            ? 'rgba(244,67,54,0.06)'
                            : isDark
                              ? 'rgba(255,255,255,0.04)'
                              : 'rgba(59,130,246,0.04)',
                        border: '1px solid',
                        borderColor: ok ? 'rgba(76,175,80,0.2)' : err ? 'rgba(244,67,54,0.2)' : 'rgba(59,130,246,0.12)',
                        transition: 'all 0.3s ease',
                        animation: ok ? 'slideIn 0.4s ease' : 'none'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2.5,
                            bgcolor: info.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            boxShadow: `0 4px 12px ${info.color}40`
                          }}
                        >
                          <Icon size={20} style={{ color: '#fff' }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{statusData.network || info.name}</Typography>
                          {ok ? (
                            <Typography sx={{ fontSize: '0.75rem', color: '#4CAF50', fontWeight: 600 }}>Published</Typography>
                          ) : err ? (
                            <Typography sx={{ fontSize: '0.75rem', color: '#f44336' }}>
                              {statusData.error || 'Failed to publish'}
                            </Typography>
                          ) : (
                            <>
                              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 0.5 }}>
                                {statusData.message || 'Publishing...'}
                              </Typography>
                              <Box
                                sx={{
                                  height: 5,
                                  borderRadius: 3,
                                  bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                                  overflow: 'hidden'
                                }}
                              >
                                <Box
                                  sx={{
                                    height: '100%',
                                    borderRadius: 3,
                                    background: 'linear-gradient(135deg, #1E42B4, #163590)',
                                    width: `${progress}%`,
                                    transition: 'width 0.3s ease'
                                  }}
                                />
                              </Box>
                            </>
                          )}
                        </Box>
                        <Box
                          sx={{
                            px: 1,
                            py: 0.5,
                            borderRadius: 2,
                            bgcolor: ok ? 'rgba(76,175,80,0.12)' : err ? 'rgba(244,67,54,0.12)' : 'rgba(59,130,246,0.1)',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            color: ok ? '#4CAF50' : err ? '#f44336' : '#1E42B4',
                            flexShrink: 0
                          }}
                        >
                          {ok ? 'Done' : err ? 'Error' : `${progress}%`}
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            <Box sx={{ width: '100%', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={24} sx={{ color: '#1E42B4' }} />
              <Typography sx={{ ml: 1.5, fontSize: '0.85rem', color: 'text.secondary', fontWeight: 600 }}>
                Processing your post...
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      )}

      {stage === 'success' && (
        <DialogContent sx={{ p: 0 }}>
          {showConfetti && <Confetti />}
          <Box sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <Box sx={{ mb: 3, animation: 'scaleIn 0.5s ease' }}>
              <Box
                sx={{
                  width: 88,
                  height: 88,
                  mx: 'auto',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4CAF50, #66BB6A)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 30px rgba(76,175,80,0.35)',
                  animation: 'bounceIn 0.6s ease'
                }}
              >
                <IconCheck size={44} style={{ color: '#fff', strokeWidth: 2.5 }} />
              </Box>
            </Box>

            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.3rem', sm: '1.5rem' }, mb: 0.5, color: '#4CAF50' }}>
              Published!
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: { xs: '0.85rem', sm: '0.95rem' }, mb: 3, lineHeight: 1.5 }}>
              {completedPlatforms} of {totalPlatforms} platforms
            </Typography>

            <Box sx={{ mb: 3, maxHeight: 200, overflowY: 'auto', px: { xs: 0.5, sm: 0 } }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {platforms.map((id) => {
                  const info = PLATFORM_INFO[id] || { name: id, color: '#999', icon: IconSend };
                  const Icon = info.icon;
                  return (
                    <Box
                      key={id}
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: 'rgba(76,175,80,0.06)',
                        border: '1px solid',
                        borderColor: 'rgba(76,175,80,0.2)'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            bgcolor: info.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <Icon size={18} style={{ color: '#fff' }} />
                        </Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', flex: 1, textAlign: 'left' }}>{info.name}</Typography>
                        <Box
                          sx={{
                            px: 1.25,
                            py: 0.4,
                            borderRadius: 2,
                            bgcolor: 'rgba(76,175,80,0.12)',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: '#4CAF50'
                          }}
                        >
                          Done
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            <Button
              fullWidth
              onClick={handleDone}
              startIcon={<IconRefresh size={18} />}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #3b82f6, #163590)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.95rem',
                textTransform: 'none',
                boxShadow: '0 4px 16px rgba(59,130,246,0.3)',
                '&:hover': { background: 'linear-gradient(135deg, #163590, #1d4ed8)', boxShadow: '0 6px 20px rgba(59,130,246,0.4)' }
              }}
            >
              Create Another Post
            </Button>
          </Box>
        </DialogContent>
      )}
    </Dialog>
  );
}
