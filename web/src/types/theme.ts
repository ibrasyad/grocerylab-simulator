export type ThemeMode = 'light' | 'dark';
export interface ThemeConfig {
 mode: ThemeMode; name: string; bodyClass: string; cardClass: string; headerClass: string;
 borderClass: string; textClass: string; mutedClass: string; accentClass: string;
 buttonClass: string; inputClass: string; chartBarColor: string; chartLineColor: string;
 chartGridColor: string; chartTickColor: string; chartTooltipBg: string; chartTooltipBorder: string;
}
/** A single editorial visual language replaces the former user-selectable theme system. */
export const SWISS_THEMES: Record<'light', ThemeConfig> = { light: {
 mode:'light',name:'GroceryLab Editorial',bodyClass:'bg-paper text-ink',
 cardClass:'bg-surface border-border rounded-sm shadow-sm',headerClass:'bg-paper border-border',
 borderClass:'border-border',textClass:'text-ink',mutedClass:'text-muted',
 accentClass:'bg-sage text-white hover:bg-sage-hover',buttonClass:'bg-surface hover:bg-paper-deep border-border text-ink',
 inputClass:'bg-surface border-border text-ink focus:border-sage',chartBarColor:'#526B4A',
 chartLineColor:'#A56C50',chartGridColor:'#DEDBD0',chartTickColor:'#74766B',
 chartTooltipBg:'#FFFEFA',chartTooltipBorder:'#DEDBD0'
}};
