export default function Paper(theme, borderRadius) {
  return {
    MuiPaper: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius,
          border: `1px solid ${theme.vars.palette.divider}`,
          transition: 'box-shadow 0.2s ease'
        },
        outlined: {
          borderColor: theme.vars.palette.divider,
          '&:hover': {
            borderColor: theme.vars.palette.divider
          }
        }
      }
    }
  };
}
