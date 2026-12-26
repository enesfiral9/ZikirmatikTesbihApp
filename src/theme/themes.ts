export interface Theme {
  id: string;
  name: string;
  // Day mode
  bgGradient: [string, string, string];
  outerBorder: string;
  glowShadow: string;
  topBtnBg: string;
  activeTagBg: string;
  activeTagBorder: string;
  activeTagText: string;
  // Night mode (Theme-harmonized Dark Mode)
  nightBgGradient: [string, string, string];
  nightOuterBorder: string;
  nightGlowShadow: string;
  nightTopBtnBg: string;
  nightLcdOuter: string;
  nightLcdInner: string;
  nightLcdText: string;
  nightDimText: string;
  nightActiveTagBg: string;
  nightActiveTagBorder: string;
  nightActiveTagText: string;
}

export const THEMES: Theme[] = [
  {
    id: 'emerald',
    name: 'Zümrüt Yeşil',
    // Day
    bgGradient: ['#1E6B24', '#2E7D32', '#1E6B24'],
    outerBorder: '#5EC962',
    glowShadow: '#4CAF50',
    topBtnBg: '#0A3D0A',
    activeTagBg: 'rgba(76, 175, 80, 0.25)',
    activeTagBorder: 'rgba(76, 175, 80, 0.5)',
    activeTagText: '#81C784',
    // Night
    nightBgGradient: ['#020603', '#061007', '#020603'],
    nightOuterBorder: '#1A471D',
    nightGlowShadow: '#1B4D1E',
    nightTopBtnBg: '#030D04',
    nightLcdOuter: '#0E1A0D',
    nightLcdInner: '#050B05',
    nightLcdText: '#48A84C',
    nightDimText: 'rgba(72, 168, 76, 0.10)',
    nightActiveTagBg: 'rgba(72, 168, 76, 0.12)',
    nightActiveTagBorder: 'rgba(72, 168, 76, 0.25)',
    nightActiveTagText: '#5E9E62',
  },
  {
    id: 'ruby',
    name: 'Yakut Kırmızı',
    // Day
    bgGradient: ['#7B1FA2', '#B71C1C', '#880E4F'],
    outerBorder: '#FF5252',
    glowShadow: '#E53935',
    topBtnBg: '#4A0007',
    activeTagBg: 'rgba(244, 67, 54, 0.25)',
    activeTagBorder: 'rgba(244, 67, 54, 0.5)',
    activeTagText: '#FF8A80',
    // Night
    nightBgGradient: ['#080102', '#120305', '#080102'],
    nightOuterBorder: '#5E1515',
    nightGlowShadow: '#6B1818',
    nightTopBtnBg: '#0D0103',
    nightLcdOuter: '#1C0507',
    nightLcdInner: '#0B0203',
    nightLcdText: '#B84949',
    nightDimText: 'rgba(184, 73, 73, 0.10)',
    nightActiveTagBg: 'rgba(184, 73, 73, 0.12)',
    nightActiveTagBorder: 'rgba(184, 73, 73, 0.25)',
    nightActiveTagText: '#B86666',
  },
  {
    id: 'sapphire',
    name: 'Safir Mavi',
    // Day
    bgGradient: ['#0D47A1', '#1565C0', '#0D47A1'],
    outerBorder: '#448AFF',
    glowShadow: '#1E88E5',
    topBtnBg: '#051E3E',
    activeTagBg: 'rgba(33, 150, 243, 0.25)',
    activeTagBorder: 'rgba(33, 150, 243, 0.5)',
    activeTagText: '#82B1FF',
    // Night
    nightBgGradient: ['#01050B', '#030B17', '#01050B'],
    nightOuterBorder: '#0E3B73',
    nightGlowShadow: '#134480',
    nightTopBtnBg: '#020812',
    nightLcdOuter: '#061426',
    nightLcdInner: '#020912',
    nightLcdText: '#4A90C4',
    nightDimText: 'rgba(74, 144, 196, 0.10)',
    nightActiveTagBg: 'rgba(74, 144, 196, 0.12)',
    nightActiveTagBorder: 'rgba(74, 144, 196, 0.25)',
    nightActiveTagText: '#6295BD',
  },
  {
    id: 'onyx',
    name: 'Gece Siyahı',
    // Day
    bgGradient: ['#181818', '#2D2D2D', '#181818'],
    outerBorder: '#78909C',
    glowShadow: '#607D8B',
    topBtnBg: '#0B0B0B',
    activeTagBg: 'rgba(120, 144, 156, 0.25)',
    activeTagBorder: 'rgba(120, 144, 156, 0.5)',
    activeTagText: '#CFD8DC',
    // Night
    nightBgGradient: ['#030303', '#080808', '#030303'],
    nightOuterBorder: '#283338',
    nightGlowShadow: '#323F45',
    nightTopBtnBg: '#040404',
    nightLcdOuter: '#101518',
    nightLcdInner: '#060809',
    nightLcdText: '#8E999E',
    nightDimText: 'rgba(142, 153, 158, 0.10)',
    nightActiveTagBg: 'rgba(142, 153, 158, 0.10)',
    nightActiveTagBorder: 'rgba(142, 153, 158, 0.22)',
    nightActiveTagText: '#95A0A6',
  },
  {
    id: 'gold',
    name: 'Altın Sarı',
    // Day
    bgGradient: ['#4E342E', '#6D4C41', '#3E2723'],
    outerBorder: '#FFC107',
    glowShadow: '#FFA000',
    topBtnBg: '#21130D',
    activeTagBg: 'rgba(255, 193, 7, 0.25)',
    activeTagBorder: 'rgba(255, 193, 7, 0.5)',
    activeTagText: '#FFE082',
    // Night
    nightBgGradient: ['#080502', '#120A04', '#080502'],
    nightOuterBorder: '#6E4206',
    nightGlowShadow: '#7A4908',
    nightTopBtnBg: '#0A0502',
    nightLcdOuter: '#1C1204',
    nightLcdInner: '#0B0702',
    nightLcdText: '#BA8B32',
    nightDimText: 'rgba(186, 139, 50, 0.10)',
    nightActiveTagBg: 'rgba(186, 139, 50, 0.12)',
    nightActiveTagBorder: 'rgba(186, 139, 50, 0.25)',
    nightActiveTagText: '#B8934A',
  },
  {
    id: 'rose',
    name: 'Gül Pembe',
    // Day
    bgGradient: ['#880E4F', '#C2185B', '#6A1B9A'],
    outerBorder: '#FF4081',
    glowShadow: '#E91E63',
    topBtnBg: '#3B001F',
    activeTagBg: 'rgba(233, 30, 99, 0.25)',
    activeTagBorder: 'rgba(233, 30, 99, 0.5)',
    activeTagText: '#FF80AB',
    // Night
    nightBgGradient: ['#080104', '#12020A', '#080104'],
    nightOuterBorder: '#691134',
    nightGlowShadow: '#78143B',
    nightTopBtnBg: '#0B0005',
    nightLcdOuter: '#1C0410',
    nightLcdInner: '#0A0105',
    nightLcdText: '#B35076',
    nightDimText: 'rgba(179, 80, 118, 0.10)',
    nightActiveTagBg: 'rgba(179, 80, 118, 0.12)',
    nightActiveTagBorder: 'rgba(179, 80, 118, 0.25)',
    nightActiveTagText: '#B06482',
  },
];
