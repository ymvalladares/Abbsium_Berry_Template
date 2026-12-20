import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box, Avatar, Typography, IconButton, TextField,
  Badge, Paper, Fade,
  Tooltip, Skeleton,
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import {
  ArrowBack, Send, AttachFile, PhotoCamera, EmojiEmotions, Forum, Close,
  Call, Videocam, Info,
  KeyboardArrowDown, DoneAll,
} from '@mui/icons-material';
import MessageBubble from './MessageBubble';
import EmojiPicker from './EmojiPicker';
import { useChat } from '../../contexts/ChatContext';
import { useNotification } from 'contexts/NotificationContext';

const primaryColor = '#3b82f6';
const iconColor = '#475569';
const iconColorDark = '#9CA3AF';

const formatDateLabel = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (msgDate.getTime() === today.getTime()) return 'Today';
  if (msgDate.getTime() === yesterday.getTime()) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
};

const shouldShowDateSeparator = (current, previous) => {
  if (!previous) return true;
  const d1 = new Date(current.sentAt || current.timestamp);
  const d2 = new Date(previous.sentAt || previous.timestamp);
  return d1.toDateString() !== d2.toDateString();
};

const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const ChatWindow = ({ isMobile }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const notify = useNotification();

  const iconClr = isDark ? iconColorDark : iconColor;

  const {
    isAdmin, selectedChat, messages, isConnected,
    isLoading, sendMessage, deleteMessage, goBackToList,
    isOtherTyping, sendTypingIndicator, toggleReaction,
    saveDraft, getDraft, clearDraft, updateUnreadBadge,
    markMessagesAsRead,
  } = useChat();

  const [message, setMessage] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingDebounceRef = useRef(null);

  useEffect(() => {
    const draft = getDraft();
    setMessage(draft);
  }, [selectedChat]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!isMobile && selectedChat) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [selectedChat, isMobile]);

  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    setShowScrollBtn(!isNearBottom);

    if (isNearBottom) {
      updateUnreadBadge(0);
      const unreadMsgs = messages.filter((m) => !m.isSender && !m.isRead);
      if (unreadMsgs.length > 0) {
        markMessagesAsRead();
      }
    }
  }, [updateUnreadBadge, messages, markMessagesAsRead]);

  const scrollToBottom = () => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  };

  const handleSend = async () => {
    if (!message.trim() || !isConnected || !selectedChat) {
      if (!isConnected) notify.error('Unable to send message. Connection lost.', 'Send Failed');
      return;
    }
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
    }
    sendTypingIndicator();
    await sendMessage(message);
    setMessage('');
    setReplyTo(null);
    clearDraft();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMessageChange = (e) => {
    const value = e.target.value;
    setMessage(value);
    saveDraft(value);

    if (value.trim()) {
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
      }
      sendTypingIndicator();
      typingDebounceRef.current = setTimeout(() => {
        sendTypingIndicator();
      }, 2000);
    } else {
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
      }
      sendTypingIndicator();
    }
  };

  const handleReplyMessage = (msg) => {
    setReplyTo(msg);
    inputRef.current?.focus();
  };

  const handleDeleteMessage = (msg) => {
    deleteMessage(msg);
  };

  const clearReply = () => setReplyTo(null);

  const handleEmojiSelect = (emoji) => {
    const input = inputRef.current;
    if (input) {
      const start = input.selectionStart || message.length;
      const end = input.selectionEnd || message.length;
      const newMsg = message.slice(0, start) + emoji + message.slice(end);
      setMessage(newMsg);
      saveDraft(newMsg);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    } else {
      const newMsg = message + emoji;
      setMessage(newMsg);
      saveDraft(newMsg);
    }
  };

  const getReadReceiptInfo = useCallback(() => {
    if (!messages.length) return { allRead: false, lastReadTime: null, unreadCount: 0 };

    const sentMessages = messages.filter((m) => m.isSender);
    if (!sentMessages.length) return { allRead: false, lastReadTime: null, unreadCount: 0 };

    const readMessages = sentMessages.filter((m) => m.isRead);
    const unreadCount = sentMessages.length - readMessages.length;

    const lastReadMessage = readMessages.reduce((latest, msg) => {
      const msgTime = new Date(msg.sentAt || msg.timestamp).getTime();
      const latestTime = latest ? new Date(latest.sentAt || latest.timestamp).getTime() : 0;
      return msgTime > latestTime ? msg : latest;
    }, null);

    return {
      allRead: unreadCount === 0,
      lastReadTime: lastReadMessage ? formatTime(lastReadMessage.sentAt || lastReadMessage.timestamp) : null,
      unreadCount,
    };
  }, [messages]);

  const readReceiptInfo = getReadReceiptInfo();

  // ===== LOADING STATE =====
  if (isLoading) {
    return (
      <Paper elevation={0} sx={{
        flex: 1, display: 'flex', flexDirection: 'column',
        height: '100%', borderRadius: isMobile ? 0 : '0 24px 24px 0',
        border: isMobile ? 'none' : '1px solid',
        borderColor: isDark ? '#1e293b' : '#e2e8f0',
        borderLeft: 'none',
        boxShadow: 'none',
        overflow: 'hidden',
        bgcolor: isDark ? '#0f172a' : '#fff',
      }}>
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', gap: 2, borderBottom: '1px solid', borderColor: isDark ? '#1e293b' : '#e2e8f0' }}>
          <Skeleton variant="circular" width={40} height={40} />
          <Box>
            <Skeleton width={120} height={20} sx={{ mb: 0.5 }} />
            <Skeleton width={70} height={14} />
          </Box>
        </Box>
        <Box sx={{ flex: 1, px: 2, py: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Box key={i} sx={{
              display: 'flex',
              flexDirection: i % 3 === 0 ? 'row' : 'row-reverse',
              alignItems: 'flex-end',
              gap: 0.75,
            }}>
              <Skeleton variant="circular" width={28} height={28} />
              <Skeleton
                variant="rounded"
                width={i % 2 === 0 ? '55%' : '40%'}
                height={36 + (i % 3) * 10}
                sx={{ borderRadius: '18px' }}
              />
            </Box>
          ))}
        </Box>
        <Box sx={{ px: 3, py: 1.5, borderTop: '1px solid', borderColor: isDark ? '#1e293b' : '#e2e8f0', display: 'flex', gap: 1, alignItems: 'center' }}>
          <Skeleton variant="rounded" width="100%" height={44} sx={{ borderRadius: '24px' }} />
          <Skeleton variant="circular" width={40} height={40} />
        </Box>
      </Paper>
    );
  }

  // ===== NO CHAT SELECTED =====
  if (!selectedChat) {
    return (
      <Paper elevation={0} sx={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        height: '100%', borderRadius: isMobile ? 0 : '0 24px 24px 0',
        border: isMobile ? 'none' : '1px solid',
        borderColor: isDark ? '#1e293b' : '#e2e8f0',
        borderLeft: 'none',
        boxShadow: 'none',
        px: 4,
        bgcolor: isDark ? '#0f172a' : '#fff',
      }}>
        <Box sx={{ bgcolor: primaryColor, width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <Forum sx={{ color: '#fff', fontSize: 36 }} />
        </Box>
        <Typography sx={{ fontWeight: 700, color: isDark ? '#f1f5f9' : '#0f172a', fontSize: '1.2rem', mb: 1 }}>
          {isAdmin ? 'Select a conversation' : 'Start a conversation'}
        </Typography>
        <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', textAlign: 'center', maxWidth: 300, lineHeight: 1.6, fontSize: '0.9rem' }}>
          {isAdmin ? 'Choose a conversation from the sidebar to view and respond to messages' : 'Select an admin from the sidebar to get started with support'}
        </Typography>
      </Paper>
    );
  }

  // ===== MAIN CHAT VIEW =====
  return (
    <Paper elevation={0} sx={{
      flex: 1, display: 'flex', flexDirection: 'column',
      height: '100%', borderRadius: isMobile ? 0 : '0 24px 24px 0',
      overflow: 'hidden',
      border: isMobile ? 'none' : '1px solid',
      borderColor: isDark ? '#1e293b' : '#e2e8f0',
      borderLeft: 'none',
      boxShadow: 'none',
      position: 'relative',
      touchAction: 'manipulation',
      bgcolor: isDark ? '#0f172a' : '#fff',
    }}>
      {/* ===== HEADER ===== */}
      <Box sx={{
        px: { xs: 2, sm: 3 },
        py: { xs: 1.5, sm: 2 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: isDark ? '#0f172a' : '#fff',
        borderBottom: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
        minHeight: { xs: 64, sm: 72 },
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
          {isMobile && (
            <IconButton onClick={goBackToList}
              sx={{ color: iconClr, p: 0.75, borderRadius: '50%', '&:hover': { bgcolor: isDark ? '#1e293b' : '#f1f5f9' } }}>
              <ArrowBack sx={{ fontSize: 20 }} />
            </IconButton>
          )}

          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            sx={{
              '& .MuiBadge-badge': {
                bgcolor: selectedChat.isOnline ? '#10b981' : isDark ? '#4B5563' : '#cbd5e1',
                width: 10, height: 10, borderRadius: '50%',
                border: isDark ? '2.5px solid #0f172a' : '2.5px solid #fff',
              },
            }}
          >
            <Avatar
              src={selectedChat.avatar}
              sx={{
                width: 40, height: 40,
                bgcolor: primaryColor,
                color: '#fff',
                fontWeight: 600, fontSize: '0.9rem',
              }}
            >
              {(selectedChat.userName || 'U')[0]?.toUpperCase()}
            </Avatar>
          </Badge>

          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, color: isDark ? '#f1f5f9' : '#0f172a', fontSize: '0.95rem', lineHeight: 1.2 }}>
              {selectedChat.userName || 'User'}
            </Typography>
            <Typography variant="caption" sx={{
              color: selectedChat.isOnline ? '#10b981' : isDark ? '#64748b' : '#94a3b8',
              fontSize: '0.75rem', fontWeight: 400,
            }}>
              {isOtherTyping ? 'typing...' : selectedChat.isOnline ? 'Active Now' : 'Offline'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          <Tooltip title="Audio call">
            <IconButton
              sx={{ color: '#3b82f6', p: 0.5, '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' } }}
            >
              <Call sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Video call">
            <IconButton
              sx={{ color: '#3b82f6', p: 0.5, '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' } }}
            >
              <Videocam sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Info">
            <IconButton
              sx={{ color: '#3b82f6', p: 0.5, '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' } }}
            >
              <Info sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ===== MESSAGES AREA ===== */}
      <Box
        ref={messagesContainerRef}
        onScroll={handleScroll}
        sx={{
          flex: 1, overflowY: 'auto', px: { xs: 1.5, sm: 3 }, py: 2,
          bgcolor: isDark ? '#0f172a' : '#fff',
          position: 'relative',
          '&::-webkit-scrollbar': { width: '6px' },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: isDark ? '#374151' : '#e2e8f0', borderRadius: '3px', '&:hover': { bgcolor: isDark ? '#4B5563' : '#cbd5e1' } },
        }}
      >
        {messages.length === 0 ? (
          <Box sx={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            py: 8, px: 3,
          }}>
            <Box sx={{ bgcolor: primaryColor, width: 64, height: 64, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Forum sx={{ color: '#fff', fontSize: 28 }} />
            </Box>
            <Typography sx={{ color: isDark ? '#f1f5f9' : '#0f172a', fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>
              No messages yet
            </Typography>
            <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.85rem', textAlign: 'center', maxWidth: 240, lineHeight: 1.6 }}>
              Send the first message to start the conversation
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <Box key={msg.id || msg.tempId || idx} data-msg-id={idx}>
                {shouldShowDateSeparator(msg, messages[idx - 1]) && (
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    my: 2,
                    gap: 1.5,
                  }}>
                    <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? '#1e293b' : '#e2e8f0' }} />
                    <Typography variant="caption" sx={{
                      color: isDark ? '#64748b' : '#94a3b8',
                      fontWeight: 500,
                      fontSize: '0.75rem',
                      whiteSpace: 'nowrap',
                    }}>
                      {formatDateLabel(msg.sentAt || msg.timestamp)}
                    </Typography>
                    <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? '#1e293b' : '#e2e8f0' }} />
                  </Box>
                )}
                <MessageBubble
                  message={msg}
                  isAdmin={isAdmin}
                  onReply={handleReplyMessage}
                  onDelete={handleDeleteMessage}
                  onToggleReaction={toggleReaction}
                />
              </Box>
            ))}

            {readReceiptInfo.lastReadTime && (
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                my: 1.5,
                gap: 0.5,
              }}>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? '#1e293b' : '#e2e8f0' }} />
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.5,
                  py: 0.4,
                  borderRadius: '10px',
                  bgcolor: isDark ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.06)',
                  border: `1px solid ${isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.12)'}`,
                }}>
                  <DoneAll sx={{ fontSize: 13, color: '#10b981' }} />
                  <Typography variant="caption" sx={{
                    color: '#10b981',
                    fontWeight: 600,
                    fontSize: '0.72rem',
                    whiteSpace: 'nowrap',
                  }}>
                    All read · {readReceiptInfo.lastReadTime}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? '#1e293b' : '#e2e8f0' }} />
              </Box>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* ===== INPUT AREA ===== */}
      <Box sx={{
        px: { xs: 1.5, sm: 3 },
        py: { xs: 1, sm: 1.5 },
        bgcolor: isDark ? '#0f172a' : '#fff',
        borderTop: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
      }}>
        {replyTo && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1,
            mb: 1, px: 1.5, py: 1,
            bgcolor: isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.06)',
            borderRadius: '14px',
            borderLeft: `3px solid ${primaryColor}`,
            border: `1px solid ${isDark ? 'rgba(59,130,246,0.2)' : 'rgba(59,130,246,0.14)'}`,
            borderLeftWidth: '3px',
          }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: primaryColor, fontWeight: 600, fontSize: '0.7rem' }}>
                Replying to {replyTo.senderName || 'User'}
              </Typography>
              <Typography variant="body2" sx={{
                color: isDark ? '#94a3b8' : '#64748b', fontSize: '0.8rem',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', mt: 0.15,
              }}>
                {(replyTo.content || replyTo.text || '').substring(0, 80)}
              </Typography>
            </Box>
            <IconButton size="small" onClick={clearReply} sx={{ color: 'text.secondary', p: 0.5, borderRadius: '50%', '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' } }}>
              <Close sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        )}

        {/* DESKTOP: icons on left, input in center, emoji+send on right */}
        <Box sx={{
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          gap: 0.75,
        }}>
          {/* Left icons - bold and prominent */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.25,
            flexShrink: 0,
          }}>
            <Tooltip title="Attach file">
              <IconButton sx={{
                color: '#3b82f6',
                p: 0.5,
                '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' },
              }}>
                <AttachFile sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Send photo">
              <IconButton sx={{
                color: '#3b82f6',
                p: 0.5,
                '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' },
              }}>
                <PhotoCamera sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Stickers">
              <IconButton onClick={(e) => setEmojiAnchor(e.currentTarget)} sx={{
                color: '#3b82f6',
                p: 0.5,
                '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' },
              }}>
                <EmojiEmotions sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Input field */}
          <Box sx={{
            flex: '1 1 0',
            minWidth: 0,
          }}>
            <TextField
              fullWidth
              placeholder="Type your message..."
              value={message}
              onChange={handleMessageChange}
              onKeyDown={handleKeyPress}
              disabled={!isConnected}
              inputRef={inputRef}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'transparent',
                  fontSize: '0.875rem',
                  borderRadius: '24px',
                  border: `1px solid ${isDark ? '#334155' : '#E2E2E2'}`,
                  '& fieldset': { display: 'none' },
                  '&:hover': { borderColor: '#3b82f6' },
                  '&.Mui-focused': { borderColor: '#3b82f6' },
                  '&:disabled': { opacity: 0.6 },
                },
                '& .MuiInputBase-input': {
                  color: isDark ? '#f1f5f9' : '#0f172a',
                  py: '8px',
                  px: '14px',
                  '&::placeholder': { color: isDark ? '#475569' : '#94a3b8', opacity: 1 },
                },
              }}
            />
          </Box>

          {/* Right: send button only */}
          <Box sx={{
            flexShrink: 0,
          }}>
            <IconButton
              onClick={handleSend}
              disabled={!isConnected || !message.trim()}
              sx={{
                bgcolor: message.trim() ? '#3b82f6' : 'transparent',
                color: message.trim() ? '#fff' : '#C0C0C0',
                p: 0.5,
                transition: 'all 0.2s ease',
                '&:hover': message.trim() ? { bgcolor: '#2563eb' } : {},
                '&:disabled': {
                  bgcolor: 'transparent',
                  color: '#C0C0C0',
                },
              }}
            >
              <Send sx={{ fontSize: 22 }} />
            </IconButton>
          </Box>
        </Box>

        {/* MOBILE: compact layout */}
        <Box sx={{
          display: { xs: 'flex', sm: 'none' },
          alignItems: 'center',
          gap: 0.5,
        }}>
          <IconButton sx={{
            color: '#3b82f6',
            p: 0.5,
            '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' },
          }}>
            <AttachFile sx={{ fontSize: 20 }} />
          </IconButton>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TextField
              fullWidth
              placeholder="Type your message..."
              value={message}
              onChange={handleMessageChange}
              onKeyDown={handleKeyPress}
              disabled={!isConnected}
              inputRef={inputRef}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'transparent',
                  fontSize: '0.875rem',
                  borderRadius: '24px',
                  border: `1px solid ${isDark ? '#334155' : '#E2E2E2'}`,
                  '& fieldset': { display: 'none' },
                  '&:hover': { borderColor: '#3b82f6' },
                  '&.Mui-focused': { borderColor: '#3b82f6' },
                  '&:disabled': { opacity: 0.6 },
                },
                '& .MuiInputBase-input': {
                  color: isDark ? '#f1f5f9' : '#0f172a',
                  py: '8px',
                  px: '12px',
                  '&::placeholder': { color: isDark ? '#475569' : '#94a3b8', opacity: 1 },
                },
              }}
            />
          </Box>

          <IconButton
            onClick={handleSend}
            disabled={!isConnected || !message.trim()}
            sx={{
              bgcolor: message.trim() ? '#3b82f6' : 'transparent',
              color: message.trim() ? '#fff' : '#C0C0C0',
              p: 0.5,
              '&:disabled': { bgcolor: 'transparent', color: '#C0C0C0' },
            }}
          >
            <Send sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      </Box>

      {/* ===== SCROLL TO BOTTOM BUTTON ===== */}
      <Fade in={showScrollBtn}>
        <IconButton
          onClick={scrollToBottom}
          size="small"
          sx={{
            position: 'absolute',
            bottom: { xs: 80, sm: 90 },
            right: { xs: 16, sm: 24 },
            bgcolor: isDark ? '#1e293b' : '#fff',
            border: '1px solid', borderColor: isDark ? '#374151' : '#e2e8f0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            width: 36, height: 36,
            borderRadius: '50%',
            '&:hover': { bgcolor: isDark ? '#334155' : '#f1f5f9' },
            zIndex: 10,
          }}
        >
          <KeyboardArrowDown sx={{ fontSize: 20 }} />
        </IconButton>
      </Fade>

      <EmojiPicker anchorEl={emojiAnchor} onClose={() => setEmojiAnchor(null)} onEmojiSelect={handleEmojiSelect} />
    </Paper>
  );
};

export default ChatWindow;
