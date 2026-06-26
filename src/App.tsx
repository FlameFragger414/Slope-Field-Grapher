import { useCallback, useMemo, useRef, useState } from 'react';
import './App.css';
import {
  DEFAULT_BOUNDS,
  DEFAULT_EQUATION,
  DEFAULT_SETTINGS,
} from './constants/presets';
import { ControlPanel } from './components/ControlPanel';
import { EquationInput } from './components/EquationInput';
import { GraphCanvas } from './components/GraphCanvas';
import { PresetSelect } from './components/PresetSelect';
import type { SolutionCurve, ViewBounds } from './types';
import { createSlopeFunction, validateExpression } from './utils/mathParser';

function App() {
  const [equation, setEquation] = useState(DEFAULT_EQUATION);
  const [bounds, setBounds] = useState<ViewBounds>({ ...DEFAULT_BOUNDS });
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [curves, setCurves] = useState<SolutionCurve[]>([]);
  const exportRef = useRef<HTMLCanvasElement>(null);

  const error = useMemo(() => validateExpression(equation), [equation]);

  const slopeFn = useMemo(() => {
    if (error) return () => null;
    try {
      return createSlopeFunction(equation);
    } catch {
      return () => null;
    }
  }, [equation, error]);

  const handleEquationChange = useCallback((value: string) => {
    setEquation(value);
    setCurves([]);
  }, []);

  const handlePresetSelect = useCallback((presetEquation: string) => {
    setEquation(presetEquation);
    setCurves([]);
    setBounds({ ...DEFAULT_BOUNDS });
  }, []);

  const handleExport = useCallback(() => {
    const canvas = exportRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `slope-field-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true" />

      <header className="app-header">
        <div className="app-header__brand">
          <div className="app-logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M4 16h8M20 16h8M16 4v8M16 20v8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="16" cy="16" r="3" fill="currentColor" />
            </svg>
          </div>
          <div>
            <h1 className="app-title">Slope Field Grapher</h1>
            <p className="app-subtitle">Visualize first-order differential equations</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="sidebar">
          <div className="glass-card">
            <EquationInput value={equation} error={error} onChange={handleEquationChange} />
            <PresetSelect onSelect={handlePresetSelect} />

            <div className="info-block">
              <p className="info-block__text">
                A slope field shows the direction a solution curve follows at each point.
              </p>
              <p className="info-block__hint">
                Click on the graph to draw a solution curve from that initial condition.
              </p>
            </div>
          </div>

          <div className="glass-card">
            <ControlPanel
              bounds={bounds}
              settings={settings}
              curveCount={curves.length}
              onBoundsChange={setBounds}
              onSettingsChange={setSettings}
              onClearCurves={() => setCurves([])}
              onExport={handleExport}
              exportDisabled={!!error}
            />
          </div>
        </div>

        <div className="graph-area glass-card">
          {error ? (
            <div className="graph-placeholder">
              <div className="graph-placeholder__icon" aria-hidden="true">
                ⚠
              </div>
              <p>Fix the equation to render the slope field.</p>
            </div>
          ) : (
            <GraphCanvas
              bounds={bounds}
              defaultBounds={DEFAULT_BOUNDS}
              slopeFn={slopeFn}
              settings={settings}
              curves={curves}
              onAddCurve={(curve) => setCurves((prev) => [...prev, curve])}
              onBoundsChange={setBounds}
              exportRef={exportRef}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
