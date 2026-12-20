import { useMediaQuery, useTheme, Box } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { ChatProvider, useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import ChatSidebar from './ChatSidebar';
import ChatWindow from './ChatWindow';

const ChatLayout = () => {
  const theme = useTheme();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { showChatList } = useChat();

  const showSidebar = !isMobile || showChatList;
  const showWindow = !isMobile || !showChatList;

  return (
    <Box sx={{
      height: { xs: '100dvh', sm: 'calc(100vh - 175px)' },
      display: 'flex',
      p: { xs: 0, sm: 2 },
      overflow: 'hidden',
      width: '100%',
      mx: 'auto',
    }}>
      <Box sx={{ width: '100%', height: '100%', display: 'flex', gap: 0, borderRadius: { xs: 0, sm: '16px' }, overflow: 'hidden' }}>
        {showSidebar && <ChatSidebar isMobile={isMobile} />}
        {showWindow && <ChatWindow isMobile={isMobile} />}
      </Box>
    </Box>
  );
};

const ChatApp = () => {
  const { isAdmin, isAuthenticated } = useAuth();

  return (
    <ChatProvider isAdmin={isAdmin} isAuthenticated={isAuthenticated}>
      <ChatLayout />
    </ChatProvider>
  );
};

export default ChatApp;
