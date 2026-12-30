import React, { useState } from 'react';
import { Play, Download, SlidersHorizontal, ChartNoAxesCombined, Code2, Info, Share2, Check, Sparkles, ArrowUpRight } from 'lucide-react';
import { PRESET_SCENARIOS } from '../presets';
import { SITE_CONTENT } from '../content/siteContent';
import { BrandMark } from './BrandMark';

interface HeaderProps {
 currentPresetId: string; onSelectPreset: (id: string) => void; isRunning: boolean;
 onRunSimulation: () => void; onOpenExport: () => void; onCopyShareLink: () => Promise<boolean> | boolean;
 hasOutput: boolean; activeTab: 'studio' | 'dashboard' | 'yaml' | 'about';
 onChangeTab: (tab: 'studio' | 'dashboard' | 'yaml' | 'about') => void;
}
const navigation = [
 { id: 'studio' as const, label: 'Studio', icon: SlidersHorizontal },
 { id: 'dashboard' as const, label: 'Analytics', icon: ChartNoAxesCombined },
 { id: 'yaml' as const, label: 'YAML', icon: Code2 },
 { id: 'about' as const, label: 'About', icon: Info },
];
export const Header: React.FC<HeaderProps> = ({ currentPresetId, onSelectPreset, isRunning, onRunSimulation, onOpenExport, onCopyShareLink, hasOutput, activeTab, onChangeTab }) => {
 const [copiedLink, setCopiedLink] = useState(false);
 const handleShareClick = async () => {
  const ok = await onCopyShareLink();
  if (ok) { setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000); }
 };
 return <header className="site-header">
  <div className="header-inner">
   <button type="button" className="brand-lockup" onClick={() => onChangeTab('studio')} aria-label="Go to GroceryLab Studio">
    <BrandMark className="brand-mark" /><span className="brand-name">GroceryLab<span className="brand-period">.</span></span>
    <span className="brand-version">{SITE_CONTENT.brand.version}</span>
   </button>
   <nav className="primary-nav" aria-label="Main navigation">
    {navigation.map(({id,label,icon:Icon}) => <button key={id} type="button" className={`nav-link ${activeTab===id?'is-active':''}`} aria-current={activeTab===id?'page':undefined} aria-controls="main-content" onClick={()=>onChangeTab(id)}>
     <Icon size={15} strokeWidth={1.8}/><span>{label}</span>
    </button>)}
   </nav>
   <div className="header-actions">
    <label className="preset-control"><Sparkles size={14}/><select value={currentPresetId} onChange={e=>onSelectPreset(e.target.value)} aria-label="Simulation preset">
     {PRESET_SCENARIOS.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}
    </select></label>
    <button type="button" onClick={handleShareClick} className="icon-action" title="Copy shareable scenario URL" aria-label={copiedLink?'Link copied':'Share scenario'}>
     {copiedLink?<Check size={16}/>:<Share2 size={16}/>}<span role="status" aria-live="polite">{copiedLink?'Copied':'Share'}</span>
    </button>
    <button type="button" onClick={onOpenExport} disabled={!hasOutput} className="icon-action export-action"><Download size={16}/><span>Export</span></button>
    <button type="button" onClick={onRunSimulation} disabled={isRunning} aria-busy={isRunning} className="run-action">
     {isRunning?<span className="button-spinner"/>:<Play size={14} fill="currentColor"/>}<span>{isRunning?'Running':'Run simulation'}</span>
     {!isRunning&&<ArrowUpRight size={14}/>}
    </button>
   </div>
  </div>
 </header>;
};
