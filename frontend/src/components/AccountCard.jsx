function shortId(id) {
  if (!id) return "—";
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

const statusClass = {
  ACTIVE: "badge-success",
  FROZEN: "badge-warn",
  CLOSED: "badge-muted",
};

export default function AccountCard({ account, balance }) {
  return (
    <article className="account-card">
      <div className="account-card-top">
        <div>
          <p className="account-label">Account</p>
          <strong className="account-name">{account.name || "Unnamed account"}</strong>
          <code className="account-id">{account._id || "Unavailable"}</code>
        </div>
        <span className={`badge ${statusClass[account.status] || "badge-muted"}`}>
          {account.status}
        </span>
      </div>
      <div className="account-card-bottom">
        <div>
          <span className="muted">Currency</span>
          <strong>{account.currency || "INR"}</strong>
        </div>
        <div className="balance-block">
          <span className="muted">Balance</span>
          <strong className="balance-value">
            {balance == null ? "—" : `₹${balance.toLocaleString("en-IN")}`}
          </strong>
        </div>
      </div>
    </article>
  );
}
