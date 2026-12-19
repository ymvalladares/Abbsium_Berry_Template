// third party
import { merge } from 'lodash-es';

// project imports
import Alert from './Alert';
import AppBar from './AppBar';
import Avatar from './Avatar';
import Button from './Button';
import Card from './Card';
import CardActions from './CardActions';
import CardContent from './CardContent';
import CardHeader from './CardHeader';
import Checkbox from './Checkbox';
import Chip from './Chip';
import CssBaseline from './CssBaseline';
import DataGrid from './DataGrid';
import DatePicker from './DatePicker';
import Divider from './Divider';
import DateTimePickerToolbar from './DateTimePickerToolbar';
import Dialog from './Dialog';
import DialogTitle from './DialogTitle';
import Drawer from './Drawer';
import InputBase from './InputBase';
import ListItemButton from './ListItemButton';
import ListItemIcon from './ListItemIcon';
import ListItemText from './ListItemText';
import OutlinedInput from './OutlinedInput';
import Paper from './Paper';
import Select from './Select';
import Slider from './Slider';
import TableCell from './TableCell';
import Tabs from './Tabs';
import Typography from './Typography';

// ===============================||  OVERRIDES - MAIN  ||=============================== //

export default function ComponentsOverrides(theme, borderRadius, outlinedFilled) {
  return merge(
    Alert(theme),
    AppBar(theme),
    Avatar(theme),
    Button(theme, borderRadius),
    Card(theme, borderRadius),
    CardActions,
    CardContent(),
    CardHeader(theme),
    Checkbox(),
    Chip(theme, borderRadius),
    CssBaseline(),
    DataGrid(theme),
    DatePicker(),
    DateTimePickerToolbar(),
    Dialog(),
    DialogTitle(),
    Divider(theme),
    Drawer(),
    InputBase(theme),
    ListItemButton(theme),
    ListItemIcon(theme),
    ListItemText(theme),
    OutlinedInput(theme, borderRadius),
    Paper(theme, borderRadius),
    Select(),
    Slider(theme),
    TableCell(theme),
    Tabs(theme),
    Typography(theme)
  );
}
