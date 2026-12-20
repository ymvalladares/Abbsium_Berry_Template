import { useState, useMemo } from 'react';
import { Box, TextField, InputAdornment, Typography, IconButton, Paper, Skeleton, Avatar, Badge } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { Search, Close, ChatBubbleOutline, GroupOutlined, NotificationsNone, MoreHoriz, Person } from '@mui/icons-material';
import ChatListItem from './ChatListItem';
import { useChat } from '../../contexts/ChatContext';

const primaryColor = '#5B8DEF';

const ChatSidebar = ({ isMobile }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { isAdmin, conversations, admins, isConnected, isLoading, selectChat, selectedChat } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('chats');

  const displayList = useMemo(() => {
    let list = isAdmin ? conversations : admins;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) => item.userName?.toLowerCase().includes(q));
    }

    return [...list].sort((a, b) => {
      const dateA = new Date(a.lastMessageAt || 0);
      const dateB = new Date(b.lastMessageAt || 0);
      return dateB - dateA;
    });
  }, [isAdmin, conversations, admins, searchQuery]);

  return (
    <Paper
      elevation={0}
      sx={{
        width: isMobile ? '100%' : '380px',
        minWidth: isMobile ? '100%' : '380px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: isMobile ? 0 : '16px 0 0 16px',
        border: isMobile ? 'none' : '1px solid',
        borderColor: isDark ? '#1e293b' : '#e2e8f0',
        borderRight: isMobile ? 'none' : '1px solid',
        borderRightColor: isDark ? '#1e293b' : '#e2e8f0',
        boxShadow: 'none',
        bgcolor: isDark ? '#0f172a' : '#fff',
        overflow: 'hidden',
        touchAction: 'manipulation'
      }}
    >
      {/* Header with profile */}
      <Box sx={{ px: 2, py: 2.5, borderBottom: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: isConnected ? '#10b981' : '#ef4444',
                  width: 12, height: 12, borderRadius: '50%',
                  border: `2px solid ${isDark ? '#0f172a' : '#fff'}`,
                },
              }}
            >
              <Avatar
                src={selectedChat?.avatar}
                sx={{
                  width: 52,
                  height: 52,
                  bgcolor: primaryColor,
                  border: `2px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
                  boxShadow: '0 2px 8px rgba(91,141,239,0.25)',
                }}
              >
                <Person sx={{ fontSize: 28, color: '#fff' }} />
              </Avatar>
            </Badge>
            <Box>
              <Typography sx={{ fontWeight: 700, color: isDark ? '#f1f5f9' : '#0f172a', fontSize: '1.05rem', lineHeight: 1.2, mb: 0.25 }}>
                {isAdmin ? 'Admin Panel' : 'Mr. Bean'}
              </Typography>
              <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.78rem', fontWeight: 400 }}>
                {isAdmin ? 'System Administrator' : 'UX/UI Designer'}
              </Typography>
            </Box>
          </Box>
          <IconButton sx={{ color: isDark ? '#64748b' : '#94a3b8', '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' } }}>
            <MoreHoriz />
          </IconButton>
        </Box>

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Search by name"
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: 18 }} />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery('')} sx={{ color: isDark ? '#64748b' : '#94a3b8' }}>
                  <Close sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ),
            sx: {
              borderRadius: '24px',
              bgcolor: isDark ? '#1e293b' : '#f8fafc',
              fontSize: '0.875rem',
              '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
              '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
              '&.Mui-focused fieldset': {
                borderColor: primaryColor,
              },
              '& input': { py: 1, color: isDark ? '#f1f5f9' : '#0f172a' },
              '& input::placeholder': { color: isDark ? '#64748b' : '#94a3b8' }
            }
          }}
        />

        {/* Tabs */}
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 1, mb: 0, px: 1 }}>
          <Box
            onClick={() => setActiveTab('chats')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.25,
              cursor: 'pointer',
              mt: 0.75,
              borderRadius: 3,
              transition: 'all 0.25s ease',
              position: 'relative',
              '&:hover': { transform: 'translateY(-1px)' },
            }}
          >
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 2.5,
              bgcolor: activeTab === 'chats' ? (isDark ? 'rgba(91,141,239,0.2)' : 'rgba(91,141,239,0.12)') : 'transparent',
              transition: 'all 0.25s ease',
            }}>
              <ChatBubbleOutline sx={{
                color: activeTab === 'chats' ? primaryColor : (isDark ? '#475569' : '#64748b'),
                fontSize: 18,
                transition: 'all 0.25s ease',
              }} />
            </Box>
            <Typography sx={{
              fontSize: '0.72rem',
              color: activeTab === 'chats' ? primaryColor : (isDark ? '#475569' : '#64748b'),
              fontWeight: activeTab === 'chats' ? 800 : 700,
              transition: 'all 0.25s ease',
            }}>
              Chats
            </Typography>
          </Box>

          <Box
            onClick={() => setActiveTab('groups')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.25,
              cursor: 'pointer',
              mt: 0.75,
              borderRadius: 3,
              transition: 'all 0.25s ease',
              '&:hover': { transform: 'translateY(-1px)' },
            }}
          >
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 2.5,
              bgcolor: activeTab === 'groups' ? (isDark ? 'rgba(91,141,239,0.2)' : 'rgba(91,141,239,0.12)') : 'transparent',
              transition: 'all 0.25s ease',
            }}>
              <GroupOutlined sx={{
                color: activeTab === 'groups' ? primaryColor : (isDark ? '#475569' : '#64748b'),
                fontSize: 18,
                transition: 'all 0.25s ease',
              }} />
            </Box>
            <Typography sx={{
              fontSize: '0.72rem',
              color: activeTab === 'groups' ? primaryColor : (isDark ? '#475569' : '#64748b'),
              fontWeight: activeTab === 'groups' ? 800 : 700,
              transition: 'all 0.25s ease',
            }}>
              Groups
            </Typography>
          </Box>

          <Box
            onClick={() => setActiveTab('notifications')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.25,
              cursor: 'pointer',
              mt: 0.75,
              borderRadius: 3,
              transition: 'all 0.25s ease',
              '&:hover': { transform: 'translateY(-1px)' },
            }}
          >
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 2.5,
              bgcolor: activeTab === 'notifications' ? (isDark ? 'rgba(91,141,239,0.2)' : 'rgba(91,141,239,0.12)') : 'transparent',
              transition: 'all 0.25s ease',
            }}>
              <NotificationsNone sx={{
                color: activeTab === 'notifications' ? primaryColor : (isDark ? '#475569' : '#64748b'),
                fontSize: 18,
                transition: 'all 0.25s ease',
              }} />
            </Box>
            <Typography sx={{
              fontSize: '0.72rem',
              color: activeTab === 'notifications' ? primaryColor : (isDark ? '#475569' : '#64748b'),
              fontWeight: activeTab === 'notifications' ? 800 : 700,
              transition: 'all 0.25s ease',
            }}>
              Notification
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Chat list */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: 1.25,
          py: 0.5,
          '&::-webkit-scrollbar': { width: '0px' },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'transparent', borderRadius: '3px' }
        }}
      >
        {isLoading ? (
          <Box sx={{ px: 1.25, py: 1 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Box key={i} sx={{
                display: 'flex', alignItems: 'center', gap: 0.75,
                px: 1, py: 0.75, mx: 0.25, my: 0.6, borderRadius: 2.5,
              }}>
                <Skeleton variant="circular" width={38} height={38} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton width={100} height={14} sx={{ mb: 0.5 }} />
                  <Skeleton width={140} height={12} />
                </Box>
                <Skeleton width={30} height={14} />
              </Box>
            ))}
          </Box>
        ) : displayList.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: 'rgba(91,141,239,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2
              }}
            >
              {isAdmin ? <GroupOutlined sx={{ color: primaryColor, fontSize: 24 }} /> : <ChatBubbleOutline sx={{ color: primaryColor, fontSize: 24 }} />}
            </Box>
            <Typography variant="body2" sx={{ color: isDark ? '#94a3b8' : '#64748b', fontWeight: 500, mb: 0.5 }}>
              {searchQuery ? 'No results found' : isAdmin ? 'No conversations yet' : 'No admins available'}
            </Typography>
            <Typography variant="caption" sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.75rem' }}>
              {searchQuery ? 'Try a different search term' : isAdmin ? 'New conversations will appear here' : 'Check back later'}
            </Typography>
          </Box>
        ) : (
          <Box>
            {displayList.map((item) => (
              <ChatListItem key={item.id} chat={item} isSelected={item.id === selectedChat?.id} onClick={() => selectChat(item)} />
            ))}
          </Box>
        )}
      </Box>

      {/* Footer status */}
      <Box
        sx={{
          textAlign: 'center',
          py: 0.75,
          px: 2,
          borderTop: `1px solid ${isDark ? '#1e293b' : '#f1f5f9'}`,
          userSelect: 'none'
        }}
      >
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: isConnected ? '#10b981' : '#ef4444', display: 'inline-block' }}
          />
          <Typography sx={{ fontWeight: 600, fontSize: '0.65rem', color: isDark ? '#64748b' : '#94a3b8' }}>
            {isConnected ? 'Connected · Abbsium Chat' : 'Reconnecting...'}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default ChatSidebar;
