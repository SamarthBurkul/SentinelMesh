function AlertNotificationBell({ count }) {
  return (
    <div className="alerts-bell-shell">
      <div className="alerts-bell-dot" />
      <span style={{ fontSize: 18 }}>!</span>
      <span className="alerts-bell-count">{count}</span>
    </div>
  );
}

export default AlertNotificationBell;
