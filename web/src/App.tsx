import { useState, useEffect, useRef, useMemo } from 'react';
import { Header } from './components/Header';
import { ConfigEditor } from './components/ConfigEditor';
import { RawYamlEditor } from './components/RawYamlEditor';
import { SummaryDashboard } from './components/SummaryDashboard';
import { AboutPage } from './components/AboutPage';
import { ExportModal } from './components/ExportModal';
import { ProgressBar } from './components/ProgressBar';
import { PRESET_SCENARIOS } from './presets';
import { DEFAULT_CONFIG_YAML } from './engine/defaultConfig';
import { runSimulationAsync, RunningTask } from './engine/engineClient';
import { EngineKind, WorkerProgressPhase } from './engine/workerProtocol';
import { SimulationOutput } from './types/simulation';
import { EDITORIAL_THEME } from './types/theme';
import { buildShareUrl, hydrateScenarioFromUrl } from './utils/shareUrl';
import { validateSimulationConfig } from './utils/configValidation';
import { SITE_CONTENT } from './content/siteContent';
import { BarChart2, AlertCircle, X } from 'lucide-react';
import * as yaml from 'js-yaml';

type AppSection = 'studio' | 'dashboard' | 'yaml' | 'about';

const SECTION_PATHS: Record<AppSection, string> = {
  studio: '/',
  dashboard: '/analytics',
  yaml: '/yaml',
  about: '/about',
};

function getSectionFromPath(): AppSection {
  if (typeof window === 'undefined') return 'studio';
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/analytics') return 'dashboard';
  if (path === '/yaml') return 'yaml';
  if (path === '/about') return 'about';
  return 'studio';
}

function getSectionFromHash(): AppSection | null {
  if (typeof window === 'undefined') return null;
  const section = window.location.hash.replace(/^#\/?/, '');
  if (section === 'analytics') return 'dashboard';
  if (section === 'yaml' || section === 'about' || section === 'studio') return section;
  return null;
}

function extractDateBounds(yamlStr: string): { startDate: string; endDate: string; totalDays: number } {
 try {
 const parsed = yaml.load(yamlStr) as any;
 const startDate = String(parsed?.date?.start_date || '2026-01-01');
 const endDate = String(parsed?.date?.end_date || '2026-03-31');
 const startMs = new Date(startDate).getTime();
 const endMs = new Date(endDate).getTime();
 const totalDays =
 Number.isFinite(startMs) && Number.isFinite(endMs)
        ? Math.max(1, Math.round((endMs - startMs) / (1000 * 3600 * 24)) + 1)
        : 90;
 return { startDate, endDate, totalDays };
  } catch {
 return { startDate: '2026-01-01', endDate: '2026-03-31', totalDays: 90 };
  }
}

function buildBaselineYamlForWindow(startDate: string, endDate: string): string {
 const baselineCfgObj = yaml.load(DEFAULT_CONFIG_YAML) as any;
 if (baselineCfgObj.date) {
 baselineCfgObj.date.start_date = startDate;
 baselineCfgObj.date.end_date = endDate;
  }
 return yaml.dump(baselineCfgObj);
}

export function App() {
 const initialScenario = useMemo(() => hydrateScenarioFromUrl(), []);

 const [activeTab, setActiveTab] = useState<AppSection>(getSectionFromPath);

 const [currentPresetId, setCurrentPresetId] = useState<string>(initialScenario.presetId);
 const [configYaml, setConfigYaml] = useState<string>(initialScenario.configYaml);

 const [output, setOutput] = useState<SimulationOutput | null>(null);
 const [baselineOutput, setBaselineOutput] = useState<SimulationOutput | null>(null);
 const baselineCacheRef = useRef<Map<string, SimulationOutput>>(new Map());
 const runningTaskRef = useRef<RunningTask | null>(null);

 const [isRunning, setIsRunning] = useState<boolean>(false);
 const [progress, setProgress] = useState<{
 phase: WorkerProgressPhase;
 day: number;
 total: number;
 dateStr: string;
 engine: EngineKind;
  } | null>(null);
 const [engineUsed, setEngineUsed] = useState<EngineKind | null>(null);
 const [elapsedMs, setElapsedMs] = useState<number | null>(null);
 const [simError, setSimError] = useState<string | null>(initialScenario.error);
 const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

 const theme = EDITORIAL_THEME;

  // Support legacy hash links once, then keep clean paths in sync with browser history.
  useEffect(() => {
    const legacySection = getSectionFromHash();
    if (legacySection) {
      window.history.replaceState(null, '', `${SECTION_PATHS[legacySection]}${window.location.search}`);
      setActiveTab(legacySection);
    }

    const syncSectionFromUrl = () => setActiveTab(getSectionFromPath());
    window.addEventListener('popstate', syncSectionFromUrl);
    return () => window.removeEventListener('popstate', syncSectionFromUrl);
  }, []);

  const handleNavigateTab = (tab: AppSection) => {
    const nextPath = SECTION_PATHS[tab];
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, '', `${nextPath}${window.location.search}`);
    }
    setActiveTab(tab);
  };

  // Execute initial simulation inside background worker on mount
 useEffect(() => {
 let active = true;
 const { startDate, endDate, totalDays } = extractDateBounds(initialScenario.configYaml);
 const cacheKey = `${startDate}|${endDate}`;
 const baselineYaml = buildBaselineYamlForWindow(startDate, endDate);

 setIsRunning(true);
 setProgress({ phase: 'simulation', day: 0, total: totalDays, dateStr: 'Initializing...', engine: 'typescript' });

 const isDefaultMatch = initialScenario.configYaml === DEFAULT_CONFIG_YAML;
 const task = runSimulationAsync({
 configYaml: initialScenario.configYaml,
 baselineYaml: isDefaultMatch ? null : baselineYaml,
 onProgress: (info) => {
 if (!active) return;
 setProgress({
 phase: info.phase,
 day: info.day,
 total: info.totalDays,
 dateStr: info.dateStr,
 engine: info.engine,
        });
      },
    });
 runningTaskRef.current = task;

 task.promise
      .then((res) => {
 if (!active) return;
 const resolvedBaseline = res.baseline || res.output;
 baselineCacheRef.current.set(cacheKey, resolvedBaseline);
 setOutput(res.output);
 setBaselineOutput(resolvedBaseline);
 setEngineUsed(res.engine);
 setElapsedMs(res.elapsedMs);
      })
      .catch((err: any) => {
 if (!active) return;
 if (err?.message === 'Simulation cancelled by user.') return;
 console.error('Initial baseline simulation error:', err);
 setSimError(err?.message || 'Failed to run initial baseline simulation.');
      })
      .finally(() => {
 if (!active) return;
 runningTaskRef.current = null;
 setIsRunning(false);
 setProgress(null);
      });

 return () => {
 active = false;
 task.cancel();
    };
  }, [initialScenario.configYaml]);

  // Preset Selection
 const handleSelectPreset = (presetId: string) => {
 setCurrentPresetId(presetId);
 const chosen = PRESET_SCENARIOS.find((p) => p.id === presetId);
 if (chosen) {
 setConfigYaml(chosen.configYaml);
    }
  };

  // Cancel Running Simulation
 const handleCancelSimulation = () => {
 if (runningTaskRef.current) {
 runningTaskRef.current.cancel();
 runningTaskRef.current = null;
    }
 setIsRunning(false);
 setProgress(null);
  };

  // Run Simulation Handler (pre-run validation + async worker + Wasm/TS fallback + baseline cache)
 const handleRunSimulation = async () => {
 const validation = validateSimulationConfig(configYaml);
 if (!validation.valid) {
 setSimError(validation.errors.join(' '));
 return;
    }

 if (runningTaskRef.current) {
 runningTaskRef.current.cancel();
    }

 const { startDate, endDate, totalDays } = validation;
 const cacheKey = `${startDate}|${endDate}`;
 const cachedBaseline = baselineCacheRef.current.get(cacheKey);
 const baselineYaml = cachedBaseline ? null : buildBaselineYamlForWindow(startDate, endDate);

 setSimError(null);
 setIsRunning(true);
 setProgress({
 phase: 'simulation',
 day: 0,
 total: totalDays,
 dateStr: 'Initializing...',
 engine: engineUsed || 'typescript',
    });

 const task = runSimulationAsync({
 configYaml,
 baselineYaml,
 onProgress: (info) => {
 setProgress({
 phase: info.phase,
 day: info.day,
 total: info.totalDays,
 dateStr: info.dateStr,
 engine: info.engine,
        });
      },
    });
 runningTaskRef.current = task;

 try {
 const res = await task.promise;
 let matchedBaseline = cachedBaseline || null;
 if (!matchedBaseline && res.baseline) {
 baselineCacheRef.current.set(cacheKey, res.baseline);
 matchedBaseline = res.baseline;
      }

 setOutput(res.output);
 setBaselineOutput(matchedBaseline);
 setEngineUsed(res.engine);
 setElapsedMs(res.elapsedMs);
 handleNavigateTab('dashboard');
    } catch (err: any) {
 if (err?.message !== 'Simulation cancelled by user.') {
 setSimError(err?.message || 'Simulation failed. Check your YAML configuration.');
      }
    } finally {
 runningTaskRef.current = null;
 setIsRunning(false);
 setProgress(null);
    }
  };

  // Shareable Scenario Link
 const handleCopyShareLink = async (): Promise<boolean> => {
 const shareUrl = buildShareUrl(currentPresetId, configYaml);
 try {
 if (typeof window !== 'undefined' && window.history?.replaceState) {
 window.history.replaceState(null, '', shareUrl);
      }
 if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
 await navigator.clipboard.writeText(shareUrl);
 return true;
      }
 return false;
    } catch {
 setSimError('Could not access clipboard, but the shareable URL was updated in your browser address bar.');
 return false;
    }
  };

 const activeHorizonDays = output?.summary.daily_metrics.length ?? 90;

 return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      {/* Top Header */}
      <Header
 currentPresetId={currentPresetId}
 onSelectPreset={handleSelectPreset}
 isRunning={isRunning}
 onRunSimulation={handleRunSimulation}
 onOpenExport={() => setIsExportOpen(true)}
 onCopyShareLink={handleCopyShareLink}
 hasOutput={output !== null}
 activeTab={activeTab}
 onChangeTab={handleNavigateTab}
      />

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="app-main flex-1 max-w-7xl w-full mx-auto px-4 py-4 sm:px-6 sm:py-6 space-y-5 sm:space-y-6">
        {activeTab !== 'about' && (
          <section className="page-intro">
            <div className="page-intro-copy">
              <p className="eyebrow"><span className="eyebrow-rule" /> Synthetic retail intelligence <span className="eyebrow-dot">/</span> Browser-native studio</p>
              <h1>{activeTab === 'studio' ? 'Build a market worth exploring.' : activeTab === 'dashboard' ? 'Read the story in the numbers.' : 'Stay close to the source.'}</h1>
              <p className="page-intro-description">
                {activeTab === 'studio'
                  ? 'Shape shopper behavior, product mix, and market conditions. Then run a reproducible grocery simulation in your browser.'
                  : activeTab === 'dashboard'
                    ? 'Explore revenue, conversion, and basket behavior against a matched baseline for the same simulation window.'
                    : 'Inspect and edit the complete simulation configuration directly, with live validation before you run.'}
              </p>
            </div>
            <div className="intro-index" aria-hidden="true">
              <span>GROCERYLAB</span>
              <strong>{activeTab === 'studio' ? '01' : activeTab === 'dashboard' ? '02' : '03'}</strong>
              <span>FIELD NOTES · 2026</span>
            </div>
          </section>
        )}
        {/* Inline Error Banner */}
        {simError && (
          <div className="simulation-error-banner p-3.5 rounded-xl border border-danger/40 bg-danger/10 text-danger flex items-center justify-between gap-3 text-xs" role="alert">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{simError}</span>
            </div>
            <button
 onClick={() => setSimError(null)}
 className="p-1 rounded hover:bg-danger/20 transition"
 aria-label="Dismiss simulation error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Progress Bar (during active simulation) */}
        {isRunning && progress && (
          <ProgressBar
 currentDay={progress.day}
 totalDays={progress.total}
 currentDateStr={progress.dateStr}
 phase={progress.phase}
 engine={progress.engine}
 onCancel={handleCancelSimulation}
 theme={theme}
          />
        )}

        {/* Tab 1: Config Studio (Quick General Controls + Expandable Complete Controls) */}
        {activeTab === 'studio' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <ConfigEditor
 yamlContent={configYaml}
 onChangeYaml={setConfigYaml}
 theme={theme}
            />

            {/* Quick Teaser Box for Dashboard */}
            {output && (
              <button
                type="button"
                onClick={() => handleNavigateTab('dashboard')}
                className={`latest-run-card p-4 border ${theme.borderClass} ${theme.cardClass} flex items-center justify-between text-left`}
                aria-label="Open dashboard for the latest completed simulation"
              >
                <span className="latest-run-icon"><BarChart2 className="w-5 h-5 text-sage" /></span>
                <span className="latest-run-copy">
                  <span className="latest-run-title">Latest simulation ready</span>
                  <span className={`latest-run-meta ${theme.mutedClass}`}>
                    {output.transactions.length.toLocaleString()} completed transactions <span aria-hidden="true">/</span>{' '}
                    {output.funnel.length.toLocaleString()} customer journey sessions <span aria-hidden="true">/</span>{' '}
                    {activeHorizonDays}-day horizon
                  </span>
                </span>
                <span className="latest-run-action">Explore results <span aria-hidden="true">↗</span></span>
              </button>
            )}
          </div>
        )}

        {/* Tab 2: Dedicated Full Analytics Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="dashboard-page-heading flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 border-inherit">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider">
 Analytics & {activeHorizonDays}-Day Baseline Diff
                </h2>
                <p className={`text-xs ${theme.mutedClass} mt-0.5`}>
 Key performance metrics and charts compared against the default configuration over the exact same {activeHorizonDays}-day window.
                </p>
              </div>
              {output && (
                <span className="text-xs font-mono font-medium opacity-80">
                  {output.transactions.length.toLocaleString()} orders generated
                </span>
              )}
            </div>

            {output ? (
              <SummaryDashboard
 summary={output.summary}
 baselineSummary={baselineOutput ? baselineOutput.summary : null}
 configYaml={configYaml}
 engineUsed={engineUsed}
 elapsedMs={elapsedMs}
 theme={theme}
              />
            ) : (
              <div className={`dashboard-empty-state h-64 border border-dashed ${theme.borderClass} rounded-xl flex items-center justify-center text-xs opacity-50`} role="status">
 Click "Run" to execute simulation and render charts.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Raw YAML Editor (Syntax highlighting, line numbers, zero blank screen) */}
        {activeTab === 'yaml' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <RawYamlEditor
 value={configYaml}
 onChange={setConfigYaml}
 theme={theme}
            />
          </div>
        )}

        {/* Tab 4: About Page */}
        {activeTab === 'about' && (
          <div className="animate-in fade-in duration-150">
            <AboutPage theme={theme} onNavigateTab={handleNavigateTab} />
          </div>
        )}
      </main>

      {/* Export Modal */}
      <ExportModal
 isOpen={isExportOpen}
 onClose={() => setIsExportOpen(false)}
 output={output}
 configYaml={configYaml}
 theme={theme}
      />

      {/* Footer */}
      <footer className={`border-t ${theme.borderClass} py-3.5 px-6 text-center text-xs ${theme.mutedClass} flex flex-wrap items-center justify-center gap-x-2 gap-y-1`}>
        <span>{SITE_CONTENT.brand.footerLabel}</span>
        <span aria-hidden="true">&middot;</span>
        <span>{SITE_CONTENT.brand.zeroComputeLabel}</span>
      </footer>
    </div>
  );
}

export default App;
