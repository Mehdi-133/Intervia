import { reportStatusLabels } from './report-status.js';

const eventDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function StatusTimeline({ history }) {
  const events = [...history].sort((first, second) => Date.parse(first.date) - Date.parse(second.date));

  return (
    <section className="dashboard-card catalog-details" aria-labelledby="report-history-title">
      <h2 id="report-history-title">Status history</h2>
      {events.length ? (
        <ol className="report-timeline report-timeline--status">
          {events.map(({ status, date, authorName }, index) => (
            <li key={`${status}-${date}-${index}`}>
              <strong>{reportStatusLabels[status]}</strong>
              <div className="report-timeline__meta">
                <span>{authorName || 'Unknown actor'}</span>
                <time dateTime={date}>{eventDate.format(new Date(date))}</time>
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="catalog-footer-note">No history yet.</p>}
    </section>
  );
}
