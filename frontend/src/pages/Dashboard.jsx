import { useCallback, useEffect, useState } from "react";
import { api, parseBalance } from "../api/client.js";
import AccountCard from "../components/AccountCard.jsx";
import TransferForm from "../components/TransferForm.jsx";

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");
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

      const balanceEntries = await Promise.all(
        list.map(async (account) => {
          try {
            const res = await api.getBalance(account._id);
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

      <section className="hero-stats">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Your accounts</h2>
          <p className="muted">
            Balances are computed from immutable ledger entries on the server.
          </p>
        </div>
        <div className="stat-cards">
          <div className="stat-card">
            <span>Accounts</span>
            <strong>{accounts.length}</strong>
          </div>
          <div className="stat-card accent">
            <span>Total balance</span>
            <strong>₹{totalBalance.toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="card panel">
          <div className="panel-header">
            <div>
              <h3>Accounts</h3>
              <p className="muted">Each account tracks INR balance via the ledger.</p>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              form="create-account-form"
              disabled={creating}
            >
              {creating ? "Creating…" : "+ New account"}
            </button>
          </div>

          {loading && <p className="muted center">Loading accounts…</p>}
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

        <section className="card panel">
          <div className="panel-header">
            <div>
              <h3>Transfer funds</h3>
              <p className="muted">Move money between any active accounts.</p>
            </div>
          </div>
          <TransferForm accounts={accounts} onSuccess={handleTransferComplete} />
        </section>
      </div>
    </div>
  );
}
