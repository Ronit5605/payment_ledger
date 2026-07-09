const statusClass = {
  ACTIVE: "badge-success",
  FROZEN: "badge-warn",
  CLOSED: "badge-muted",
};

function formatBalance(balance) {
  if (balance?.systemCash) return "Cash source";
  if (balance == null) return "-";
  return `INR ${balance.toLocaleString("en-IN")}`;
}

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
          <strong className="balance-value">{formatBalance(balance)}</strong>
        </div>
      </div>
    </article>
  );
}
