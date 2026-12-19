import { useState } from 'react';
import { Box, Paper, Typography, Button, Chip, Divider, useMediaQuery, useTheme, Switch } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  Extension,
  Link as LinkIcon,
  LinkOff,
  CheckCircle,
  GitHub,
  Google,
  Apple,
  Storage,
  AttachMoney,
  Groups,
} from '@mui/icons-material';

const initialIntegrations = [
  {
    id: 'github',
    name: 'GitHub',
    desc: 'Sync repositories, commits, and pull requests',
    icon: <GitHub sx={{ fontSize: 22 }} />,
    connected: true,
    popular: true,
  },
  {
    id: 'slack',
    name: 'Slack',
    desc: 'Receive notifications and updates in your workspace',
    icon: <Groups sx={{ fontSize: 22 }} />,
    connected: true,
    popular: true,
  },
  {
    id: 'google',
    name: 'Google Drive',
    desc: 'Import and export documents & spreadsheets',
    icon: <Google sx={{ fontSize: 22 }} />,
    connected: false,
    popular: true,
  },
  {
    id: 'stripe',
    name: 'Stripe',
    desc: 'Process payments and manage subscriptions',
    icon: <AttachMoney sx={{ fontSize: 22 }} />,
    connected: false,
    popular: false,
  },
  {
    id: 'aws',
    name: 'AWS S3',
    desc: 'Store and retrieve files from cloud storage',
    icon: <Storage sx={{ fontSize: 22 }} />,
    connected: false,
    popular: false,
  },
  {
    id: 'apple',
    name: 'Apple Sign-In',
    desc: 'Allow users to sign in with their Apple ID',
    icon: <Apple sx={{ fontSize: 22 }} />,
    connected: false,
    popular: false,
  },
];

export default function Integrations() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [integrations, setIntegrations] = useState(initialIntegrations);

  const toggleConnection = (id) => {
    setIntegrations((prev) =>
      prev.map((int) =>
        int.id === id ? { ...int, connected: !int.connected } : int
      )
    );
  };

  const handleSave = () => {
    console.log('Saving integrations:', integrations);
  };

  const connected = integrations.filter((i) => i.connected);
  const available = integrations.filter((i) => !i.connected);

  const sectionHeader = (icon, title, subtitle) => (
    <Box
      sx={{
        px: { xs: 3, sm: 4, md: 5 },
        pt: { xs: 3, sm: 4 },
        pb: { xs: 2, sm: 3 },
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          bgcolor: 'secondary.light',
          p: 1.25,
          borderRadius: 2,
          display: 'flex',
          color: 'secondary.main',
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="h5" fontWeight={600}>
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
    </Box>
  );

  const integrationCard = (item) => (
    <Box
      key={item.id}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 2.5,
        px: { xs: 0, sm: 1 },
        '&:not(:last-of-type)': { borderBottom: '1px solid', borderColor: 'divider' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            bgcolor: item.connected ? 'secondary.light' : 'action.hover',
            border: '1.5px solid',
            borderColor: item.connected ? 'secondary.main' : 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: item.connected ? 'secondary.main' : 'text.secondary',
            flexShrink: 0,
            transition: 'all 0.25s ease',
          }}
        >
          {item.icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" fontWeight={600}>
              {item.name}
            </Typography>
            {item.popular && (
              <Chip
                label="Popular"
                size="small"
                color="warning"
                sx={{
                  height: 18,
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              />
            )}
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: 'block',
              mt: 0.2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: { xs: 180, sm: 300 },
            }}
          >
            {item.desc}
          </Typography>
        </Box>
      </Box>

      {item.connected ? (
        <Button
          variant="outlined"
          size="small"
          onClick={() => toggleConnection(item.id)}
          startIcon={<LinkOff sx={{ fontSize: 14 }} />}
          sx={{
            whiteSpace: 'nowrap',
            flexShrink: 0,
            '&:hover': {
              borderColor: 'error.main',
              color: 'error.main',
              bgcolor: 'error.light',
            },
          }}
        >
          Disconnect
        </Button>
      ) : (
        <Button
          variant="contained"
          size="small"
          color="secondary"
          onClick={() => toggleConnection(item.id)}
          startIcon={<LinkIcon sx={{ fontSize: 14 }} />}
          sx={{
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          Connect
        </Button>
      )}
    </Box>
  );

  return (
    <Box sx={{ maxWidth: '100%' }}>
      <Paper sx={{ mb: 3 }}>
        {sectionHeader(
          <CheckCircle sx={{ fontSize: 20 }} />,
          'Connected apps',
          `${connected.length} integration${connected.length !== 1 ? 's' : ''} active`,
        )}
        <Divider sx={{ mx: { xs: 3, sm: 4, md: 5 } }} />
        <Box sx={{ px: { xs: 3, sm: 4, md: 5 }, py: { xs: 1, sm: 1.5 } }}>
          {connected.length > 0 ? (
            connected.map(integrationCard)
          ) : (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Extension sx={{ fontSize: 40, color: 'text.disabled', mb: 1.5 }} />
              <Typography variant="body2" color="text.secondary">
                No apps connected yet
              </Typography>
              <Typography variant="caption" color="text.disabled">
                Connect an app below to get started
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <Paper sx={{ mb: 3 }}>
        {sectionHeader(
          <Extension sx={{ fontSize: 20 }} />,
          'Available integrations',
          'Extend your workflow with these services',
        )}
        <Divider sx={{ mx: { xs: 3, sm: 4, md: 5 } }} />
        <Box sx={{ px: { xs: 3, sm: 4, md: 5 }, py: { xs: 1, sm: 1.5 } }}>
          {available.length > 0 ? (
            available.map(integrationCard)
          ) : (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1.5 }} />
              <Typography variant="body2" color="text.secondary">
                All popular integrations are connected
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: { xs: 'stretch', sm: 'flex-end' },
          flexDirection: { xs: 'column-reverse', sm: 'row' },
          pt: 2,
        }}
      >
        <Button variant="outlined" fullWidth={isMobile}>
          Browse marketplace
        </Button>
        <Button variant="contained" onClick={handleSave} fullWidth={isMobile}>
          Save changes
        </Button>
      </Box>
    </Box>
  );
}
