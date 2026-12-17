import { Search } from "lucide-react";

export default function SearchField({ label, placeholder, value, onChange }) {
  return (
    <label className="field">
      <span className="visually-hidden">{label}</span>
      <Search size={16} className="field__icon" aria-hidden="true" />
      <input
        type="search"
        className="field__input"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
