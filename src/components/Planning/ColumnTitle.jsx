// Titre d'une colonne, avec la période couverte si besoin (ex. Q1, 0 h - 6 h)
export default function ColumnTitle({ id, title, range = null }) {
  return (
    <h2 id={`planning-column-${id}`}>
      {title}
      {range && (
        <>
          {" "}
          <span className="planning-column-range">{range}</span>
        </>
      )}
    </h2>
  );
}
