import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// material-ui
import { useTheme, useColorScheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';

// assets
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

const itemTranslations = {
  default: 'menu.dashboard',
  post: 'menu.post',
  'clippings-agent': 'menu.clippingsAgent',
  'social-networks': 'menu.socialNetworks',
  calendar: 'menu.calendar',
  chat: 'menu.chatCollapse',
  'chat-admin': 'menu.chatAdmin',
  'chat-ai': 'menu.chatAI',
  dashboard: 'menu.dashboard',
  users: 'menu.users',
  orders: 'menu.orders',
  dealers: 'menu.dealers',
  maintenance: 'menu.maintenance',
  'manage-inventory': 'menu.manageInventory',
  shipping: 'menu.shiping'
};

export default function NavItem({ item, level, isParents = false, setSelectedID }) {
  const theme = useTheme();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';
  const downMD = useMediaQuery(theme.breakpoints.down('md'));
  const ref = useRef(null);
  const { t } = useTranslation();

  const { pathname } = useLocation();

  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const isSelected = !!matchPath({ path: item?.link ? item.link : item.url, end: false }, pathname);

  const [hoverStatus, setHover] = useState(false);

  const compareSize = () => {
    const compare = ref.current && ref.current.scrollWidth > ref.current.clientWidth;
    setHover(compare);
  };

  useEffect(() => {
    compareSize();
    window.addEventListener('resize', compareSize);
    window.removeEventListener('resize', compareSize);
  }, []);

  const Icon = item?.icon;
  const itemIcon = item?.icon ? (
    <Icon stroke={1.5} size={drawerOpen ? '20px' : '24px'} style={{ ...(isParents && { fontSize: 20, stroke: '1.5' }) }} />
  ) : (
    <FiberManualRecordIcon sx={{ width: isSelected ? 8 : 6, height: isSelected ? 8 : 6 }} fontSize={level > 0 ? 'inherit' : 'medium'} />
  );

  let itemTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  const itemHandler = () => {
    if (downMD) handlerDrawerOpen(false);

    if (isParents && setSelectedID) {
      setSelectedID();
    }
  };

  return (
    <>
      <ListItemButton
        component={Link}
        to={item.url}
        target={itemTarget}
        disabled={item.disabled}
        disableRipple={!drawerOpen}
        selected={isSelected}
        onClick={() => itemHandler()}
          sx={{
            zIndex: 1201,
            borderRadius: 2,
            mb: 0.5,
            py: 1,
            px: 1.5,
            ...(drawerOpen && level !== 1 && { ml: `${level * 16}px` }),
            ...(!drawerOpen && { py: 0.5, px: 0, justifyContent: 'center', '&:hover': { bgcolor: 'transparent' } }),
            '&:hover': { bgcolor: 'action.hover' },
            '&.Mui-selected': { 
              bgcolor: 'transparent',
              '& .MuiTypography-root': { color: 'primary.main', fontWeight: 600 },
              '& .MuiListItemIcon-root': { color: 'primary.main' }
            },
            '&.Mui-selected:hover': { bgcolor: 'transparent' },
            ...(drawerOpen && level === 1 && {
              '&:hover': { bgcolor: 'action.hover' },
              '&.Mui-selected': { bgcolor: 'primary.light' },
              '&.Mui-selected:hover': { bgcolor: 'primary.light' }
            })
          }}
      >
        <ButtonBase aria-label="theme-icon" sx={{ borderRadius: 1.5 }} disableRipple={drawerOpen}>
          <ListItemIcon
            sx={{
              minWidth: level === 1 ? 36 : 18,
              color: isSelected ? 'primary.main' : 'text.primary',
              ...(!drawerOpen &&
                level === 1 && {
                  borderRadius: 1.5,
                  width: 44,
                  height: 44,
                  minWidth: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'transparent',
                  '&:hover': { bgcolor: 'action.hover' },
                  ...(isSelected && { bgcolor: 'primary.light' })
                })
            }}
          >
            {itemIcon}
          </ListItemIcon>
        </ButtonBase>

        {(drawerOpen || (!drawerOpen && level !== 1)) && (
          <Tooltip title={t(itemTranslations[item.id] || item.title)} disableHoverListener={!hoverStatus}>
            <ListItemText
              primary={
                <Typography
                  ref={ref}
                  variant="body1"
                  sx={{
                    color: isSelected ? 'primary.main' : 'text.primary',
                    fontWeight: isSelected ? 600 : 400,
                    fontSize: '0.875rem'
                  }}
                >
                  {t(itemTranslations[item.id] || item.title)}
                </Typography>
              }
              secondary={
                item.caption && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 400,
                      color: 'text.secondary',
                      lineHeight: 1.4,
                      mt: 0.25
                    }}
                  >
                    {item.caption}
                  </Typography>
                )
              }
            />
          </Tooltip>
        )}

        {drawerOpen && item.chip && (
          <Chip
            color={item.chip.color}
            variant={item.chip.variant}
            size={item.chip.size}
            label={item.chip.label}
            avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
          />
        )}
      </ListItemButton>
    </>
  );
}

NavItem.propTypes = { item: PropTypes.any, level: PropTypes.number, isParents: PropTypes.bool, setSelectedID: PropTypes.func };
