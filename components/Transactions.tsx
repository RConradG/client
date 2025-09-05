import { useState, useEffect } from "react";

interface Transaction {
  id?: string;
  name: string;
  amount: number;
  description: string;
  date: string;
  category_id?: string;
}

interface Category {
  id: string;
  name: string;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newTransaction, setNewTransaction] = useState<Transaction>({
    name: "",
    amount: 0,
    description: "",
    date: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null); // track if editing
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(""); // "" = all months
  const [selectedYear, setSelectedYear] = useState<string>(""); // "" = all years

  const API_URL = "http://localhost:3100/api/transaction";
  const CATEGORY_URL = "http://localhost:3100/api/category";

  const filteredTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    const matchesMonth = selectedMonth
      ? date.getMonth() + 1 === Number(selectedMonth)
      : true;
    const matchesYear = selectedYear ? date.getFullYear() === Number(selectedYear) : true;
    return matchesMonth && matchesYear;
  });

  const totalAmount = filteredTransactions.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  const handleEdit = (transaction: Transaction) => {
    setEditingId(transaction.id || null); // track which transaction is being edited
    setNewTransaction({
      ...transaction,
      date: transaction.date
        ? new Date(transaction.date).toISOString().split("T")[0]
        : "",
    });
  };

  // Fetch transactions from backend
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setTransactions(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch transactions");
        setLoading(false);
      });
  }, []);

  // Fetch categories from backend
  useEffect(() => {
    fetch(CATEGORY_URL)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Failed to fetch categories:", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newTransaction.id) {
      // Update existing
      await handleUpdate(newTransaction);
    } else {
      // Create new
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newTransaction),
        });
        const data = await response.json();
        const newEntry = Array.isArray(data) ? data[0] : data;
        setTransactions([newEntry, ...transactions]);
      } catch (err) {
        console.error(err);
        setError("Failed to add transaction");
      }
    }

    // Reset form
    setNewTransaction({ name: "", amount: 0, description: "", date: "" });
  };

  const handleUpdate = async (updatedTransaction: Transaction) => {
    if (!updatedTransaction.id) return;

    try {
      const response = await fetch(`${API_URL}/${updatedTransaction.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTransaction),
      });

      const data = await response.json();

      // Update the transaction in local state
      setTransactions((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    } catch (err) {
      console.error("Failed to update transaction:", err);
      setError("Failed to update transaction");
    }
  };

  if (loading) return <p>Loading transactions...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  const handleDelete = async (id?: string) => {
    if (!id) return;

    // Show confirmation prompt
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction? This action cannot be undone."
    );

    if (!confirmed) return; // If user cancels, stop here

    try {
      await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      // Remove transaction locally
      setTransactions(transactions.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete transaction");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4">
      {/* Form */}
      <form onSubmit={handleSubmit} className="mb-6 space-y-4">
        {/* Name */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Name</label>
          <input
            type="text"
            placeholder="Transaction Name"
            value={newTransaction.name}
            onChange={(e) =>
              setNewTransaction({ ...newTransaction, name: e.target.value })
            }
            className="border p-2 rounded w-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            required
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Amount</label>
          <input
            type="number"
            placeholder="0"
            value={newTransaction.amount === 0 ? "" : newTransaction.amount}
            onChange={(e) =>
              setNewTransaction({
                ...newTransaction,
                amount: Number(e.target.value),
              })
            }
            className="border p-2 rounded w-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">
            Description
          </label>
          <input
            type="text"
            placeholder="Description"
            value={newTransaction.description}
            onChange={(e) =>
              setNewTransaction({
                ...newTransaction,
                description: e.target.value,
              })
            }
            className="border p-2 rounded w-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Date</label>
          <input
            title="date"
            type="date"
            placeholder="Transaction Date"
            value={newTransaction.date || ""}
            onChange={(e) =>
              setNewTransaction({ ...newTransaction, date: e.target.value })
            }
            className="border p-2 rounded w-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            required
          />
        </div>

        {/* Category */}
        <select
          title="Category"
          value={newTransaction.category_id || ""}
          onChange={(e) =>
            setNewTransaction({
              ...newTransaction,
              category_id: e.target.value,
            })
          }
          className="border p-2 rounded w-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          required
        >
          <option value="" disabled>
            Select Category
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
        >
          {newTransaction.id ? "Edit Transaction" : "Add Transaction"}
        </button>
      </form>

      {/* Month Filter */}
      <div className="border p-2 rounded w-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
        <label htmlFor="monthFilter" className="font-semibold">
          Filter by Month:
        </label>
        <select
          id="monthFilter"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border p-2 rounded w-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
          <option value="">All Months</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i + 1}>
              {new Date(0, i).toLocaleString("default", { month: "long" })}
            </option>
          ))}
        </select>

      {/* Year Filter */}
        <label htmlFor="yearFilter" className="font-semibold">
          Filter by Year:
        </label>
        <select
          id="yearFilter"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="border p-2 rounded w-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="">All Years</option>
          {Array.from({ length: 10 }, (_, i) => {
            const year = new Date().getFullYear() - i;
            return (
              <option key={year} value={year}>
                {year}
              </option>
            );
          })}
        </select>
      </div>

      {/* Total Spent */}
      <div className="mb-4 p-4 bg-purple-100 dark:bg-purple-800 rounded text-lg font-semibold text-purple-900 dark:text-purple-200">
        Total Spent: ${totalAmount.toFixed(2)}
      </div>

      {/* Transaction List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4">
        {filteredTransactions.map((t) => {
          const categoryName =
            categories.find((c) => c.id === t.category_id)?.name ||
            "Un-categorized";

          return (
            <div
              key={t.id}
              className="transaction-card p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
                  {t.name}
                </h2>
                <p className="text-gray-700 dark:text-gray-200 mb-1">
                  ${t.amount}
                </p>
                <p className="text-gray-500 dark:text-gray-300 mb-1">
                  {t.description}
                </p>
                <p className="text-gray-400 dark:text-gray-400 text-sm">
                  {new Date(t.date).toLocaleDateString()}
                </p>
                <span className="inline-block mt-2 px-2 py-1 text-sm font-medium text-white bg-purple-500 rounded-full">
                  {categoryName}
                </span>
              </div>

              {/* Buttons container - stacked */}
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  className="w-full max-w-full px-4 py-2 bg-purple-400 text-white rounded hover:bg-purple-700 truncate"
                  onClick={() => handleEdit(t)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(t);
                    setShowDeleteModal(true);
                  }}
                  className="w-full max-w-full px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 truncate"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          {/* Background blur */}
          <div className="absolute inset-0 backdrop-blur-sm"></div>

          {/* Modal content */}
          <div className="relative bg-white dark:bg-gray-800 rounded-lg p-6 w-80 shadow-lg z-10">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
              Delete Transaction
            </h2>
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Are you sure you want to delete "{deleteTarget.name}"? This action
              cannot be undone.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-400 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await fetch(`${API_URL}/${deleteTarget.id}`, {
                      method: "DELETE",
                    });
                    setTransactions(
                      transactions.filter((t) => t.id !== deleteTarget.id)
                    );
                    setShowDeleteModal(false);
                    setDeleteTarget(null);
                  } catch (err) {
                    console.error(err);
                    setError("Failed to delete transaction");
                  }
                }}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
