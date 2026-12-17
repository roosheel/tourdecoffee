/** Centered section title with an optional one-line lede. */
export default function SectionHeader({ title, children }) {
  return (
    <header className="section-header">
      <h2 className="section-header__title">{title}</h2>
      {children && <p className="section-header__lede">{children}</p>}
    </header>
  );
}
