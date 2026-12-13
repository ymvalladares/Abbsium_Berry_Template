import { keyframes } from '@mui/material/styles';
import Box from '@mui/material/Box';

const shimmer = keyframes`
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
`;

export default function Loader() {
  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1301,
        height: 3,
        background: (theme) => `linear-gradient(90deg, transparent 0%, ${theme.palette.primary.main} 50%, transparent 100%)`,
        animation: `${shimmer} 1.8s ease-in-out infinite`,
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '100%',
          background: (theme) =>
            `linear-gradient(90deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.light} 100%)`,
          animation: `${pulse} 1.8s ease-in-out infinite`,
          filter: 'blur(0.5px)',
          boxShadow: (theme) => `0 0 8px ${theme.palette.primary.main}40, 0 0 16px ${theme.palette.primary.main}20`
        }
      }}
    />
  );
}
