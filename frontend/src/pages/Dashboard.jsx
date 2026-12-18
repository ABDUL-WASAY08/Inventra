import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";
import {
  Plus,
  Minus,
  Pencil,
  Trash2,
  AlertTriangle,
  PackageCheck,
  Boxes,
  RefreshCw,
  Search,
  AlertCircle,
  Check,
  X,
} from "lucide-react";

const DEFAULT_THRESHOLD = 10;

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const loadItems = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) {
        setLoading(true);
      }
      setError("");

      try {
        const data = await api.listItems(search.trim(), { signal });
        setItems(data.items);
        setStats(data.stats);
        return data;
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message);
        }
      } finally {
        if (!signal?.aborted && !silent) {
          setLoading(false);
        }
      }
    },
    [search]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadItems({ signal: controller.signal });
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadItems]);

  const threshold = stats?.lowStockThreshold ?? DEFAULT_THRESHOLD;
  const lowStockItems = useMemo(
    () => items.filter((item) => item.quantity < threshold),
    [items, threshold]
  );
  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const runAction = async (action, successMessage) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(successMessage);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddItem = (event) => {
    event.preventDefault();

    const quantity = Number(newQty);
    const name = newName.trim();

    if (!name || newQty === "") {
      setError("Enter an item name and quantity");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a non-negative whole number");
      return;
    }

    runAction(async () => {
      const data = await api.createItem({ name, quantity });
      setItems((current) => [data.item, ...current]);
      setNewName("");
      setNewQty("");
    }, "Item added successfully");
  };

  const updateStock = (id, delta) => {
    if (saving) {
      return;
    }

    runAction(async () => {
      const data = await api.updateItem(id, { delta });
      setItems((current) => current.map((item) => (item.id === id ? data.item : item)));
    }, "Stock updated");
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditingName(item.name);
    setError("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  const saveItemName = (id) => {
    const name = editingName.trim();

    if (!name) {
      setError("Item name cannot be empty");
      return;
    }

    runAction(async () => {
      const data = await api.updateItem(id, { name });
      setItems((current) => current.map((item) => (item.id === id ? data.item : item)));
      setEditingId(null);
      setEditingName("");
    }, "Item renamed successfully");
  };

  const deleteItem = (id) => {
    if (saving || !window.confirm("Delete this inventory item?")) {
      return;
    }

    runAction(async () => {
      await api.deleteItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
    }, "Item deleted");
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => loadItems()}
              className="flex items-center gap-1 font-semibold hover:underline whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        )}

        {notice && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm">
            {notice}
          </div>
        )}

        {lowStockItems.length > 0 && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Low stock alert</p>
              <p className="text-sm mt-0.5">
                {lowStockItems
                  .map((item) => `${item.name} (${item.quantity} left)`)
                  .join(", ")}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white shadow-sm rounded-xl p-5 flex items-center justify-between border border-gray-100 border-l-4 border-[#7A1C1C]">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Items</p>
              <h3 className="text-3xl font-bold text-[#7A1C1C] mt-1">{items.length}</h3>
            </div>
            <div className="bg-[#7A1C1C]/10 p-3 rounded-lg">
              <Boxes className="w-7 h-7 text-[#7A1C1C]" />
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-xl p-5 flex items-center justify-between border border-gray-100 border-l-4 border-orange-500">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Stock Units</p>
              <h3 className="text-3xl font-bold text-orange-600 mt-1">{totalUnits}</h3>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <PackageCheck className="w-7 h-7 text-orange-500" />
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-xl p-5 flex items-center justify-between border border-gray-100 border-l-4 border-red-600">
            <div>
              <p className="text-sm text-gray-500 font-medium">
                Low Stock (&lt; {threshold})
              </p>
              <h3 className="text-3xl font-bold text-red-600 mt-1">
                {lowStockItems.length}
              </h3>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-7 h-7 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-orange-50/60 border border-orange-200 rounded-xl p-5 mb-8">
          <h2 className="text-lg font-bold text-[#7A1C1C] mb-3">Add New Warehouse Item</h2>
          <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Item Name (e.g., Raspberry Pi 5)"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              required
              className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Initial Qty"
              value={newQty}
              onChange={(event) => setNewQty(event.target.value)}
              required
              className="w-full sm:w-40 px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="bg-[#7A1C1C] hover:bg-[#5E1515] disabled:bg-[#7A1C1C]/50 text-white font-semibold px-6 py-2.5 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-4 h-4 text-orange-400" />
              Add Item
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-[#7A1C1C] text-white px-6 py-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <h2 className="font-bold text-lg">Live Warehouse Inventory</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  placeholder="Search items"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pl-9 pr-3 py-2 rounded-lg text-sm text-gray-800 bg-white w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <span className="text-xs bg-orange-500 px-3 py-1 rounded-full font-medium whitespace-nowrap">
                Threshold: {threshold}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-orange-50 text-[#7A1C1C] text-sm border-b border-orange-200">
                  <th className="py-3 px-6 font-semibold">Item Name</th>
                  <th className="py-3 px-6 font-semibold text-center">Quantity</th>
                  <th className="py-3 px-6 font-semibold text-center">Status</th>
                  <th className="py-3 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-400">
                      Loading inventory...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-400">
                      {search ? "No items match your search." : "No inventory items found. Add one above."}
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const isLowStock = item.quantity < threshold;
                    return (
                      <tr key={item.id} className="hover:bg-orange-50/40 transition">
                        <td className="py-4 px-6 font-medium text-gray-800">
                          {editingId === item.id ? (
                            <input
                              type="text"
                              value={editingName}
                              maxLength={120}
                              autoFocus
                              onChange={(event) => setEditingName(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  saveItemName(item.id);
                                } else if (event.key === "Escape") {
                                  cancelEditing();
                                }
                              }}
                              className="w-full max-w-xs px-3 py-1.5 border border-orange-400 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          ) : (
                            item.name
                          )}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="inline-flex items-center gap-3">
                            <button
                              onClick={() => updateStock(item.id, -1)}
                              disabled={saving}
                              className="p-1.5 rounded-md bg-orange-100 text-[#7A1C1C] hover:bg-orange-200 disabled:opacity-50 transition"
                              title="Decrement (-1)"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 font-bold text-gray-800">{item.quantity}</span>
                            <button
                              onClick={() => updateStock(item.id, 1)}
                              disabled={saving}
                              className="p-1.5 rounded-md bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 transition"
                              title="Increment (+1)"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          {isLowStock ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          {editingId === item.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => saveItemName(item.id)}
                                disabled={saving}
                                className="p-2 text-green-700 hover:bg-green-50 disabled:opacity-50 rounded-lg transition"
                                title="Save Name"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEditing}
                                disabled={saving}
                                className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 rounded-lg transition"
                                title="Cancel Editing"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => startEditing(item)}
                                disabled={saving}
                                className="p-2 text-[#7A1C1C] hover:bg-orange-50 disabled:opacity-50 rounded-lg transition"
                                title="Rename Item"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deleteItem(item.id)}
                                disabled={saving}
                                className="p-2 text-[#7A1C1C] hover:bg-red-50 hover:text-red-600 disabled:opacity-50 rounded-lg transition"
                                title="Delete Item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
