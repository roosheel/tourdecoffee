/**
 * Centered title with an optional one-line lede. `level` is the heading
 * level: 2 for a section of a page, 1 for the title of a page.
 */
export default function SectionHeader({ title, level = 2, children }) {
  const Heading = `h${level}`;
  return (
    <header className="section-header">
      <Heading className="section-header__title">{title}</Heading>
      {children && <p className="section-header__lede">{children}</p>}
    </header>
  );
}
