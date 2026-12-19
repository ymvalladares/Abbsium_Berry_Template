import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Divider,
  Avatar,
  Grid
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import StoreRoundedIcon from '@mui/icons-material/StoreRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import api from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';

const ROLES = [
  {
    id: 'Admin',
    label: 'Administrator',
    desc: 'Full access to all system modules and settings.',
    icon: AdminPanelSettingsRoundedIcon,
    color: '#ef4444'
  },
  {
    id: 'Dealer',
    label: 'Dealer',
    desc: 'Manage vehicle inventory and dealership operations.',
    icon: StoreRoundedIcon,
    color: '#3b82f6'
  },
  {
    id: 'User',
    label: 'Standard User',
    desc: 'Limited access to personal data and basic tools.',
    icon: PersonRoundedIcon,
    color: '#8b5cf6'
  }
];

const UsersUpsertPaper = ({ open, mode = 'create', initialData, onClose, onSuccess }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const notify = useNotification();
  const [form, setForm] = useState({ id: '', username: '', email: '', role: null });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setForm({
        id: initialData.id || '',
        username: initialData.username || '',
        email: initialData.email || '',
        role: initialData.role || null
      });
    } else if (mode === 'create') {
      setForm({ id: '', username: '', email: '', role: null });
    }
    setErrors({});
  }, [mode, initialData, open]);

  const validateForm = () => {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = 'Username is required';
    else if (/\s/.test(form.username)) newErrors.username = 'Username cannot contain spaces';
    if (mode === 'create') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!form.email.trim()) {
        newErrors.email = 'Email address is required';
      } else if (!emailRegex.test(form.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
      if (!form.role) newErrors.role = 'Security role is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      const payload = { ...form, emailConfirmed: true };
      const result = await api.post('/User/Upsert', payload);
      if (result.status === 200) {
        notify.success(
          mode === 'create' ? 'Member successfully added' : 'Profile updated',
          mode === 'create' ? 'Member Added' : 'Profile Updated'
        );
        if (onSuccess) onSuccess(result);
        onClose();
      }
    } catch (error) {
      const data = error.response?.data;
      let errorMsg = 'Operation failed';
      if (typeof data === 'string') {
        errorMsg = data;
      } else if (data?.errors && Array.isArray(data.errors)) {
        errorMsg = data.errors.join('\n');
      } else if (data?.message) {
        errorMsg = data.message;
      }
      setErrors({ submit: errorMsg });
      notify.error(errorMsg, 'Operation Failed');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: '1px solid',
          borderColor: isDark ? '#334155' : '#e2e8f0',
          bgcolor: isDark ? '#1e293b' : '#fff'
        }
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{
            width: 44,
            height: 44,
            bgcolor: mode === 'create' ? '#3b82f6' : '#6366f1',
            fontWeight: 800
          }}>
            {mode === 'create' ? <PersonAddAltRoundedIcon sx={{ fontSize: 22 }} /> : <EditRoundedIcon sx={{ fontSize: 22 }} />}
          </Avatar>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: isDark ? '#fff' : '#0f172a' }}>
              {mode === 'create' ? 'Add New Member' : 'Edit Profile'}
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#64748b', mt: 0.25 }}>
              Configure identity and access permissions
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: isDark ? '#94a3b8' : '#64748b',
            borderRadius: 2,
            bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
            '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider sx={{ borderColor: isDark ? '#334155' : '#e2e8f0' }} />
      <DialogContent sx={{ p: 3 }}>
        {errors.submit && (
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(239,68,68,0.1)' : '#fef2f2',
              border: `1px solid ${isDark ? 'rgba(239,68,68,0.2)' : '#fecaca'}`
            }}
          >
            <Typography variant="body2" sx={{ color: '#ef4444', fontWeight: 600, fontSize: '0.8rem', whiteSpace: 'pre-line' }}>
              {errors.submit}
            </Typography>
          </Box>
        )}

        {/* Identity Section */}
        <Typography sx={{ fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: isDark ? '#64748b' : '#94a3b8', mb: 1.5 }}>
          Identity
        </Typography>
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Username"
              placeholder="e.g. alex.dev"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s/g, '') })}
              error={!!errors.username}
              helperText={errors.username || 'Letters and digits only, no spaces'}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '&.Mui-error fieldset': { borderColor: '#ef4444' }
                },
                '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' },
                '& .MuiFormHelperText-root': { color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.72rem', ml: 0.5 }
              }}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Email Address"
              placeholder="alex@company.com"
              value={form.email}
              onChange={(e) => mode === 'create' && setForm({ ...form, email: e.target.value })}
              disabled={mode === 'edit'}
              error={!!errors.email}
              helperText={errors.email || (mode === 'edit' ? 'Email cannot be changed' : "We'll send a temporary password here")}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '&.Mui-error fieldset': { borderColor: '#ef4444' },
                  '&.Mui-disabled fieldset': {
                    borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(59,130,246,0.08)'
                  }
                },
                '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' },
                '& .MuiFormHelperText-root': { color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.72rem', ml: 0.5 }
              }}
              InputProps={{
                endAdornment: mode === 'edit' ? <LockIcon sx={{ fontSize: 15, color: isDark ? '#475569' : '#94a3b8' }} /> : undefined
              }}
            />
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: isDark ? '#334155' : '#e2e8f0', mb: 3 }} />

        {/* Access Control Section */}
        <Typography sx={{ fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: isDark ? '#64748b' : '#94a3b8', mb: 0.5 }}>
          Access Control
        </Typography>
        <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.78rem', fontWeight: 500, mb: 2 }}>
          Select the permission level for this user
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {ROLES.map((r) => {
            const isSelected = form.role === r.id;
            const RoleIcon = r.icon;
            return (
              <Box
                key={r.id}
                onClick={() => mode === 'create' && setForm({ ...form, role: r.id })}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 2,
                  borderRadius: 2.5,
                  border: '1.5px solid',
                  borderColor: isSelected ? r.color : isDark ? '#334155' : '#e2e8f0',
                  bgcolor: isSelected
                    ? isDark ? `${r.color}12` : `${r.color}08`
                    : isDark ? '#0f172a' : '#fafafa',
                  cursor: mode === 'create' ? 'pointer' : 'default',
                  transition: 'all 0.2s ease',
                  opacity: mode === 'edit' && !isSelected ? 0.7 : 1,
                  '&:hover': mode === 'create' ? {
                    borderColor: isSelected ? r.color : isDark ? '#475569' : '#cbd5e1',
                    bgcolor: isSelected
                      ? isDark ? `${r.color}16` : `${r.color}10`
                      : isDark ? '#0f172a' : '#f8fafc',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 12px -4px rgba(0,0,0,0.1)'
                  } : {}
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    bgcolor: isSelected ? `${r.color}18` : isDark ? '#334155' : '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <RoleIcon sx={{ fontSize: 20, color: isSelected ? r.color : isDark ? '#94a3b8' : '#64748b' }} />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: isDark ? '#e2e8f0' : '#0f172a', lineHeight: 1.3 }}>
                    {r.label}
                  </Typography>
                  <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.73rem', fontWeight: 500, lineHeight: 1.4, mt: 0.2 }}>
                    {r.desc}
                  </Typography>
                </Box>

                {isSelected && <CheckCircleIcon sx={{ fontSize: 22, color: r.color, flexShrink: 0 }} />}
              </Box>
            );
          })}
          {errors.role && (
            <Typography sx={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, mt: 0.5 }}>
              {errors.role}
            </Typography>
          )}
        </Box>

        {/* Tip Box */}
        <Box
          sx={{
            mt: 3,
            p: 2,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
            bgcolor: isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.03)',
            border: `1px solid ${isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.08)'}`
          }}
        >
          <InfoOutlinedIcon sx={{ color: isDark ? '#3b82f6' : '#60a5fa', fontSize: 16, mt: 0.2, flexShrink: 0 }} />
          <Typography sx={{ color: isDark ? '#64748b' : '#64748b', lineHeight: 1.5, fontWeight: 500, fontSize: '0.75rem' }}>
            {mode === 'create'
              ? 'New users receive a temporary password via email. They should change it on first login.'
              : "Changing the role will take effect immediately on the user's next request."}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2.5, gap: 1.5 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            borderColor: isDark ? '#334155' : '#e2e8f0',
            color: isDark ? '#cbd5e1' : '#475569',
            '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          startIcon={mode === 'create' ? <PersonAddAltRoundedIcon /> : <CheckCircleIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            bgcolor: mode === 'create' ? '#3b82f6' : '#6366f1',
            px: 3,
            boxShadow: mode === 'create'
              ? '0 4px 12px -2px rgba(59, 130, 246, 0.3)'
              : '0 4px 12px -2px rgba(99, 102, 241, 0.3)',
            '&:hover': {
              bgcolor: mode === 'create' ? '#2563eb' : '#4f46e5',
              boxShadow: mode === 'create'
                ? '0 6px 16px -2px rgba(59, 130, 246, 0.4)'
                : '0 6px 16px -2px rgba(99, 102, 241, 0.4)'
            },
            '&.Mui-disabled': {
              bgcolor: isDark ? '#334155' : '#cbd5e1',
              color: isDark ? '#64748b' : '#94a3b8'
            }
          }}
        >
          {mode === 'create' ? 'Add Member' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UsersUpsertPaper;
