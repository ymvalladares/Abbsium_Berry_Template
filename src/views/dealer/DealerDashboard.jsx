import { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Stack, useTheme, alpha } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useDealerSetup } from 'contexts/DealerSetupContext';
import DealerSetupModal from 'ui-component/DealerSetupModal';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StorefrontIcon from '@mui/icons-material/Storefront';

const StatsCard = ({ title, value, subtitle, trendValue, iconBgColor, icon: Icon }) => {
  const theme = useTheme();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Card sx={{ height: '100%' }}>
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
                <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
                <Typography variant="caption" sx={{ fontWeight: 500, color: 'success.main' }}>
                  {trendValue} this week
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

export default function DealerDashboard() {
  const navigate = useNavigate();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { dealer, hasDealer, dealerLoading, handleDealerCreated: onDealerCreated } = useDealerSetup();
  const theme = useTheme();
  const [showSetupModal, setShowSetupModal] = useState(!hasDealer);

  useEffect(() => {
    if (hasDealer) {
      setShowSetupModal(false);
    } else if (!dealerLoading) {
      setShowSetupModal(true);
    }
  }, [hasDealer, dealerLoading]);

  if (dealerLoading) return null;

  const handleCloseSetup = () => setShowSetupModal(false);
  const handleSuccess = (newDealer) => {
    onDealerCreated(newDealer);
    setShowSetupModal(false);
  };

  const handleNavigate = (path) => {
    if (!hasDealer) {
      setShowSetupModal(true);
      return;
    }
    navigate(path);
  };

  const statsCards = [
    {
      id: 1,
      value: '0',
      title: 'Total Vehicles',
      subtitle: 'In inventory',
      trendValue: '12%',
      iconBgColor: theme.vars.palette.primary.main,
      icon: DirectionsCarIcon
    },
    {
      id: 2,
      value: '0',
      title: 'Available',
      subtitle: 'Ready to sell',
      trendValue: '8%',
      iconBgColor: theme.vars.palette.success.main,
      icon: TrendingUpIcon
    },
    {
      id: 3,
      value: '$0',
      title: 'Inventory Value',
      subtitle: 'Total stock value',
      trendValue: '15%',
      iconBgColor: theme.vars.palette.secondary.main,
      icon: AttachMoneyIcon
    },
    {
      id: 4,
      value: '0',
      title: 'Total Views',
      subtitle: 'This month',
      trendValue: '24%',
      iconBgColor: theme.vars.palette.warning.main,
      icon: VisibilityIcon
    }
  ];

  return (
    <>
      <DealerSetupModal open={showSetupModal} onClose={handleCloseSetup} onSuccess={handleSuccess} />

    <Box sx={{ py: { xs: 1, sm: 2 }, width: '100%' }}>
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ mb: 0.5 }}>
                Welcome to {dealer?.name || 'Your Dealership'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Domain: {dealer?.domain} · Status: {dealer?.isActive ? 'Active' : 'Inactive'}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleNavigate('/platform/dealer/inventory/manage')}
              size="small"
            >
              Add Vehicle
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statsCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Quick Actions
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<DirectionsCarIcon />}
                onClick={() => handleNavigate('/platform/dealer/inventory/manage')}
                sx={{ justifyContent: 'flex-start', py: 1.5 }}
              >
                Manage Inventory
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => handleNavigate('/platform/dealer/inventory/manage')}
                sx={{ justifyContent: 'flex-start', py: 1.5 }}
              >
                Add New Vehicle
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<VisibilityIcon />}
                onClick={() => handleNavigate('/platform/dealer/inventory/manage')}
                sx={{ justifyContent: 'flex-start', py: 1.5 }}
              >
                View All Vehicles
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
    </>
  );
}
