export default function StatusSummaryCards({ statusSummary = {} }) {
  return (
    <section className="summary-cards">
      {Object.entries(statusSummary).map(([status, count]) => (
        <div className="summary" key={status}>
          <span>{status.replaceAll('_', ' ')}</span>
          <strong>{count}</strong>
        </div>
      ))}
    </section>
  );
}
