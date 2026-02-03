export default function DashboardCard({ title, value }) {
  return (
    <div className="dashboard-card">
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  );
}
