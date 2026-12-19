import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";
import {
  AlertCircle,
  AlertTriangle,
  Boxes,
  Check,
  ChevronRight,
  Download,
  Minus,
  PackageCheck,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

const DEFAULT_THRESHOLD = 10;

const statusFor = (item, threshold) =>
  item.quantity === 0 ? "out" : item.quantity < threshold ? "low" : "in";

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [view, setView] = useState("dashboard");
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);
  const [thresholdDraft, setThresholdDraft] = useState(DEFAULT_THRESHOLD);
  const [thresholdOpen, setThresholdOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState("default");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newQty, setNewQty] = useState("");
  const [editing, setEditing] = useState(null);
  const [activity, setActivity] = useState([]);

  const loadItems = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const data = await api.listItems("", { signal });
      setItems(data.items);
      setThreshold(data.stats?.lowStockThreshold ?? DEFAULT_THRESHOLD);
      setThresholdDraft(data.stats?.lowStockThreshold ?? DEFAULT_THRESHOLD);
    } catch (requestError) {
      if (requestError.name !== "AbortError") setError(requestError.message);
    } finally {
      if (!signal?.aborted && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      loadItems({ signal: controller.signal });
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadItems]);

  useEffect(() => {
    const handleView = (event) => setView(event.detail);
    window.addEventListener("inventra:view", handleView);
    return () => window.removeEventListener("inventra:view", handleView);
  }, []);

  const addActivity = (action, target, details) => {
    setActivity((current) => [
      { id: crypto.randomUUID?.() || Date.now(), timestamp: new Date(), action, target, details },
      ...current,
    ].slice(0, 100));
  };

  const categories = useMemo(
    () => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(),
    [items]
  );

  const lowStockItems = useMemo(
    () => items.filter((item) => item.quantity < threshold),
    [items, threshold]
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = items.filter((item) => {
      const matchesSearch = !query ||
        item.name.toLower?.().includes(query) ||
        item.category?.toLower?.().includes(query);
      const matchesStatus = statusFilter === "all" || statusFor(item, threshold) === statusFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });

    if (sort === "qty-asc") result = [...result].sort((a, b) => a.quantity - b.quantity);
    if (sort === "qty-desc") result = [...result].sort((a, b) => b.quantity - a.quantity);
    if (sort === "name-asc") result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "updated-desc") result = [...result].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return result;
  }, [items, search, statusFilter, categoryFilter, sort, threshold]);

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

  const handleAdd = (event) => {
    event.preventDefault();
    const name = newName.trim();
    const category = newCategory.trim();
    const quantity = Number(newQty);
    if (!name || !category || newQty === "") {
      setError("Enter an item name, category, and quantity");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a non-negative whole number");
      return;
    }
    runAction(async () => {
      const data = await api.createItem({ name, category, quantity });
      setItems((current) => [data.item, ...current]);
      setNewName("");
      setNewCategory("");
      setNewQty("");
      addActivity("Added", name, `Created with ${quantity} units`);
    }, "Item added successfully");
  };

  const updateStock = (item, delta) => {
    if (saving) return;
    runAction(async () => {
      const data = await api.updateStock(item.id, { delta });
      setItems((current) => current.map((entry) => entry.id === item.id ? data.item : entry));
      addActivity(delta > 0 ? "Restocked" : "Adjusted", item.name, `${delta > 0 ? "+" : ""}${delta} units`);
    }, "Stock updated");
  };

  const deleteItem = (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    runAction(async () => {
      await api.deleteItem(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      addActivity("Deleted", item.name, "Removed from inventory");
    }, "Item deleted");
  };

  const saveEdit = (event) => {
    event.preventDefault();
    if (!editing.name.trim() || !editing.category.trim()) return;
    runAction(async () => {
      const data = await api.updateItem(editing.id, {
        name: editing.name.trim(),
        category: editing.category.trim(),
        quantity: editing.quantity,
      });
      setItems((current) => current.map((item) => item.id === editing.id ? data.item : item));
      addActivity("Updated", editing.name, "Item details changed");
      setEditing(null);
    }, "Item updated");
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSort("default");
  };

  const exportCsv = () => {
    const rows = [["Name", "Category", "Quantity"], ...filteredItems.map((item) => [item.name, item.category || "", item.quantity])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inventra-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const applyThreshold = () => {
    const value = Math.max(1, Number(thresholdDraft) || 1);
    setThreshold(value);
    setThresholdDraft(value);
    setThresholdOpen(false);
    addActivity("Threshold", "Global threshold", `Updated to ${value} units`);
  };

  const restockAll = () => {
    lowStockItems.forEach((item) => {
      if (item.quantity < threshold) {
        api.updateStock(item.id, { delta: threshold - item.quantity }).then((data) => {
          setItems((current) => current.map((entry) => entry.id === item.id ? data.item : entry));
        });
      }
    });
    addActivity("Restocked", "Low-stock items", `Restocked all to threshold ${threshold}`);
  };

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const inCount = items.filter((item) => statusFor(item, threshold) === "in").length;
  const outCount = items.filter((item) => statusFor(item, threshold) === "out").length;
  const lowCount = lowStockItems.filter((item) => item.quantity > 0).length;
  const statusCounts = { all: items.length, in: inCount, low: lowCount, out: outCount };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {error && (
          <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</span>
            <button type="button" onClick={() => loadItems()} className="font-semibold flex items-center gap-1"><RefreshCw className="w-4 h-4" />Retry</button>
          </div>
        )}
        {notice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
            <Check className="w-4 h-4" />{notice}
          </div>
        )}

        {view === "dashboard" && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
              <div className="card-elevated rounded-2xl p-5 flex justify-between border-l-4 border-l-[#6e0f06]">
                <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Items</p><p className="text-3xl font-extrabold text-[#6e0f06] mt-2 tabular-nums">{items.length}</p><p className="text-xs text-slate-500 mt-1">Across {categories.length} categories</p></div>
                <div className="w-11 h-11 rounded-xl bg-[#6e0f06]/10 text-[#6e0f06] flex items-center justify-center"><Boxes className="w-6 h-6" /></div>
              </div>
              <div className="card-elevated rounded-2xl p-5 border-l-4 border-l-orange-500">
                <div className="flex justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Stock Units</p><p className="text-3xl font-extrabold text-orange-600 mt-2 tabular-nums">{totalUnits}</p></div><div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center"><PackageCheck className="w-6 h-6" /></div></div>
                <div className="h-1.5 flex rounded-full overflow-hidden bg-slate-100 mt-4">
                  <div className="bg-emerald-500" style={{ width: `${items.length ? inCount / items.length * 100 : 0}%` }} />
                  <div className="bg-orange-500" style={{ width: `${items.length ? lowCount / items.length * 100 : 0}%` }} />
                  <div className="bg-rose-500" style={{ width: `${items.length ? outCount / items.length * 100 : 0}%` }} />
                </div>
              </div>
              <button type="button" onClick={() => setView("lowstock")} className="card-elevated rounded-2xl p-5 flex justify-between text-left border-l-4 border-l-rose-500">
                <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Low Stock (&lt; {threshold})</p><p className="text-3xl font-extrabold text-rose-600 mt-2 tabular-nums">{lowStockItems.length}</p><p className="text-xs text-rose-600/80 mt-1">Click to filter alerts <ChevronRight className="w-3 h-3 inline" /></p></div>
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"><AlertTriangle className="w-6 h-6" /></div>
              </button>
            </section>

            <section className="bg-[#fff8f1] border border-orange-200 rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#6e0f06] mb-4 flex items-center gap-2"><PackageCheck className="w-5 h-5 text-orange-600" />Add New Warehouse Item</h2>
              <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                <input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Item Name (e.g., Raspberry Pi 5)" className="lg:col-span-5 px-3.5 py-2.5 text-sm bg-white rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/30" />
                <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} list="categories" placeholder="Category" className="lg:col-span-3 px-3.5 py-2.5 text-sm bg-white rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/30" />
                <datalist id="categories">{["Microcontrollers", "Single-Board Computers", "Sensors", "Actuators", "Displays", "Power & Cables"].map((category) => <option key={category} value={category} />)}</datalist>
                <input type="number" min="0" step="1" value={newQty} onChange={(event) => setNewQty(event.target.value)} placeholder="Initial Qty" className="lg:col-span-2 px-3.5 py-2.5 text-sm bg-white rounded-xl border border-slate-300 tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-500/30" />
                <button type="submit" disabled={saving} className="lg:col-span-2 px-4 py-2.5 rounded-xl bg-[#6e0f06] hover:bg-[#8a150a] text-white font-semibold text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"><Plus className="w-4 h-4" />Add Item</button>
              </form>
            </section>

            <section className="card-elevated rounded-2xl overflow-hidden">
              <div className="bg-inventra-maroon px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3"><h2 className="text-base sm:text-lg font-bold text-white">Live Warehouse Inventory</h2><span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15">{filteredItems.length} items</span></div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[210px] sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or category..." className="w-full pl-9 pr-8 py-1.5 text-sm bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    {search && <button type="button" onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"><X className="w-4 h-4" /></button>}
                  </div>
                  <div className="relative">
                    <button type="button" onClick={() => setThresholdOpen((open) => !open)} className="px-3 py-1.5 rounded-full bg-inventra-orange text-white text-xs font-bold tabular-nums">Threshold: {threshold}</button>
                    {thresholdOpen && (
                      <div className="absolute right-0 mt-2 w-72 bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 p-4 z-40 animate-in-pop">
                        <p className="text-sm font-bold mb-3">Configure Threshold</p>
                        <div className="grid grid-cols-4 gap-1.5 mb-3">{[5, 10, 15, 20].map((value) => <button type="button" key={value} onClick={() => setThresholdDraft(value)} className="py-1.5 rounded-lg text-xs font-bold border border-slate-200 hover:border-orange-400">{value}</button>)}</div>
                        <input type="range" min="1" max="40" value={thresholdDraft} onChange={(event) => setThresholdDraft(event.target.value)} className="w-full accent-orange-600 mb-3" />
                        <button type="button" onClick={applyThreshold} className="w-full py-2 rounded-xl bg-[#6e0f06] text-white text-xs font-bold">Apply Rolling Update</button>
                      </div>
                    )}
                  </div>
                  <button type="button" onClick={exportCsv} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-semibold"><Download className="w-3.5 h-3.5" />Export CSV</button>
                </div>
              </div>

              <div className="bg-[#fafafb] border-b border-slate-200 px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {[["all", "All"], ["in", "In Stock"], ["low", "Low Stock"], ["out", "Out of Stock"]].map(([value, label]) => (
                    <button type="button" key={value} onClick={() => setStatusFilter(value)} className={`px-3 py-1 rounded-full text-xs font-semibold border tabular-nums ${statusFilter === value ? "bg-[#6e0f06] text-white border-[#6e0f06]" : "bg-white text-slate-600 border-slate-200"}`}>{label} <span className="opacity-75">{statusCounts[value]}</span></button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg"><option value="all">All Categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select>
                  <select value={sort} onChange={(event) => setSort(event.target.value)} className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg"><option value="default">Sort: Default</option><option value="qty-asc">Quantity: Low to High</option><option value="qty-desc">Quantity: High to Low</option><option value="name-asc">Name: A to Z</option></select>
                  {(search || statusFilter !== "all" || categoryFilter !== "all") && <button type="button" onClick={resetFilters} className="text-xs font-semibold text-[#6e0f06]">Reset</button>}
                </div>
              </div>

              <div className="table-scroll overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead><tr className="border-b border-slate-200 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-[#6e0f06]"><th className="py-3 px-5">Item Name</th><th className="py-3 px-4">Category</th><th className="py-3 px-4 text-center">Quantity</th><th className="py-3 px-4 text-center">Status</th><th className="py-3 px-5 text-right">Actions</th></tr></thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loading ? <tr><td colSpan="5" className="py-10 text-center text-slate-400">Loading inventory...</td></tr> :
                      filteredItems.map((item) => {
                        const status = statusFor(item, threshold);
                        return (
                          <tr key={item.id} className="hover:bg-orange-50/30">
                            <td className="py-4 px-5 font-semibold text-slate-800">{item.name}</td>
                            <td className="py-4 px-4 text-slate-600">{item.category || "-"}</td>
                            <td className="py-4 px-4"><div className="flex items-center justify-center gap-3"><button type="button" onClick={() => updateStock(item, -1)} disabled={saving || item.quantity === 0} className="w-8 h-8 rounded-lg bg-orange-100 text-[#6e0f06] flex items-center justify-center disabled:opacity-40"><Minus className="w-4 h-4" /></button><span className="w-8 text-center font-bold tabular-nums">{item.quantity}</span><button type="button" onClick={() => updateStock(item, 1)} disabled={saving} className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center"><Plus className="w-4 h-4" /></button></div></td>
                            <td className="py-4 px-4 text-center"><span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${status === "in" ? "bg-emerald-100 text-emerald-700" : status === "low" ? "bg-orange-100 text-orange-700" : "bg-rose-100 text-rose-700"}`}>{status === "in" ? "In Stock" : status === "low" ? "Low Stock" : "Out of Stock"}</span></td>
                            <td className="py-4 px-5"><div className="flex justify-end gap-1"><button type="button" onClick={() => setEditing({ ...item, quantity: item.quantity })} className="p-2 text-[#6e0f06] hover:bg-orange-50 rounded-lg"><Pencil className="w-4 h-4" /></button><button type="button" onClick={() => deleteItem(item)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button></div></td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
                {!loading && filteredItems.length === 0 && <div className="py-14 text-center"><h3 className="text-sm font-bold text-slate-800">No matching items found</h3><button type="button" onClick={resetFilters} className="mt-4 px-4 py-2 rounded-xl bg-[#6e0f06] text-white text-xs font-semibold">Clear Filters</button></div>}
              </div>
              <div className="px-5 py-3 bg-[#fafafb] border-t border-slate-200 text-xs text-slate-500">Showing {filteredItems.length} of {items.length} items</div>
            </section>
          </div>
        )}

        {view === "lowstock" && (
          <section className="space-y-5">
            <div className="card-elevated rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-rose-500"><div><h1 className="text-lg font-extrabold text-slate-900">Low Stock Alerts <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700">{lowStockItems.length}</span></h1><p className="text-xs text-slate-500 mt-1">Items below the active threshold of <b className="text-[#6e0f06]">{threshold}</b> units.</p></div><button type="button" onClick={restockAll} disabled={!lowStockItems.length} className="px-4 py-2.5 rounded-xl bg-[#6e0f06] text-white text-xs font-bold disabled:opacity-50">Restock All to Threshold</button></div>
            {lowStockItems.length ? <div className="space-y-3">{[...lowStockItems].sort((a, b) => a.quantity - b.quantity).map((item) => <div key={item.id} className="card-elevated rounded-2xl p-4 flex items-center justify-between"><div><p className="font-bold text-slate-900">{item.name}</p><p className="text-xs text-slate-500">{item.category || "Uncategorized"}</p></div><div className="flex items-center gap-3"><span className="text-sm font-bold text-rose-600 tabular-nums">{item.quantity} units</span><button type="button" onClick={() => updateStock(item, threshold - item.quantity)} className="px-3 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-bold">Restock</button></div></div>)}</div> :
              <div className="card-elevated rounded-2xl py-16 text-center"><div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3"><Check className="w-7 h-7" /></div><h3 className="font-bold">All Stock Levels Healthy</h3></div>}
          </section>
        )}

        {view === "activity" && (
          <section className="card-elevated rounded-2xl overflow-hidden">
            <div className="bg-inventra-maroon px-5 py-4 flex items-center justify-between"><h1 className="text-base font-bold text-white">Stock &amp; System Activity Log</h1><button type="button" onClick={() => setActivity([])} className="px-3 py-1.5 rounded-xl bg-white/15 text-white text-xs">Clear Log</button></div>
            {activity.length ? <div className="divide-y divide-slate-100">{activity.map((entry) => <div key={entry.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-5 py-3 text-sm"><span className="text-slate-500 text-xs">{entry.timestamp.toLocaleString()}</span><b className="text-[#6e0f06]">{entry.action}</b><span><b>{entry.target}</b><span className="text-slate-500"> — {entry.details}</span></span></div>)}</div> : <div className="py-14 text-center"><p className="text-sm font-bold text-slate-700">No activity recorded yet</p></div>}
          </section>
        )}
      </main>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}>
          <form onSubmit={saveEdit} className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in-pop">
            <div className="bg-inventra-maroon px-5 py-3.5 flex items-center justify-between text-white"><h2 className="text-sm font-bold">Edit Warehouse Item</h2><button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4" /></button></div>
            <div className="p-5 space-y-4">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">Item Name</label><input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300" /></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs font-semibold text-slate-700 mb-1">Category</label><input value={editing.category || ""} onChange={(event) => setEditing({ ...editing, category: event.target.value })} className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300" /></div><div><label className="block text-xs font-semibold text-slate-700 mb-1">Quantity</label><input type="number" min="0" value={editing.quantity} onChange={(event) => setEditing({ ...editing, quantity: Number(event.target.value) })} className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300" /></div></div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">Cancel</button><button type="submit" className="px-4 py-2 rounded-xl bg-[#6e0f06] text-white text-xs font-bold">Save Changes</button></div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
