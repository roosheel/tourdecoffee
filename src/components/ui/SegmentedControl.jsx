/**
 * Pick one option out of a few.
 * `options` is a list of { key, label }; `value` is the selected key.
 */
export default function SegmentedControl({ legend, options, value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={legend}>
      <span className="segmented__legend label" aria-hidden="true">
        {legend}
      </span>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          className="segmented__option label"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
