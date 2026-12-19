import { useState } from 'react';
import { Box, Paper, Typography, Button, TextField, Divider, useMediaQuery, useTheme } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { VerifiedUser, Person, Mail, AlternateEmail } from '@mui/icons-material';
import { useNotification } from 'contexts/NotificationContext';

export default function Account({ user }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const notify = useNotification();

  const [formData, setFormData] = useState({
    fullName: user?.userName || '',
    username: user?.userName ? '@' + user.userName : '',
    email: user?.email || ''
  });

  const fieldStyle = {
    '& .MuiOutlinedInput-root': {
      '& input': {
        py: 1.5,
        fontSize: '0.875rem'
      }
    }
  };

  const handleSave = () => {
    notify.success('Account settings saved successfully', 'Settings Saved');
  };

  const handleCancel = () => {
    setFormData({
      fullName: user?.userName || '',
      username: user?.userName ? '@' + user.userName : '',
      email: user?.email || ''
    });
  };

  return (
    <Box sx={{ maxWidth: '100%' }}>
      <Paper
        elevation={0}
        sx={{
          mb: 3
        }}
      >
        <Box
          sx={{
            px: { xs: 3, md: 4 },
            pt: 3,
            pb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5
          }}
        >
          <Box
            sx={{
              bgcolor: 'primary.light',
              p: 1.25,
              borderRadius: 2,
              display: 'flex',
              color: 'primary.main'
            }}
          >
            <Person sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Personal information
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Your basic account details
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mx: { xs: 3, md: 4 } }} />

        {/* Form Fields */}
        <Box sx={{ px: { xs: 3, md: 4 }, py: 3 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0 },
              alignItems: { sm: 'center' },
              mb: 3
            }}
          >
            <Box sx={{ width: { sm: '30%' }, flexShrink: 0 }}>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 0.25 }}>
                Full name
              </Typography>
              <Typography variant="caption" color="text.secondary">
                As it appears on your ID
              </Typography>
            </Box>
            <Box sx={{ flex: 1, width: { sm: '70%' } }}>
              <TextField
                fullWidth
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Enter your full name"
                sx={fieldStyle}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0 },
              alignItems: { sm: 'center' },
              mb: 3
            }}
          >
            <Box sx={{ width: { sm: '30%' }, flexShrink: 0 }}>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 0.25 }}>
                Username
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Your unique handle
              </Typography>
            </Box>
            <Box sx={{ flex: 1, width: { sm: '70%' } }}>
              <TextField
                fullWidth
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter your username"
                InputProps={{
                  startAdornment: <AlternateEmail sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
                }}
                sx={fieldStyle}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0 },
              alignItems: { sm: 'flex-start' }
            }}
          >
            <Box sx={{ width: { sm: '30%' }, flexShrink: 0, mb: { xs: 0, sm: 1.5 } }}>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 0.25 }}>
                Email address
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Primary contact
              </Typography>
            </Box>
            <Box sx={{ flex: 1, width: { sm: '70%' } }}>
              <TextField
                fullWidth
                value={formData.email}
                disabled
                InputProps={{
                  startAdornment: <Mail sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />,
                  endAdornment: (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
                      <Box
                        sx={{
                          bgcolor: 'success.main',
                          borderRadius: '50%',
                          p: 0.5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <VerifiedUser sx={{ fontSize: 14, color: 'white' }} />
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'success.main',
                          fontWeight: 500
                        }}
                      >
                        Verified
                      </Typography>
                    </Box>
                  )
                }}
                sx={fieldStyle}
              />

              <Box
                sx={{
                  mt: 2.5,
                  px: 2.5,
                  py: 2,
                  bgcolor: 'primary.light',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.5
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    flexShrink: 0,
                    mt: 0.75
                  }}
                />
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'primary.main',
                      fontWeight: 500,
                      mb: 0.5,
                      fontSize: '0.8125rem'
                    }}
                  >
                    Email cannot be changed directly
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      lineHeight: 1.5
                    }}
                  >
                    If you need to update your email, please{' '}
                    <Typography
                      component="span"
                      variant="caption"
                      sx={{
                        fontWeight: 500,
                        cursor: 'pointer',
                        color: 'primary.main',
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      contact support
                    </Typography>{' '}
                    for assistance.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: { xs: 'stretch', sm: 'flex-end' },
          flexDirection: { xs: 'column-reverse', sm: 'row' },
          pt: 2
        }}
      >
        <Button
          variant="outlined"
          onClick={handleCancel}
          fullWidth={isMobile}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          fullWidth={isMobile}
        >
          Save changes
        </Button>
      </Box>
    </Box>
  );
}
