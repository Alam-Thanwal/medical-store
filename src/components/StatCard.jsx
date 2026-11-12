function StatCard({ icon, title, value, subtitle, type }) {
  return (
    <div className={`stat-card ${type || ""}`}>
      <div className="stat-top">
        <div className="stat-icon">
          {icon}
        </div>

        <span>{subtitle}</span>
      </div>

      <h2>{value}</h2>

      <p>{title}</p>
    </div>
  );
}

export default StatCard;