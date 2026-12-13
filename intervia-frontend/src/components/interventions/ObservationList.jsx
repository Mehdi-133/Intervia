const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function ObservationList({ notes }) {
  if (!notes.length) return <p className="catalog-footer-note">No observations yet.</p>;

  return (
    <ol className="report-timeline">
      {notes.map(({ _id, text, author, date }) => (
        <li key={_id}>
          <strong>{author?.name ?? 'Unknown author'}</strong>
          <time dateTime={date}>{dateTime.format(new Date(date))}</time>
          <p className="observation-text">{text}</p>
        </li>
      ))}
    </ol>
  );
}
