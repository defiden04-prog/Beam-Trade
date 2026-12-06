export function SectionHeading({ eyebrow, title, description, meta, action }) {
  return (
    <div className="section-head">
      <div className="section-head-copy">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h2 className="h2">{title}</h2>
        {description ? <p className="body-sm">{description}</p> : null}
      </div>
      {meta || action ? (
        <div className="section-meta">
          {action ?? meta}
        </div>
      ) : null}
    </div>
  );
}

export function Plate({ index, total = '4663' }) {
  return (
    <>
      <span>{index}</span>
      <span>PLATE {index} / {total}</span>
    </>
  );
}
