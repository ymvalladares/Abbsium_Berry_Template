import { Box, Typography, Stack, Breadcrumbs as MuiBreadcrumbs, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

function Breadcrumbs({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <MuiBreadcrumbs
      separator={<NavigateNextIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
      sx={{ mb: 1.5 }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return isLast || !item.href ? (
          <Typography key={index} variant="caption" color="text.secondary" fontWeight={500}>
            {item.title}
          </Typography>
        ) : (
          <Link
            key={index}
            component={RouterLink}
            to={item.href}
            underline="hover"
            variant="caption"
            color="text.secondary"
            fontWeight={500}
            sx={{ '&:hover': { color: 'primary.main' } }}
          >
            {item.title}
          </Link>
        );
      })}
    </MuiBreadcrumbs>
  );
}

export default function PageHeader({
  title,
  subtitle,
  icon,
  action,
  breadcrumbs,
  sx = {}
}) {
  return (
    <Box sx={{ mb: 3, ...sx }}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        justifyContent="space-between" 
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: 'primary.light',
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main',
                flexShrink: 0
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>

        {action && (
          <Box sx={{ flexShrink: 0 }}>
            {action}
          </Box>
        )}
      </Stack>
    </Box>
  );
}
