import { reportStatusLabels } from './report-status.js';

const eventDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function StatusTimeline({ history }) {
  return (
    <section className="dashboard-card catalog-details" aria-labelledby="report-history-title">
      <h2 id="report-history-title">History</h2>
      {history.length ? (
        <ol className="report-timeline">
          {history.map(({ status, date }, index) => (
            <li key={`${status}-${date}-${index}`}>
              <strong>{reportStatusLabels[status]}</strong>
              <time dateTime={date}>{eventDate.format(new Date(date))}</time>
            </li>
          ))}
        </ol>
      ) : <p className="catalog-footer-note">No history yet.</p>}
    </section>
  );
}
