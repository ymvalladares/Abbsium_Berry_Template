// ==============================|| OVERRIDES - BUTTON ||============================== //

export default function Button(theme, borderRadius) {
  return {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius,
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          padding: '8px 16px',
          boxShadow: 'none',
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: theme.shadows[2],
            transform: 'translateY(-1px)'
          },
          '&:active': {
            transform: 'translateY(0)'
          },
          '&.Mui-disabled': {
            color: theme.vars.palette.grey[400]
          }
        },
        contained: {
          '&:hover': {
            boxShadow: theme.shadows[4]
          }
        },
        outlined: {
          borderColor: theme.vars.palette.divider,
          '&:hover': {
            borderColor: theme.vars.palette.primary.main,
            bgcolor: theme.vars.palette.primary.light
          }
        },
        sizeSmall: {
          padding: '6px 12px',
          fontSize: '0.8125rem'
        },
        sizeLarge: {
          padding: '10px 20px',
          fontSize: '0.9375rem'
        },
        startIcon: {
          marginRight: 8,
          '& > *:nth-of-type(1)': {
            fontSize: 'inherit'
          }
        },
        endIcon: {
          marginLeft: 8,
          '& > *:nth-of-type(1)': {
            fontSize: 'inherit'
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius,
          padding: 8,
          transition: 'all 0.2s ease',
          '&:hover': {
            bgcolor: theme.vars.palette.action.hover
          }
        },
        sizeSmall: {
          padding: 6,
          '& .MuiSvgIcon-root': {
            fontSize: '1.125rem'
          }
        }
      }
    }
  };
}
