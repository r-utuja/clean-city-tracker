export default function WardStatsPanel({ wardSummary = {} }) {
  return (
    <section className="panel">
      <h2>Ward Summary</h2>
      <div className="stats-grid">
        {Object.entries(wardSummary).map(([ward, count]) => (
          <div className="stat" key={ward}>
            <span>{ward}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
