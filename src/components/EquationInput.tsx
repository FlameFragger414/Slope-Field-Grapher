interface EquationInputProps {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

export function EquationInput({ value, error, onChange }: EquationInputProps) {
  return (
    <div className="equation-input">
      <label className="field-label" htmlFor="equation">
        Differential equation
      </label>
      <div className={`equation-row ${error ? 'equation-row--error' : ''}`}>
        <span className="equation-prefix">dy/dx =</span>
        <input
          id="equation"
          type="text"
          className="equation-field"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. x - y, sin(x) - y, y * (1 - y)"
          spellCheck={false}
          autoComplete="off"
        />
      </div>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="field-hint">
          Use <code>x</code> and <code>y</code> as variables. Supports{' '}
          <code>sin</code>, <code>cos</code>, <code>exp</code>, <code>^</code>, etc.
        </p>
      )}
    </div>
  );
}
