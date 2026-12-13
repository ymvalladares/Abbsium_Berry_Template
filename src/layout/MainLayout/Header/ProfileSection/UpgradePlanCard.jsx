// material-ui
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useColorScheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';

// ==============================|| PROFILE MENU - UPGRADE PLAN CARD ||============================== //

export default function UpgradePlanCard() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const navigate = useNavigate();
  const { t } = useTranslation();
  const cardSX = {
    content: '""',
    position: 'absolute',
    width: 200,
    height: 200,
    borderColor: isDark ? '#D97706' : 'warning.main'
  };

  return (
    <Card
      sx={{
        bgcolor: isDark ? '#334155' : 'warning.light',
        my: 2,
        overflow: 'hidden',
        position: 'relative',
        '&:after': {
          border: '19px solid ',
          borderRadius: '50%',
          top: '65px',
          right: '-150px',
          ...cardSX
        },
        '&:before': {
          border: '3px solid ',
          borderRadius: '50%',
          top: '145px',
          right: '-70px',
          ...cardSX
        }
      }}
    >
      <CardContent>
        <Stack sx={{ gap: 2 }}>
          <Typography variant="h4" sx={{ color: isDark ? '#F1F5F9' : undefined }}>{t('upgrade.title')}</Typography>
          <Typography
            variant="subtitle2"
            sx={{
              color: isDark ? '#94A3B8' : 'grey.900',
              opacity: 0.6
            }}
          >
            {t('upgrade.discount')} <br />
            {t('upgrade.subscription')}
          </Typography>
          <Stack direction="row">
            <Link sx={{ textDecoration: 'none' }} onClick={() => navigate('/platform/pricing')} target="_blank">
              <AnimateButton>
                <Button variant="contained" color="warning" sx={{ boxShadow: 'none' }}>
                  {t('upgrade.goPremium')}
                </Button>
              </AnimateButton>
            </Link>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
