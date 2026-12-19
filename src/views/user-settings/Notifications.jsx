import { useState } from 'react';
import { Box, Paper, Typography, Button, Switch, Divider, useMediaQuery, useTheme } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  Notifications,
  Email,
  PhoneAndroid,
  VolumeUp,
  Forum,
  AlternateEmail,
  Comment,
  Campaign,
  Star
} from '@mui/icons-material';

export default function NotificationsSection() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [notifState, setNotifState] = useState({
    emailMessages: true,
    emailMentions: true,
    emailComments: false,
    emailDigest: true,
    emailUpdates: false,
    pushBrowser: true,
    pushDesktop: false,
    pushSound: true,
  });

  const handleToggle = (key) => (event) => {
    setNotifState((prev) => ({ ...prev, [key]: event.target.checked }));
  };

  const handleSave = () => {
    console.log('Saving notification settings:', notifState);
  };

  const handleReset = () => {
    setNotifState({
      emailMessages: true,
      emailMentions: true,
      emailComments: false,
      emailDigest: true,
      emailUpdates: false,
      pushBrowser: true,
      pushDesktop: false,
      pushSound: true,
    });
  };

  const itemRow = (label, desc, checked, onChange, icon) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 2.5,
        px: { xs: 0, sm: 1 },
        '&:not(:last-of-type)': { borderBottom: '1px solid', borderColor: 'divider' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            bgcolor: 'primary.light',
            p: 1,
            borderRadius: 2,
            display: 'flex',
            color: 'primary.main',
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3 }}>
            {desc}
          </Typography>
        </Box>
      </Box>
      <Switch checked={checked} onChange={onChange} />
    </Box>
  );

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
          bgcolor: 'primary.light',
          p: 1.25,
          borderRadius: 2,
          display: 'flex',
          color: 'primary.main',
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

  return (
    <Box sx={{ maxWidth: '100%' }}>
      <Paper sx={{ mb: 3 }}>
        {sectionHeader(<Email sx={{ fontSize: 20 }} />, 'Email notifications', 'Choose what emails you receive')}
        <Divider sx={{ mx: { xs: 3, sm: 4, md: 5 } }} />
        <Box sx={{ px: { xs: 3, sm: 4, md: 5 }, py: { xs: 1, sm: 1.5 } }}>
          {itemRow('New messages', 'Get notified when someone sends you a message', notifState.emailMessages, handleToggle('emailMessages'), <Forum sx={{ fontSize: 18 }} />)}
          {itemRow('Mentions & replies', 'When someone mentions you or replies to your post', notifState.emailMentions, handleToggle('emailMentions'), <AlternateEmail sx={{ fontSize: 18 }} />)}
          {itemRow('Comments', 'Someone comments on your content', notifState.emailComments, handleToggle('emailComments'), <Comment sx={{ fontSize: 18 }} />)}
          {itemRow('Weekly digest', 'A summary of your weekly activity', notifState.emailDigest, handleToggle('emailDigest'), <Campaign sx={{ fontSize: 18 }} />)}
          {itemRow('Product updates', 'New features, tips, and improvements', notifState.emailUpdates, handleToggle('emailUpdates'), <Star sx={{ fontSize: 18 }} />)}
        </Box>
      </Paper>

      <Paper sx={{ mb: 3 }}>
        {sectionHeader(<PhoneAndroid sx={{ fontSize: 20 }} />, 'Push notifications', 'Browser and device preferences')}
        <Divider sx={{ mx: { xs: 3, sm: 4, md: 5 } }} />
        <Box sx={{ px: { xs: 3, sm: 4, md: 5 }, py: { xs: 1, sm: 1.5 } }}>
          {itemRow('Browser notifications', 'Receive notifications in your browser', notifState.pushBrowser, handleToggle('pushBrowser'), <Notifications sx={{ fontSize: 18 }} />)}
          {itemRow('Desktop alerts', 'Show native OS-level notifications', notifState.pushDesktop, handleToggle('pushDesktop'), <Notifications sx={{ fontSize: 18 }} />)}
          {itemRow('Notification sound', 'Play a sound when a notification arrives', notifState.pushSound, handleToggle('pushSound'), <VolumeUp sx={{ fontSize: 18 }} />)}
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
        <Button variant="outlined" onClick={handleReset} fullWidth={isMobile}>
          Reset to default
        </Button>
        <Button variant="contained" onClick={handleSave} fullWidth={isMobile}>
          Save preferences
        </Button>
      </Box>
    </Box>
  );
}
