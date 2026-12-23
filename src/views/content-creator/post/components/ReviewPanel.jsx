import { useMemo } from 'react';
import { Box, Typography, Stack, Button, TextField } from '@mui/material';
import { alpha, useColorScheme } from '@mui/material/styles';
import {
  IconSparkles,
  IconSend,
  IconPhoto,
  IconVideo,
  IconClock,
  IconCalendar,
  IconRocket,
  IconBrandYoutube,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandPinterest
} from '@tabler/icons-react';
import { GRADIENT_MAIN, glowShadow } from '../aiUi';

const PLATFORM_ICONS = {
  facebook: IconBrandFacebook,
  instagram: IconBrandInstagram,
  youtube: IconBrandYoutube,
  tiktok: IconBrandTiktok,
  twitter: IconBrandTwitter,
  linkedin: IconBrandLinkedin,
  pinterest: IconBrandPinterest
};

const PLATFORM_COLORS = {
  facebook: '#1877F2',
  instagram: '#E4405F',
  youtube: '#FF0000',
  tiktok: '#000000',
  twitter: '#1DA1F2',
  linkedin: '#0A66C2',
  pinterest: '#E60023'
};

const PLATFORM_NAMES = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  twitter: 'X',
  linkedin: 'LinkedIn',
  pinterest: 'Pinterest'
};

const TYPES = [
  { id: 'post', label: 'Post', icon: IconPhoto, desc: 'Standard post' },
  { id: 'reel', label: 'Reel', icon: IconVideo, desc: 'Short-form video' },
  { id: 'video', label: 'Video', icon: IconPhoto, desc: 'Long-form video' }
];

export default function ReviewPanel({
  platforms,
  pages,
  type,
  file,
  title,
  description,
  scheduleType,
  scheduledDate,
  scheduledTime,
  onScheduleTypeChange,
  onScheduledDateChange,
  onScheduledTimeChange
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  const getPlatformInfo = (id) => ({
    name: PLATFORM_NAMES[id] || id,
    icon: PLATFORM_ICONS[id] || IconSparkles,
    color: PLATFORM_COLORS[id] || '#999'
  });

  const getTypeInfo = () => TYPES.find((t) => t.id === type) || TYPES[0];

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 3, md: 3.5 } }}>
      <Box sx={{ width: { xs: '100%', md: 400 }, flexShrink: 0 }}>
        <Typography
          sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: 1 }}
        >
          Preview
        </Typography>

        <Box
          sx={{
            borderRadius: '20px',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)',
            bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(20px)',
            overflow: 'hidden',
            boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(59,130,246,0.08)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, pb: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: GRADIENT_MAIN,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: glowShadow('59,130,246', 0.3, 10)
              }}
            >
              <IconSparkles size={18} style={{ color: '#fff' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Your Account</Typography>
              <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>Just now</Typography>
            </Box>
          </Box>

          {file ? (
            <Box sx={{ width: '100%', height: 300, bgcolor: isDark ? '#1e293b' : '#f1f5f9', position: 'relative' }}>
              {file.type.startsWith('image') ? (
                <Box component="img" src={preview} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    gap: 2
                  }}
                >
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '16px',
                      bgcolor: alpha('#1E42B4', 0.12),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <IconVideo size={32} style={{ color: '#1E42B4' }} />
                  </Box>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', px: 3, textAlign: 'center', fontWeight: 500 }}>
                    {file.name}
                  </Typography>
                </Box>
              )}
              <Box
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  px: 1.5,
                  py: 0.6,
                  borderRadius: '10px',
                  bgcolor: 'rgba(0,0,0,0.7)',
                  backdropFilter: 'blur(10px)',
                  color: '#fff',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                {TYPES.find((t) => t.id === type)?.label}
              </Box>
            </Box>
          ) : (
            <Box
              sx={{
                width: '100%',
                height: 150,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: isDark ? '#1e293b' : '#f8fafc',
                borderBottom: '1px solid',
                borderColor: 'divider'
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <IconPhoto size={32} style={{ color: 'text.disabled', marginBottom: 8 }} />
                <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>No media attached</Typography>
              </Box>
            </Box>
          )}

          <Box sx={{ p: 2 }}>
            {title && <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', mb: 0.75 }}>{title}</Typography>}
            {description ? (
              <Typography
                sx={{
                  fontSize: '0.82rem',
                  color: 'text.secondary',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {description}
              </Typography>
            ) : (
              <Typography sx={{ fontSize: '0.78rem', color: 'text.disabled', fontStyle: 'italic' }}>No caption</Typography>
            )}
          </Box>

          <Box sx={{ px: 2, py: 1.25, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: '6px',
                  bgcolor: alpha('#1E42B4', 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconSend size={13} style={{ color: '#1E42B4' }} />
              </Box>
              <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 600 }}>Share</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography
          sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: 1 }}
        >
          Publishing Details
        </Typography>

        <Stack spacing={2.5}>
          <Box
            sx={{
              borderRadius: '20px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)',
              bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.7)',
              backdropFilter: 'blur(20px)',
              p: { xs: 2, md: 2.5 },
              boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(59,130,246,0.08)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Target Platforms</Typography>
              <Box
                sx={{
                  px: 1.5,
                  py: 0.6,
                  borderRadius: '12px',
                  bgcolor: alpha('#1E42B4', 0.1),
                  color: '#1E42B4',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  border: '1px solid',
                  borderColor: alpha('#1E42B4', 0.2)
                }}
              >
                {platforms.length} selected
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
              {platforms.map((id) => {
                const p = getPlatformInfo(id);
                const Icon = p.icon;
                const account = pages[id];
                return (
                  <Box
                    key={id}
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      border: '1.5px solid',
                      borderColor: alpha(p.color, 0.2),
                      bgcolor: alpha(p.color, 0.04),
                      transition: 'all 0.25s',
                      '&:hover': {
                        borderColor: alpha(p.color, 0.4),
                        bgcolor: alpha(p.color, 0.08),
                        transform: 'translateY(-2px)',
                        boxShadow: glowShadow(p.color.replace('#', ''), 0.2, 12)
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1 }}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          bgcolor: p.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: `0 4px 12px ${alpha(p.color, 0.3)}`
                        }}
                      >
                        <Icon size={18} style={{ color: '#fff' }} />
                      </Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: p.color }}>{p.name}</Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.72rem',
                        color: 'text.secondary',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {account ? account.accountName : 'Personal'}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2.5 }}>
            <Box
              sx={{
                flex: { xs: 'auto', sm: 1 },
                borderRadius: '20px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)',
                bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(20px)',
                p: { xs: 2, md: 2.5 },
                boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(59,130,246,0.08)'
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  color: 'text.secondary',
                  mb: 1.75,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5
                }}
              >
                Content Type
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.75,
                  p: 1.75,
                  borderRadius: '16px',
                  bgcolor: alpha('#1E42B4', 0.06),
                  border: '1.5px solid',
                  borderColor: alpha('#1E42B4', 0.15)
                }}
              >
                {(() => {
                  const t = getTypeInfo();
                  const TIcon = t.icon;
                  return (
                    <>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '12px',
                          bgcolor: alpha('#1E42B4', 0.12),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: glowShadow('59,130,246', 0.15, 10)
                        }}
                      >
                        <TIcon size={22} style={{ color: '#1E42B4' }} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{t.label}</Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>{t.desc}</Typography>
                      </Box>
                    </>
                  );
                })()}
              </Box>
            </Box>

            <Box
              sx={{
                flex: { xs: 'auto', sm: 1 },
                borderRadius: '20px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)',
                bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(20px)',
                p: { xs: 2, md: 2.5 },
                boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(59,130,246,0.08)'
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  color: 'text.secondary',
                  mb: 1.75,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5
                }}
              >
                Schedule
              </Typography>

              <Stack spacing={1.75}>
                <Box sx={{ display: 'flex', gap: 1.25 }}>
                  <Button
                    size="small"
                    variant={scheduleType === 'now' ? 'contained' : 'outlined'}
                    onClick={() => onScheduleTypeChange('now')}
                    startIcon={<IconRocket size={16} />}
                    sx={{
                      flex: 1,
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      borderRadius: '14px',
                      bgcolor: scheduleType === 'now' ? '#10b981' : 'transparent',
                      color: scheduleType === 'now' ? '#fff' : 'text.primary',
                      borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(59,130,246,0.2)',
                      py: 1.25,
                      boxShadow: scheduleType === 'now' ? glowShadow('16,185,129', 0.4, 14) : 'none',
                      transition: 'all 0.25s',
                      '&:hover': {
                        bgcolor: scheduleType === 'now' ? '#059669' : alpha('#10b981', 0.06),
                        borderColor: '#10b981',
                        boxShadow: scheduleType === 'now' ? glowShadow('16,185,129', 0.5, 16) : 'none',
                        transform: 'translateY(-1px)'
                      }
                    }}
                  >
                    Publish Now
                  </Button>
                  <Button
                    size="small"
                    variant={scheduleType === 'scheduled' ? 'contained' : 'outlined'}
                    onClick={() => onScheduleTypeChange('scheduled')}
                    startIcon={<IconClock size={16} />}
                    sx={{
                      flex: 1,
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      borderRadius: '14px',
                      bgcolor: scheduleType === 'scheduled' ? '#1E42B4' : 'transparent',
                      color: scheduleType === 'scheduled' ? '#fff' : 'text.primary',
                      borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(59,130,246,0.2)',
                      py: 1.25,
                      boxShadow: scheduleType === 'scheduled' ? glowShadow('59,130,246', 0.4, 14) : 'none',
                      transition: 'all 0.25s',
                      '&:hover': {
                        bgcolor: scheduleType === 'scheduled' ? '#163590' : alpha('#1E42B4', 0.06),
                        borderColor: '#1E42B4',
                        boxShadow: scheduleType === 'scheduled' ? glowShadow('59,130,246', 0.5, 16) : 'none',
                        transform: 'translateY(-1px)'
                      }
                    }}
                  >
                    Schedule
                  </Button>
                </Box>

                {scheduleType === 'scheduled' && (
                  <Stack spacing={1.5}>
                    <TextField
                      type="datetime-local"
                      size="small"
                      fullWidth
                      value={scheduledDate && scheduledTime ? `${scheduledDate}T${scheduledTime}` : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          const [date, time] = val.split('T');
                          onScheduledDateChange(date);
                          onScheduledTimeChange(time);
                        }
                      }}
                      InputLabelProps={{ shrink: true }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '14px',
                          fontSize: '0.85rem',
                          bgcolor: isDark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.75)',
                          backdropFilter: 'blur(10px)',
                          transition: 'all 0.25s',
                          '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(59,130,246,0.18)' },
                          '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(59,130,246,0.4)' },
                          '&.Mui-focused fieldset': { borderColor: '#1E42B4', borderWidth: '1.5px' },
                          '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(59,130,246,0.14)' }
                        },
                        '& .MuiInputBase-input': {
                          fontSize: '0.85rem',
                          py: 1.5,
                          fontWeight: 600
                        }
                      }}
                      inputProps={{
                        min: (() => {
                          const d = new Date(Date.now() + 60000);
                          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                        })()
                      }}
                    />
                    {scheduledDate && scheduledTime && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.25,
                          p: 1.5,
                          borderRadius: '14px',
                          bgcolor: alpha('#1E42B4', 0.08),
                          border: '1.5px solid',
                          borderColor: alpha('#1E42B4', 0.2)
                        }}
                      >
                        <IconCalendar size={20} style={{ color: '#1E42B4' }} />
                        <Typography sx={{ fontSize: '0.8rem', color: '#1E42B4', fontWeight: 700 }}>
                          {new Date(`${scheduledDate}T${scheduledTime}`).toLocaleString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                )}

                {scheduleType === 'now' && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.75,
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: alpha('#10b981', 0.06),
                      border: '1.5px solid',
                      borderColor: alpha('#10b981', 0.2)
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        bgcolor: alpha('#10b981', 0.12),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: glowShadow('16,185,129', 0.2, 10)
                      }}
                    >
                      <IconRocket size={20} style={{ color: '#10b981' }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#10b981' }}>Immediate</Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>Publish right away</Typography>
                    </Box>
                  </Box>
                )}
              </Stack>
            </Box>
          </Box>

          <Box
            sx={{
              borderRadius: '20px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(59,130,246,0.12)',
              bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.7)',
              backdropFilter: 'blur(20px)',
              p: { xs: 2, md: 2.5 },
              boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(59,130,246,0.08)'
            }}
          >
            <Typography
              sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}
            >
              Content Stats
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(3, 1fr)' }, gap: { xs: 1, sm: 1.75 } }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.04)',
                  border: '1px solid',
                  borderColor: alpha('#1E42B4', 0.1),
                  textAlign: 'center'
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: '1.75rem', color: '#1E42B4', lineHeight: 1 }}>{title?.length || 0}</Typography>
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.75, fontWeight: 600 }}>Title chars</Typography>
              </Box>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.04)',
                  border: '1px solid',
                  borderColor: alpha('#1E42B4', 0.1),
                  textAlign: 'center'
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: '1.75rem', color: '#1E42B4', lineHeight: 1 }}>
                  {description?.length || 0}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.75, fontWeight: 600 }}>Caption chars</Typography>
              </Box>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.04)',
                  border: '1px solid',
                  borderColor: alpha('#1E42B4', 0.1),
                  textAlign: 'center'
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: '1.75rem', color: '#1E42B4', lineHeight: 1 }}>
                  {(description?.match(/#/g) || []).length}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.75, fontWeight: 600 }}>Hashtags</Typography>
              </Box>
            </Box>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
