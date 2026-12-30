import React, { useRef, useState } from 'react';
import { Copy, Check, RotateCcw, AlertCircle, FileCode } from 'lucide-react';
import { ThemeConfig } from '../types/theme';
import { DEFAULT_CONFIG_YAML } from '../engine/defaultConfig';
import { validateSimulationConfig } from '../utils/configValidation';

interface RawYamlEditorProps {
 value: string;
 onChange: (val: string) => void;
 theme: ThemeConfig;
}

export const RawYamlEditor: React.FC<RawYamlEditorProps> = ({
 value,
 onChange,
 theme,
}) => {
 const [copied, setCopied] = useState(false);
 const [copyError, setCopyError] = useState(false);
 const [confirmReset, setConfirmReset] = useState(false);
 const gutterRef = useRef<HTMLDivElement>(null);
 const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Validate YAML syntax & schema invariants
 const validation = validateSimulationConfig(value);
 const parseError = validation.valid ? null : validation.errors.join(' ');

 const handleCopy = async () => {
 setCopyError(false);
 try {
 if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
 await navigator.clipboard.writeText(value);
 setCopied(true);
 window.setTimeout(() => setCopied(false), 2000);
 } catch {
 setCopied(false);
 setCopyError(true);
 }
  };

 const handleConfirmReset = () => {
 onChange(DEFAULT_CONFIG_YAML);
 setConfirmReset(false);
  };

 const handleScroll = () => {
 if (gutterRef.current && textareaRef.current) {
 gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

 const lineCount = value.split('\n').length;

 return (
    <div className={`yaml-workbench border ${theme.borderClass} ${theme.cardClass} flex flex-col h-[700px] overflow-hidden`}>
      {/* Top Bar */}
      <div className={`px-4 py-3 border-b ${theme.borderClass} flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 opacity-70" />
          <span className="text-xs font-semibold tracking-wide font-mono">simulation_config.yaml</span>
          <span className={`text-[11px] font-mono ${theme.mutedClass}`}>
            {lineCount.toLocaleString()} lines &middot; {value.length.toLocaleString()} bytes
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {parseError ? (
            <div className="flex items-center gap-1.5 text-xs text-danger font-medium" role="status" aria-live="polite">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Config Validation Error</span>
            </div>
          ) : (
            <span className="text-[11px] text-sage font-medium font-mono" role="status" aria-live="polite">
 Valid YAML Spec
            </span>
          )}

          <button
 type="button"
 onClick={handleCopy}
 className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border ${theme.buttonClass} transition`}
 title="Copy YAML to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-sage" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
 type="button"
 onClick={handleConfirmReset}
 className="px-2.5 py-1 text-xs font-semibold rounded bg-danger text-white hover:bg-danger-hover transition"
              >
 Confirm Reset
              </button>
              <button
 type="button"
 onClick={() => setConfirmReset(false)}
 className={`px-2 py-1 text-xs font-medium rounded border ${theme.buttonClass} transition`}
              >
 Cancel
              </button>
            </div>
          ) : (
            <button
 type="button"
 onClick={() => setConfirmReset(true)}
 className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border ${theme.buttonClass} transition`}
 title="Reset to default YAML"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
          {copyError && (
            <span className="text-[11px] text-danger" role="status" aria-live="polite">Clipboard access failed</span>
          )}
        </div>
      </div>

      {parseError && (
        <div role="alert" className="bg-danger/10 border-b border-danger/20 px-4 py-2 text-xs text-danger font-mono">
          {parseError}
        </div>
      )}

      {/* Editor Body with Full Synchronized Line Numbers */}
      <div className="flex-1 flex overflow-hidden font-mono text-xs">
        <div
 aria-hidden="true"
 ref={gutterRef}
 className={`select-none px-3 py-4 text-right border-r ${theme.borderClass} opacity-40 shrink-0 overflow-hidden leading-relaxed`}
 style={{ width: '58px' }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        <textarea
 ref={textareaRef}
 aria-label="Simulation YAML configuration"
 value={value}
 onChange={(e) => onChange(e.target.value)}
 onScroll={handleScroll}
 spellCheck={false}
 wrap="off"
 className={`flex-1 p-4 bg-transparent resize-none focus:outline-none overflow-auto leading-relaxed whitespace-pre ${theme.textClass}`}
 style={{ tabSize: 2 }}
        />
      </div>
    </div>
  );
};
