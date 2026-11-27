export default function StatCard({ label, value, note }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong>{value ?? '--'}</strong>
      {note && <span className="stat-note">{note}</span>}
    </div>
  );
}
