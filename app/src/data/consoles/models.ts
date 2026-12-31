import type { ConsoleModel } from '../schema';

export const UNKNOWN_CONSOLE_ID = 'unknown';

export const consoleModels: ConsoleModel[] = [
  { id: UNKNOWN_CONSOLE_ID, manufacturer: 'Unknown', model: 'Unknown / other console', interface: 'Any', aliases: ['other', 'not listed'], availablePackIds: [], notes: 'General guidance only.' },
  // PreSonus
  { id: 'presonus-sl32r', manufacturer: 'PreSonus', model: 'StudioLive 32R', interface: 'UC Surface (remote control app)', aliases: ['32r', 'studiolive 32r', 'series iii rack'], availablePackIds: ['presonus-sl3-rack'], notes: 'Rack mixer — controlled from UC Surface on a computer or tablet.' },
  { id: 'presonus-sl16r', manufacturer: 'PreSonus', model: 'StudioLive 16R', interface: 'UC Surface (remote control app)', aliases: ['16r', 'studiolive 16r'], availablePackIds: ['presonus-sl3-rack'] },
  { id: 'presonus-sl3-console', manufacturer: 'PreSonus', model: 'StudioLive Series III console (16/24/32/64S)', interface: 'Physical surface', aliases: ['series iii', '32sx', '64s', '24'], availablePackIds: [] },
  // Midas / Behringer
  { id: 'midas-m32', manufacturer: 'Midas', model: 'M32 / M32 LIVE', interface: 'Physical surface', aliases: ['m32', 'm32 live'], availablePackIds: ['midas-m32'], firmwareRange: 'Manual does not state a firmware version' },
  { id: 'midas-m32r', manufacturer: 'Midas', model: 'M32R', interface: 'Physical surface', aliases: ['m32r', 'm32r live'], availablePackIds: [], notes: 'Compact surface; the M32 User Manual covers the M32 surface only, so steps are not carried across.' },
  { id: 'midas-hd96', manufacturer: 'Midas', model: 'HD96-24', interface: 'Physical surface', aliases: ['hd96', 'heritage'], availablePackIds: [] },
  { id: 'behringer-x32', manufacturer: 'Behringer', model: 'X32', interface: 'Physical surface', aliases: ['x32', 'x32 compact', 'x32 producer'], availablePackIds: [], notes: 'Similar platform to M32 but steps are not inferred across models until checked against the X32 manual.' },
  { id: 'behringer-wing', manufacturer: 'Behringer', model: 'WING', interface: 'Physical surface', aliases: ['wing'], availablePackIds: [] },
  { id: 'behringer-wing-compact', manufacturer: 'Behringer', model: 'WING Compact', interface: 'Physical surface', aliases: ['wing compact'], availablePackIds: [] },
  // Yamaha
  { id: 'yamaha-cl5', manufacturer: 'Yamaha', model: 'CL5', interface: 'Physical surface', aliases: ['cl5', 'cl'], availablePackIds: ['yamaha-cl'] },
  { id: 'yamaha-cl3', manufacturer: 'Yamaha', model: 'CL3', interface: 'Physical surface', aliases: ['cl3'], availablePackIds: ['yamaha-cl'] },
  { id: 'yamaha-cl1', manufacturer: 'Yamaha', model: 'CL1', interface: 'Physical surface', aliases: ['cl1'], availablePackIds: ['yamaha-cl'] },
  { id: 'yamaha-ql5', manufacturer: 'Yamaha', model: 'QL5', interface: 'Physical surface', aliases: ['ql5', 'ql'], availablePackIds: [] },
  { id: 'yamaha-ql1', manufacturer: 'Yamaha', model: 'QL1', interface: 'Physical surface', aliases: ['ql1'], availablePackIds: [] },
  { id: 'yamaha-dm7', manufacturer: 'Yamaha', model: 'DM7', interface: 'Physical surface', aliases: ['dm7'], availablePackIds: [] },
  { id: 'yamaha-dm3', manufacturer: 'Yamaha', model: 'DM3', interface: 'Physical surface', aliases: ['dm3'], availablePackIds: [] },
  { id: 'yamaha-rivage', manufacturer: 'Yamaha', model: 'RIVAGE PM series', interface: 'Physical surface', aliases: ['rivage', 'pm10', 'pm7', 'pm5', 'pm3'], availablePackIds: [] },
  // Allen & Heath
  { id: 'ah-dlive', manufacturer: 'Allen & Heath', model: 'dLive', interface: 'Physical surface', aliases: ['dlive', 's5000', 's7000', 'c3500'], availablePackIds: [] },
  { id: 'ah-avantis', manufacturer: 'Allen & Heath', model: 'Avantis', interface: 'Physical surface', aliases: ['avantis'], availablePackIds: [] },
  { id: 'ah-sq', manufacturer: 'Allen & Heath', model: 'SQ series', interface: 'Physical surface', aliases: ['sq5', 'sq6', 'sq7', 'sq'], availablePackIds: [] },
  { id: 'ah-qu', manufacturer: 'Allen & Heath', model: 'Qu series', interface: 'Physical surface', aliases: ['qu16', 'qu24', 'qu32', 'qu'], availablePackIds: [] },
  { id: 'ah-cq', manufacturer: 'Allen & Heath', model: 'CQ series', interface: 'Physical surface / app', aliases: ['cq12t', 'cq18t', 'cq20b', 'cq'], availablePackIds: [] },
  // DiGiCo
  { id: 'digico-sd5', manufacturer: 'DiGiCo', model: 'SD5', interface: 'Physical surface', aliases: ['sd5'], availablePackIds: [] },
  { id: 'digico-sd7', manufacturer: 'DiGiCo', model: 'SD7', interface: 'Physical surface', aliases: ['sd7'], availablePackIds: [] },
  { id: 'digico-sd9', manufacturer: 'DiGiCo', model: 'SD9', interface: 'Physical surface', aliases: ['sd9'], availablePackIds: [] },
  { id: 'digico-sd12', manufacturer: 'DiGiCo', model: 'SD12', interface: 'Physical surface', aliases: ['sd12'], availablePackIds: [] },
  { id: 'digico-q338', manufacturer: 'DiGiCo', model: 'Quantum 338', interface: 'Physical surface', aliases: ['quantum', 'q338', '338'], availablePackIds: [] },
  // Soundcraft
  { id: 'soundcraft-si-impact', manufacturer: 'Soundcraft', model: 'Si Impact', interface: 'Physical surface', aliases: ['si impact'], availablePackIds: [] },
  { id: 'soundcraft-vi', manufacturer: 'Soundcraft', model: 'Vi series', interface: 'Physical surface', aliases: ['vi1000', 'vi2000', 'vi3000', 'vi'], availablePackIds: [] }
];

export const consoleById = new Map(consoleModels.map((c) => [c.id, c]));
export const consoleLabel = (id: string) => {
  const c = consoleById.get(id);
  if (!c || c.id === UNKNOWN_CONSOLE_ID) return 'Select console';
  return c.manufacturer === 'Unknown' ? c.model : `${c.manufacturer} ${c.model}`;
};
export const consoleShortLabel = (id: string) => {
  const c = consoleById.get(id);
  if (!c || c.id === UNKNOWN_CONSOLE_ID) return 'my console';
  return c.model.split(' / ')[0];
};
