export default function Drawer() {
  return {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          border: 'none'
        }
      }
    }
  };
}
