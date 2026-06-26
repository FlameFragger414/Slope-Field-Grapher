import { PRESETS } from '../constants/presets';

interface PresetSelectProps {
  onSelect: (equation: string) => void;
}

export function PresetSelect({ onSelect }: PresetSelectProps) {
  return (
    <div className="preset-select">
      <label className="field-label" htmlFor="preset">
        Presets
      </label>
      <select
        id="preset"
        className="select-field"
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) {
            onSelect(e.target.value);
            e.target.value = '';
          }
        }}
      >
        <option value="" disabled>
          Choose a preset…
        </option>
        {PRESETS.map((preset) => (
          <option key={preset.label} value={preset.equation}>
            {preset.label} — {preset.equation}
          </option>
        ))}
      </select>
    </div>
  );
}
