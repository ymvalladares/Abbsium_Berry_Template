import { Box, Card, CardContent, Typography, Grid, Button, useTheme, alpha } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import BarChartIcon from '@mui/icons-material/BarChart';
import PublicIcon from '@mui/icons-material/Public';
import CreateIcon from '@mui/icons-material/Create';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import BoltIcon from '@mui/icons-material/Bolt';
import { useAuth } from '../../contexts/AuthContext';

const StatsCard = ({ title, value, subtitle, trend, trendValue, iconBgColor, icon: Icon }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const isPositive = trend === 'up';

  return (
    <Card
      sx={{
        height: '100%'
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ mb: 0.5, display: 'block' }}
            >
              {title}
            </Typography>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                lineHeight: 1.2,
                mb: 0.5
              }}
            >
              {value}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>

            {trendValue && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                {isPositive ? (
                  <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
                ) : (
                  <TrendingDownIcon sx={{ fontSize: 16, color: 'error.main' }} />
                )}
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 500,
                    color: isPositive ? 'success.main' : 'error.main'
                  }}
                >
                  {trendValue} {t('dashboard.thisWeek')}
                </Typography>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: iconBgColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Icon sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default function StatsCards() {
  const theme = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const cardsData = [
    {
      id: 1,
      value: '47',
      title: t('dashboard.scheduledPosts'),
      subtitle: t('dashboard.readyToPublish'),
      trend: 'up',
      trendValue: '12%',
      iconBgColor: theme.vars.palette.primary.main,
      icon: BarChartIcon
    },
    {
      id: 2,
      value: '5',
      title: t('dashboard.connectedAccounts'),
      subtitle: t('dashboard.connectedSubtitle'),
      trend: null,
      trendValue: null,
      iconBgColor: '#06b6d4',
      icon: PublicIcon
    },
    {
      id: 3,
      value: '156',
      title: t('dashboard.videoClips'),
      subtitle: t('dashboard.generatedThisMonth'),
      trend: 'up',
      trendValue: '28%',
      iconBgColor: theme.vars.palette.secondary.main,
      icon: BarChartIcon
    },
    {
      id: 4,
      value: '89.2K',
      title: t('dashboard.totalReach'),
      subtitle: t('dashboard.crossPlatform'),
      trend: 'up',
      trendValue: '34%',
      iconBgColor: theme.vars.palette.success.main,
      icon: TrendingUpIcon
    }
  ];

  return (
    <Box sx={{ py: { xs: 1, sm: 2 }, width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ mb: 0.5 }}>
          {t('dashboard.welcome')}, {user?.userName || 'Creator'}
        </Typography>

        <Typography variant="body2" color="text.secondary">{t('dashboard.subtitle')}</Typography>
      </Box>

      <Grid container spacing={3}>
        {cardsData.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Card
          sx={{
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.06)}, ${alpha(theme.palette.secondary.main, 0.08)})`
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 5 }} sx={{ display: { xs: 'none', md: 'block' } }}>
                <Box
                  sx={{
                    position: 'relative',
                    height: 240,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        width: 120,
                        height: 120,
                        background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.25)}, transparent 70%)`,
                        borderRadius: '50%',
                        filter: 'blur(30px)'
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        width: 90,
                        height: 90,
                        background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.2)}, transparent 70%)`,
                        borderRadius: '50%',
                        filter: 'blur(25px)'
                      }}
                    />
                  </Box>

                  <Box
                    sx={{
                      position: 'relative',
                      zIndex: 10,
                      width: 80,
                      height: 80,
                      background: `linear-gradient(135deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.secondary.main})`,
                      borderRadius: 3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 16px 32px ${alpha(theme.palette.primary.main, 0.25)}`
                    }}
                  >
                    <AutoAwesomeIcon sx={{ fontSize: 40, color: '#fff' }} />
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      top: '18%',
                      right: '22%',
                      width: 48,
                      height: 48,
                      background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                      borderRadius: 2.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 8px 20px rgba(6,182,212,0.2)'
                    }}
                  >
                    <TrendingUpIcon sx={{ fontSize: 24, color: '#fff' }} />
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: '22%',
                      left: '18%',
                      width: 48,
                      height: 48,
                      background: `linear-gradient(135deg, ${theme.vars.palette.secondary.main}, #ec4899)`,
                      borderRadius: 2.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 8px 20px ${alpha(theme.palette.secondary.main, 0.2)}`
                    }}
                  >
                    <RocketLaunchIcon sx={{ fontSize: 24, color: '#fff' }} />
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      top: '58%',
                      right: '12%',
                      width: 36,
                      height: 36,
                      background: `linear-gradient(135deg, ${theme.vars.palette.warning.main}, ${theme.vars.palette.warning.dark})`,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 6px 16px ${alpha(theme.palette.warning.main, 0.2)}`
                    }}
                  >
                    <BoltIcon sx={{ fontSize: 18, color: '#fff' }} />
                  </Box>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, md: 7 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 600,
                    mb: 1.5
                  }}
                >
                  {t('dashboard.readyCreate')}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2.5 }}
                >
                  {t('dashboard.startPublishing')}
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: 'primary.main'
                      }}
                    />
                    <Typography variant="body2">{t('dashboard.aiOptimization')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: 'primary.main'
                      }}
                    />
                    <Typography variant="body2">{t('dashboard.schedulePosts')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: 'primary.main'
                      }}
                    />
                    <Typography variant="body2">
                      {t('dashboard.generateClips')}
                    </Typography>
                  </Box>
                </Box>

                <Button
                  onClick={() => navigate('/platform/content/post')}
                  startIcon={<CreateIcon />}
                  variant="contained"
                  sx={{
                    px: 3,
                    py: 1.25,
                    fontWeight: 500
                  }}
                >
                  {t('dashboard.createNewPost')}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
