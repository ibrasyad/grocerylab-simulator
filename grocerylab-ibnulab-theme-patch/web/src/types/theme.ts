export type ThemeMode = 'light' | 'dark';

export interface ThemeConfig {
  mode: ThemeMode;
  name: string;
  bodyClass: string;
  cardClass: string;
  headerClass: string;
  borderClass: string;
  textClass: string;
  mutedClass: string;
  accentClass: string;
  buttonClass: string;
  inputClass: string;
  chartBarColor: string;
  chartLineColor: string;
  chartGridColor: string;
  chartTickColor: string;
  chartTooltipBg: string;
  chartTooltipBorder: string;
}

export const SWISS_THEMES: Record<ThemeMode, ThemeConfig> = {
  light: {
    mode: 'light',
    name: 'Ibnulab Paper',
    bodyClass: 'bg-paper text-ink',
    cardClass: 'bg-surface-elevated border-border rounded-[12px] shadow-[0_1px_2px_rgba(47,47,47,0.04)]',
    headerClass: 'bg-paper/95 backdrop-blur-md border-border',
    borderClass: 'border-border',
    textClass: 'text-ink',
    mutedClass: 'text-muted',
    accentClass: 'bg-[#526F46] text-[#F8F5ED] hover:bg-[#445D3A]',
    buttonClass: 'bg-surface hover:bg-[#EDE5D7] border-border text-ink',
    inputClass: 'bg-surface-elevated border-border text-ink focus:border-[#526F46]',
    chartBarColor: '#526F46',
    chartLineColor: '#8B6F4E',
    chartGridColor: '#D8CCBA',
    chartTickColor: '#625D53',
    chartTooltipBg: '#FCFBF7',
    chartTooltipBorder: '#D8CCBA',
  },
  dark: {
    mode: 'dark',
    name: 'Ibnulab Dusk',
    bodyClass: 'bg-paper text-ink',
    cardClass: 'bg-surface border-border rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.28)]',
    headerClass: 'bg-paper/95 backdrop-blur-md border-border',
    borderClass: 'border-border',
    textClass: 'text-ink',
    mutedClass: 'text-muted',
    accentClass: 'bg-[#8FB07F] text-[#1A1916] hover:bg-[#A2C293]',
    buttonClass: 'bg-surface-elevated hover:bg-[#332F28] border-border text-ink',
    inputClass: 'bg-paper border-border text-ink focus:border-[#8FB07F]',
    chartBarColor: '#8FB07F',
    chartLineColor: '#C0A079',
    chartGridColor: '#3E3A32',
    chartTickColor: '#A9A192',
    chartTooltipBg: '#23211C',
    chartTooltipBorder: '#3E3A32',
  },
};
