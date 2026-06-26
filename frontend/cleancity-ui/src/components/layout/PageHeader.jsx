export default function PageHeader({ title, eyebrow, actions }) {
  return (
    <div className="page-header">
      <div>
        <p>{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      {actions}
    </div>
  );
}
