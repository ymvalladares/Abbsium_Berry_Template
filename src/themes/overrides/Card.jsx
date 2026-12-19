export default function Card(theme, borderRadius) {
  return {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius,
          border: `1px solid ${theme.vars.palette.divider}`,
          boxShadow: 'none',
          background: theme.vars.palette.background.paper,
          overflow: 'hidden',
          transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
          '&:hover': {
            boxShadow: theme.shadows[2]
          }
        }
      }
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: '16px 24px',
          '& .MuiCardHeader-title': {
            fontWeight: 600,
            fontSize: '1rem'
          },
          '& .MuiCardHeader-subheader': {
            fontSize: '0.8125rem',
            color: theme.vars.palette.text.secondary
          }
        }
      }
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 24,
          '&:last-child': {
            paddingBottom: 24
          }
        }
      }
    },
    MuiCardActions: {
      styleOverrides: {
        root: {
          padding: '12px 24px',
          justifyContent: 'flex-end',
          '& > * + *': {
            marginLeft: 8
          }
        }
      }
    }
  };
}
