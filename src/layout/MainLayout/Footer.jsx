import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function Footer() {
  return (
    <Stack 
      direction="row" 
      sx={{ 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        pt: 3, 
        mt: 'auto',
        borderTop: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Typography variant="caption" color="text.secondary">
        &copy; All rights reserved{' '}
        <Typography 
          component={Link} 
          href="https://abbsium.com" 
          underline="hover" 
          target="_blank" 
          variant="caption"
          sx={{ color: 'primary.main', fontWeight: 500 }}
        >
          Abbsium
        </Typography>
      </Typography>
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
        <Link 
          component={RouterLink} 
          underline="hover" 
          variant="caption" 
          color="text.secondary"
          sx={{ '&:hover': { color: 'primary.main' } }}
        >
          Twitter
        </Link>
        <Link 
          component={RouterLink} 
          underline="hover" 
          variant="caption" 
          color="text.secondary"
          sx={{ '&:hover': { color: 'primary.main' } }}
        >
          Discord
        </Link>
      </Stack>
    </Stack>
  );
}
