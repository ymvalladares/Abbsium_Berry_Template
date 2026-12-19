export default function OutlinedInput(theme, borderRadius) {
  return {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius,
          transition: 'all 0.2s ease',
          '& fieldset': {
            borderColor: theme.vars.palette.divider,
            borderWidth: 1,
            transition: 'border-color 0.2s ease'
          },
          '&:hover fieldset': {
            borderColor: theme.vars.palette.text.secondary
          },
          '&.Mui-focused fieldset': {
            borderColor: theme.vars.palette.primary.main,
            borderWidth: 2
          },
          '&.Mui-focused': {
            boxShadow: `0 0 0 3px ${theme.vars.palette.primary.light}`
          },
          '&.Mui-error fieldset': {
            borderColor: theme.vars.palette.error.main
          },
          '&.Mui-error.Mui-focused fieldset': {
            borderColor: theme.vars.palette.error.main,
            borderWidth: 2
          },
          '&.Mui-error.Mui-focused': {
            boxShadow: `0 0 0 3px ${theme.vars.palette.error.light}`
          },
          '&.Mui-disabled fieldset': {
            borderColor: theme.vars.palette.divider,
            bgcolor: theme.vars.palette.action.hover
          }
        },
        input: {
          padding: '12px 14px',
          fontSize: '0.875rem',
          '&::placeholder': {
            color: theme.vars.palette.text.secondary,
            opacity: 1
          }
        },
        inputSizeSmall: {
          padding: '8px 12px',
          fontSize: '0.8125rem'
        },
        adornedStart: {
          paddingLeft: 12,
          '& .MuiInputAdornment-root': {
            marginRight: 8
          }
        },
        adornedEnd: {
          paddingRight: 12,
          '& .MuiInputAdornment-root': {
            marginLeft: 8
          }
        }
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          fontWeight: 500,
          color: theme.vars.palette.text.secondary,
          '&.Mui-focused': {
            color: theme.vars.palette.primary.main
          },
          '&.Mui-error': {
            color: theme.vars.palette.error.main
          },
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.75)'
          }
        },
        sizeSmall: {
          fontSize: '0.8125rem',
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -7px) scale(0.75)'
          }
        }
      }
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: {
          color: theme.vars.palette.text.secondary,
          '& .MuiSvgIcon-root': {
            fontSize: '1.25rem'
          }
        }
      }
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: '0.75rem',
          marginTop: 4,
          marginLeft: 0
        }
      }
    }
  };
}
