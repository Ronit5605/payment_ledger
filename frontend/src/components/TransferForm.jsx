import { useState } from "react";
import { api } from "../api/client.js";

function makeIdempotencyKey() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `txn-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function accountLabel(account) {
  const name = account.name || "Unnamed account";
  return `${name} - ${account._id.slice(-8)} - ${account.currency || "INR"}`;
}

export default function TransferForm({ accounts, onSuccess }) {
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeAccounts = accounts.filter((a) => a.status === "ACTIVE");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const recipientAccount = toAccount.trim();
    const parsedAmount = Number(amount);
    if (!fromAccount || !recipientAccount || !parsedAmount || parsedAmount <= 0) {
      setError("Select a source, enter a recipient account ID, and enter a valid amount.");
      return;
    }
    if (fromAccount === recipientAccount) {
      setError("Source and destination must be different.");
      return;
    }

    setLoading(true);
    try {
      const data = await api.createTransaction({
        fromAccount,
        toAccount: recipientAccount,
        amount: parsedAmount,
        idempotencyKey: makeIdempotencyKey(),
      });

      setAmount("");
      setToAccount("");
      onSuccess(data.message || "Transfer completed");
    } catch (err) {
      setError(err.data?.message || err.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  if (accounts.length < 1) {
    return (
      <p className="muted">
        Create at least one account before sending a transfer.
      </p>
    );
  }

  return (
    <form className="transfer-form" onSubmit={handleSubmit}>
      <label>
        From account
        <select
          value={fromAccount}
          onChange={(e) => {
            setFromAccount(e.target.value);
          }}
          required
        >
          <option value="">Select source</option>
          {activeAccounts.map((a) => (
            <option key={a._id} value={a._id}>
              {accountLabel(a)}
            </option>
          ))}
        </select>
      </label>

      <label>
        To account ID
        <input
          type="text"
          value={toAccount}
          onChange={(e) => setToAccount(e.target.value)}
          placeholder="Paste recipient account ID"
          required
        />
      </label>

      <label>
        Amount (INR)
        <input
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="1000"
          required
        />
      </label>

      {loading && (
        <p className="transfer-notice">
          Processing transfer… this may take up to 20 seconds while the ledger
          entries are written.
        </p>
      )}

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Transferring…" : "Send transfer"}
      </button>
    </form>
  );
}
