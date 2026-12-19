export default function AppBar(theme) {
  return {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: theme.vars.palette.background.paper,
          borderBottom: 'none',
          boxShadow: 'none',
          borderRadius: 0,
          border: 'none'
        }
      }
    }
  };
}
