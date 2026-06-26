export default function TeamCard({ team }) {
  return (
    <article className="card team-card">
      <h3>{team.name}</h3>
      <p>{team.ward?.name}</p>
      <span className="status assigned">{team.status}</span>
    </article>
  );
}
