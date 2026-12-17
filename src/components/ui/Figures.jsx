/** A row of large numerals. `items` is a list of { name, value }. */
export default function Figures({ items }) {
  return (
    <dl className="figures">
      {items.map((item) => (
        <div className="figure" key={item.name}>
          <dt className="figure__name label">{item.name}</dt>
          <dd className="figure__value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
