import { useState } from 'react';
import { Box, Avatar, Typography, IconButton, Menu, MenuItem, Fade, Tooltip, Popover } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  MoreVert, Done, DoneAll, ContentCopy, Reply,
  DeleteOutline, EmojiEmotions,
} from '@mui/icons-material';
import CircularProgress from '@mui/material/CircularProgress';
import { showSnackbar } from '../../utils/snackbarNotif';

const primaryColor = '#3b82f6';
const bubbleColor = '#5B8DEF';
const bubbleColorHover = '#4A7DE0';
const receivedBg = '#E8EEF2';
const greyBorder = '#e2e8f0';
const greyText = '#64748b';

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

const MessageBubble = ({ message, isAdmin, onReply, onDelete, onToggleReaction }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const textClr = isDark ? '#F1F5F9' : '#0f172a';
  const iconClr = isDark ? '#9CA3AF' : '#475569';
  const [anchorEl, setAnchorEl] = useState(null);
  const [reactionAnchor, setReactionAnchor] = useState(null);
  const isMine = message.isSender === true;
  const isPending = message.isPending === true;

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatFullDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit', second: '2-digit',
    });
  };

  const handleMenuOpen = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCopy = async () => {
    handleMenuClose();
    try {
      await navigator.clipboard.writeText(message.content || message.text || '');
      showSnackbar('Copied to clipboard', 'success');
    } catch {
      showSnackbar('Failed to copy', 'error');
    }
  };

  const handleReply = () => {
    handleMenuClose();
    if (onReply) onReply(message);
  };

  const handleDelete = () => {
    handleMenuClose();
    if (onDelete) onDelete(message);
  };

  const handleReactionClick = (event) => {
    event.stopPropagation();
    setReactionAnchor(event.currentTarget);
  };

  const handleReactionClose = () => {
    setReactionAnchor(null);
  };

  const handleReaction = (emoji) => {
    const messageId = message.id || message.messageId || message.tempId;
    if (onToggleReaction && messageId) {
      onToggleReaction(messageId, emoji);
    }
    handleReactionClose();
  };

  const getReadStatusIcon = () => {
    if (isPending) {
      return <CircularProgress size={10} thickness={5} sx={{ color: 'rgba(255,255,255,0.6)' }} />;
    }
    
    if (message.isRead) {
      return (
        <Tooltip title={`Read at ${formatTime(message.readAt || message.sentAt)}`} arrow>
          <DoneAll sx={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }} />
        </Tooltip>
      );
    }
    
    return (
      <Tooltip title="Delivered" arrow>
        <Done sx={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }} />
      </Tooltip>
    );
  };

  const reactions = message.reactions || {};
  const hasReactions = Object.keys(reactions).length > 0;

  return (
    <Box
      data-message-element="true"
      sx={{
        display: 'flex',
        flexDirection: isMine ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        mb: 1.5,
        px: 1,
        gap: 0.75,
        position: 'relative',
        opacity: isPending ? 0.6 : 1,
        transition: 'opacity 0.3s ease',
        '&:hover .msg-actions': { opacity: 1, transform: 'scale(1)' },
        '&:hover .reaction-btn': { opacity: 1, transform: 'scale(1)' },
      }}
    >
      <Avatar
        src={message.avatar}
        alt={message.senderName}
        sx={{
          width: 30,
          height: 30,
          bgcolor: primaryColor,
          color: '#fff',
          fontSize: '0.72rem',
          fontWeight: 600,
          flexShrink: 0,
          ...(isMine && { visibility: 'hidden' }),
        }}
      >
        {(message.senderName || 'U')[0]?.toUpperCase()}
      </Avatar>

      <Box sx={{
        maxWidth: { xs: '80%', sm: '62%', md: '52%' },
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: isMine ? 'flex-end' : 'flex-start',
        overflow: 'hidden',
      }}>
        {/* Message bubble */}
        <Box
          sx={{
            position: 'relative',
            background: isMine ? bubbleColor : (isDark ? '#2a3548' : receivedBg),
            color: isMine ? '#fff' : textClr,
            px: 1.75,
            py: 1,
            borderRadius: isMine ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            overflow: 'hidden',
            maxWidth: '100%',
          }}
        >
          <Typography sx={{
            fontSize: '0.9rem',
            lineHeight: 1.5,
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            fontWeight: 400,
            letterSpacing: '0.01em',
          }}>
            {message.content || message.text}
          </Typography>
        </Box>

        {/* Reactions */}
        {hasReactions && (
          <Box sx={{
            display: 'flex',
            gap: 0.5,
            mt: 0.5,
            px: 0.5,
            flexWrap: 'wrap',
            flexDirection: isMine ? 'row-reverse' : 'row',
          }}>
            {Object.entries(reactions).map(([emoji, users]) => (
              <Box
                key={emoji}
                onClick={() => handleReaction(emoji)}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.3,
                  px: 0.9,
                  py: 0.25,
                  borderRadius: '12px',
                  bgcolor: users.some((u) => u.userId === 'me') ? 'rgba(59,130,246,0.12)' : (isDark ? '#1e293b' : '#fff'),
                  border: `1px solid ${greyBorder}`,
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
              >
                <Typography sx={{ fontSize: '0.8rem' }}>{emoji}</Typography>
                <Typography sx={{ fontSize: '0.65rem', color: greyText, fontWeight: 500 }}>
                  {users.length}
                </Typography>
              </Box>
            ))}
          </Box>
        )}

        {/* Timestamp */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.4,
          mt: 0.4,
          px: 0.5,
        }}>
          <Typography sx={{
            color: isDark ? '#64748b' : '#9CA3AF',
            fontSize: '0.68rem',
            fontWeight: 400,
            lineHeight: 1,
          }}>
            {formatTime(message.sentAt || message.timestamp)}
          </Typography>

          {isMine && getReadStatusIcon()}
        </Box>
      </Box>

      {/* Reaction button */}
      <IconButton
        size="small"
        onClick={handleReactionClick}
        className="reaction-btn"
        sx={{
          position: 'absolute',
          top: '50%',
          transform: 'translateY(-50%) scale(0.8)',
          right: isMine ? 'auto' : -8,
          left: isMine ? -8 : 'auto',
          bgcolor: isDark ? '#1e293b' : '#fff',
          border: `1px solid ${greyBorder}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          opacity: 0,
          transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
          width: 26,
          height: 26,
          zIndex: 2,
          '&:hover': { bgcolor: 'rgba(179,157,219,0.1)', color: bubbleColor, transform: 'translateY(-50%) scale(1)' },
        }}
      >
        <EmojiEmotions sx={{ fontSize: 13 }} />
      </IconButton>

      {/* Actions menu button */}
      <IconButton
        size="small"
        onClick={handleMenuOpen}
        className="msg-actions"
        sx={{
          position: 'absolute',
          top: '50%',
          transform: 'translateY(-50%) scale(0.8)',
          left: isMine ? 'auto' : -8,
          right: isMine ? -8 : 'auto',
          bgcolor: isDark ? '#1e293b' : '#fff',
          border: `1px solid ${greyBorder}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          opacity: 0,
          transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
          width: 26,
          height: 26,
          zIndex: 2,
          '&:hover': { bgcolor: isDark ? '#334155' : '#f5f5f5', transform: 'translateY(-50%) scale(1)' },
        }}
      >
        <MoreVert sx={{ fontSize: 14, color: iconClr }} />
      </IconButton>

      {/* Context menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        TransitionComponent={Fade}
        transitionDuration={200}
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            minWidth: 150,
            border: `1px solid ${greyBorder}`,
            boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.3)' : '0 4px 16px rgba(0,0,0,0.08)',
            bgcolor: isDark ? '#1e293b' : '#fff',
            '& .MuiMenuItem-root': {
              fontSize: '0.85rem',
              py: 1,
              gap: 1.2,
              transition: 'all 0.15s ease',
            },
          },
        }}
      >
        <MenuItem onClick={handleCopy}>
          <ContentCopy sx={{ fontSize: 15, color: iconClr }} /> Copy
        </MenuItem>
        <MenuItem onClick={handleReply}>
          <Reply sx={{ fontSize: 15, color: iconClr }} /> Reply
        </MenuItem>
        {isMine && (
          <MenuItem onClick={handleDelete} sx={{ color: '#ef4444' }}>
            <DeleteOutline sx={{ fontSize: 15 }} /> Delete
          </MenuItem>
        )}
      </Menu>

      {/* Reactions picker */}
      <Popover
        open={Boolean(reactionAnchor)}
        anchorEl={reactionAnchor}
        onClose={handleReactionClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            p: 0.75,
            boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.12)',
            border: `1px solid ${greyBorder}`,
            bgcolor: isDark ? '#1e293b' : '#fff',
          },
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.25 }}>
          {QUICK_REACTIONS.map((emoji) => (
            <IconButton
              key={emoji}
              onClick={() => handleReaction(emoji)}
              sx={{
                width: 36,
                height: 36,
                fontSize: '1.2rem',
                '&:hover': { bgcolor: 'rgba(179,157,219,0.1)', transform: 'scale(1.25)' },
                transition: 'transform 0.15s ease',
              }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Box>
  );
};

export default MessageBubble;
