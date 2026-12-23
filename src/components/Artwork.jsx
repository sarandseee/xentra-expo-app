import { SvgXml } from 'react-native-svg';
import { icons } from '../data/icons';
import attendance from '../../assets/artwork/attendnace_illustration';
import leave from '../../assets/artwork/leave_illustration';
import claims from '../../assets/artwork/claims_illustration';
import payslip from '../../assets/artwork/Payslip_illustration';
import black from '../../assets/artwork/black';
import green from '../../assets/artwork/green';
import purple from '../../assets/artwork/purple';
import bank from '../../assets/artwork/dbs_bank_card';
import radius from '../../assets/artwork/out_of_radius_illustration';
import location from '../../assets/artwork/turn_on_location_illustration';
const artwork = {
  attendance,
  leave,
  claims,
  payslip,
  black,
  green,
  purple,
  bank,
  radius,
  location,
};
export function Icon({ name, size = 22, color }) {
  const xml = color
    ? icons[name].replace(/(fill|stroke)="(?!none|url\()[^"]*"/g, '$1="' + color + '"')
    : icons[name];
  return <SvgXml xml={xml} width={size} height={size} />;
}
export function Logo({ width = 147 }) {
  return <SvgXml xml={icons.xentra_full_logo} width={width} height={(width * 37) / 147} />;
}
export function Artwork({ name, width = '100%', height = 150 }) {
  return (
    <SvgXml
      xml={artwork[name]}
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid slice"
    />
  );
}
