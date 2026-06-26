import type { GraphSettings, ViewBounds } from '../types';

interface ControlPanelProps {
  bounds: ViewBounds;
  settings: GraphSettings;
  curveCount: number;
  onBoundsChange: (bounds: ViewBounds) => void;
  onSettingsChange: (settings: GraphSettings) => void;
  onClearCurves: () => void;
  onExport: () => void;
  exportDisabled?: boolean;
}

function NumberInput({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="number-input">
      <span className="number-input__label">{label}</span>
      <input
        type="number"
        className="number-input__field"
        value={value}
        step={step ?? 1}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (!Number.isNaN(parsed)) onChange(parsed);
        }}
      />
    </label>
  );
}

function SliderInput({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="slider-input">
      <span className="slider-input__label">
        {label}
        <span className="slider-input__value">
          {value}
          {unit ?? ''}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function ControlPanel({
  bounds,
  settings,
  curveCount,
  onBoundsChange,
  onSettingsChange,
  onClearCurves,
  onExport,
  exportDisabled = false,
}: ControlPanelProps) {
  const updateBounds = (key: keyof ViewBounds, value: number) => {
    onBoundsChange({ ...bounds, [key]: value });
  };

  const updateSettings = (key: keyof GraphSettings, value: number) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <aside className="control-panel">
      <section className="panel-section">
        <h2 className="panel-section__title">View bounds</h2>
        <div className="bounds-grid">
          <NumberInput label="x min" value={bounds.xMin} step={0.5} onChange={(v) => updateBounds('xMin', v)} />
          <NumberInput label="x max" value={bounds.xMax} step={0.5} onChange={(v) => updateBounds('xMax', v)} />
          <NumberInput label="y min" value={bounds.yMin} step={0.5} onChange={(v) => updateBounds('yMin', v)} />
          <NumberInput label="y max" value={bounds.yMax} step={0.5} onChange={(v) => updateBounds('yMax', v)} />
        </div>
      </section>

      <section className="panel-section">
        <h2 className="panel-section__title">Slope field</h2>
        <SliderInput
          label="Grid density"
          value={settings.gridDensity}
          min={8}
          max={40}
          step={1}
          onChange={(v) => updateSettings('gridDensity', v)}
        />
        <SliderInput
          label="Segment length"
          value={settings.segmentLength}
          min={6}
          max={28}
          step={1}
          unit="px"
          onChange={(v) => updateSettings('segmentLength', v)}
        />
        <SliderInput
          label="Line thickness"
          value={settings.lineThickness}
          min={0.5}
          max={3}
          step={0.1}
          unit="px"
          onChange={(v) => updateSettings('lineThickness', v)}
        />
      </section>

      <section className="panel-section panel-section--actions">
        <button type="button" className="action-btn action-btn--secondary" onClick={onClearCurves} disabled={curveCount === 0}>
          Clear curves {curveCount > 0 && `(${curveCount})`}
        </button>
        <button type="button" className="action-btn action-btn--primary" onClick={onExport} disabled={exportDisabled}>
          Export PNG
        </button>
      </section>
    </aside>
  );
}
