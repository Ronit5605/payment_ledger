import { useCallback, useEffect, useState } from "react";
import { api, parseBalance } from "../api/client.js";
import AccountCard from "../components/AccountCard.jsx";
import TransferForm from "../components/TransferForm.jsx";

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState({});
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");
  const [ledgerError, setLedgerError] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAccounts = useCallback(async () => {
    setError("");
    try {
      const data = await api.getAccounts();
      const list = data.accounts || [];
      setAccounts(list);

      try {
        setLedgerError("");
        const ledgerData = await api.getLedgerEntries();
        setLedgerEntries(ledgerData.ledgerEntries || []);
      } catch (err) {
        setLedgerEntries([]);
        setLedgerError(err.data?.message || "Failed to load ledger entries");
      }

      const balanceEntries = await Promise.all(
        list.map(async (account) => {
          try {
            const res = await api.getBalance(account._id);
            if (res.systemCash) return [account._id, { systemCash: true }];
            return [account._id, parseBalance(res.balance)];
          } catch {
            return [account._id, null];
          }
        })
      );
      setBalances(Object.fromEntries(balanceEntries));
    } catch (err) {
      setError(err.data?.message || err.message || "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setCreateError("");

    const name = accountName.trim();
    if (!name) {
      setCreateError("Enter an account name.");
      return;
    }

    const duplicate = accounts.some(
      (account) => account.name?.trim().toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      setCreateError("You already have an account with this name.");
      return;
    }

    setCreating(true);
    try {
      await api.createAccount({ name });
      setAccountName("");
      showToast("New account created");
      await loadAccounts();
    } catch (err) {
      showToast(err.data?.message || err.message || "Could not create account", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleTransferComplete = async (message) => {
    showToast(message);
    await loadAccounts();
  };

  const totalBalance = Object.values(balances).reduce(
    (sum, val) => sum + (typeof val === "number" ? val : 0),
    0
  );

  return (
    <div className="dashboard">
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}

      <section className="hero-stats" id="overview">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Good to see you</h2>
          <p className="muted">
            Send money, manage wallet accounts, and review ledger activity.
          </p>
        </div>
        <div className="stat-cards">
          <div className="stat-card">
            <span>Accounts</span>
            <strong>{accounts.length}</strong>
          </div>
          <div className="stat-card accent">
            <span>Total balance</span>
            <strong>INR {totalBalance.toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="card panel" id="accounts">
          <div className="panel-header">
            <div>
              <h3>Wallet</h3>
              <p className="muted">Accounts linked to your ledger balance.</p>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              form="create-account-form"
              disabled={creating}
            >
              {creating ? "Creating..." : "+ New account"}
            </button>
          </div>

          {loading && <p className="muted center">Loading accounts...</p>}
          <form id="create-account-form" className="create-account-form" onSubmit={handleCreateAccount}>
            <label>
              Account name
              <input
                type="text"
                value={accountName}
                onChange={(event) => {
                  setAccountName(event.target.value);
                  if (createError) setCreateError("");
                }}
                placeholder="Savings"
                maxLength="40"
                disabled={creating}
                required
              />
            </label>
          </form>
          {createError && <p className="form-error">{createError}</p>}
          {error && <p className="form-error">{error}</p>}

          {!loading && !error && accounts.length === 0 && (
            <div className="empty-state">
              <p>No accounts yet.</p>
              <p className="muted">Enter a unique name above to open your first account.</p>
            </div>
          )}

          <div className="account-list">
            {accounts.map((account) => (
              <AccountCard
                key={account._id}
                account={account}
                balance={balances[account._id]}
              />
            ))}
          </div>
        </section>

        <section className="card panel transfer-panel">
          <div className="panel-header">
            <div>
              <h3>Send money</h3>
              <p className="muted">Transfer to any active account ID.</p>
            </div>
          </div>
          <TransferForm accounts={accounts} onSuccess={handleTransferComplete} />
        </section>
      </div>

      <section className="card panel" id="ledger">
        <div className="panel-header">
          <div>
            <h3>Activity</h3>
            <p className="muted">Latest immutable debit and credit records.</p>
          </div>
        </div>

        {ledgerError && <p className="form-error">{ledgerError}</p>}

        {!loading && ledgerEntries.length === 0 && (
          <div className="empty-state">
            <p>No ledger entries yet.</p>
          </div>
        )}

        {ledgerEntries.length > 0 && (
          <div className="ledger-table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Account</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Transaction</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {ledgerEntries.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      <span className={`badge ${entry.type === "CREDIT" ? "badge-success" : "badge-warn"}`}>
                        {entry.type}
                      </span>
                    </td>
                    <td>
                      <strong>{entry.account?.name || "Unnamed account"}</strong>
                      <code>{entry.account?._id || entry.account}</code>
                    </td>
                    <td className={entry.type === "CREDIT" ? "ledger-credit" : "ledger-debit"}>
                      {entry.type === "CREDIT" ? "+" : "-"}INR {Number(entry.amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td>{entry.transaction?.status || "Recorded"}</td>
                    <td>
                      <code>{entry.transaction?._id || entry.transaction}</code>
                    </td>
                    <td>{entry.createdAt ? new Date(entry.createdAt).toLocaleString("en-IN") : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
