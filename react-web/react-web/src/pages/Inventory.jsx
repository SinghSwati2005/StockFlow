
import { useEffect, useState } from 'react';
import {
  getInventory,
  adjustInventory
} from '../services/api';
import {
  Warehouse,
  Plus,
  Minus,
  RefreshCw,
  AlertTriangle,
  History,
  X,
  Package
} from 'lucide-react';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [modal, setModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [type, setType] = useState('ADD');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await getInventory();
      setInventory(response.data);
      setError('');
    } catch {
      setError('Unable to load inventory. Check whether the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const totalStock = inventory.reduce(
    (sum, item) => sum + item.availableStock, 0
  );

  const lowStock = inventory.filter(
    (item) => item.availableStock <= item.lowStockThreshold
  );

  const openAdjustment = (product, adjustmentType) => {
    setSelectedProduct(String(product.productId));
    setType(adjustmentType);
    setQuantity('');
    setNote('');
    setError('');
    setModal(true);
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Enter a valid positive whole number.');
      return;
    }

    const product = inventory.find(
      (item) => item.productId === Number(selectedProduct)
    );

    if (!product) {
      setError('Please select a valid product.');
      return;
    }

    if (type === 'REDUCE' && amount > product.availableStock) {
      setError('Reduction cannot exceed the available stock.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await adjustInventory({
        productId: Number(selectedProduct),
        type,
        quantity: amount,
        note: note.trim()
      });

      setMessage(response.data.message);
      setModal(false);
      await loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Stock adjustment failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const movements = inventory
    .flatMap((item) => item.movements.map((movement) => ({
      ...movement,
      productName: item.productName,
      sku: item.sku
    })))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Stock control</p>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track stock levels and inventory movements.
          </p>
        </div>

        <button onClick={loadInventory}
          className="flex items-center justify-center gap-2 border bg-white px-4 py-3 rounded-xl text-sm text-slate-600 hover:bg-slate-50">
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {message && (
        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl text-sm flex justify-between">
          {message}
          <button onClick={() => setMessage('')}><X size={16} /></button>
        </div>
      )}

      {error && !modal && (
        <div className="bg-red-50 text-red-700 p-3 rounded-xl text-sm">{error}</div>
      )}

      <div className="grid sm:grid-cols-3 gap-5">
        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Total Stock Units</p>
            <Warehouse className="text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mt-3">{totalStock}</h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Products Tracked</p>
            <Package className="text-purple-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mt-3">{inventory.length}</h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Low Stock Alerts</p>
            <AlertTriangle className="text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-orange-600 mt-3">{lowStock.length}</h2>
        </div>
      </div>

      <section className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-slate-800">Stock Overview</h2>
            <p className="text-xs text-slate-400 mt-1">
              Manage quantities for each product.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading inventory...</p>
        ) : inventory.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No inventory available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Product</th>
                  <th className="px-5 py-4 font-medium">SKU</th>
                  <th className="px-5 py-4 font-medium">Available Stock</th>
                  <th className="px-5 py-4 font-medium">Stock Status</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const isLow = item.availableStock <= item.lowStockThreshold;

                  return (
                    <tr key={item.productId} className="border-t hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {item.productName}
                      </td>
                      <td className="px-5 py-4 text-slate-500">{item.sku}</td>
                      <td className="px-5 py-4 font-semibold">{item.availableStock}</td>
                      <td className="px-5 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          isLow
                            ? 'bg-orange-50 text-orange-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {isLow ? 'LOW STOCK' : 'IN STOCK'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openAdjustment(item, 'ADD')}
                            className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg text-xs"
                          >
                            <Plus size={14} /> Add
                          </button>
                          <button
                            onClick={() => openAdjustment(item, 'REDUCE')}
                            className="flex items-center gap-1 bg-red-50 text-red-700 px-3 py-2 rounded-lg text-xs"
                          >
                            <Minus size={14} /> Reduce
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b flex items-center gap-2">
          <History size={19} className="text-blue-600" />
          <div>
            <h2 className="font-semibold text-slate-800">Stock Movement History</h2>
            <p className="text-xs text-slate-400 mt-1">
              Record of previous stock adjustments.
            </p>
          </div>
        </div>

        {movements.length === 0 ? (
          <p className="p-8 text-center text-slate-400 text-sm">
            No stock movements recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Product</th>
                  <th className="px-5 py-4 font-medium">Movement</th>
                  <th className="px-5 py-4 font-medium">Quantity</th>
                  <th className="px-5 py-4 font-medium">Previous Stock</th>
                  <th className="px-5 py-4 font-medium">New Stock</th>
                  <th className="px-5 py-4 font-medium">Note</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id} className="border-t">
                    <td className="px-5 py-4 text-slate-500">
                      {new Date(movement.date).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 font-medium">{movement.productName}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        movement.type === 'ADD'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}>
                        {movement.type}
                      </span>
                    </td>
                    <td className="px-5 py-4">{movement.quantity}</td>
                    <td className="px-5 py-4">{movement.previousStock}</td>
                    <td className="px-5 py-4 font-semibold">{movement.newStock}</td>
                    <td className="px-5 py-4 text-slate-500">{movement.note || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-5 border-b flex justify-between items-center">
              <h2 className="font-bold text-lg">
                {type === 'ADD' ? 'Add Stock' : 'Reduce Stock'}
              </h2>
              <button onClick={() => setModal(false)}><X /></button>
            </div>

            <form onSubmit={handleAdjustment} className="p-5 space-y-4">
              {error && (
                <p className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</p>
              )}

              <div>
                <label className="text-sm font-medium text-slate-600">Product</label>
                <select value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="mt-1 w-full border rounded-lg p-3 text-sm bg-white">
                  {inventory.map((item) => (
                    <option key={item.productId} value={item.productId}>
                      {item.productName} ({item.availableStock} available)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-600">Quantity</label>
                <input type="number" min="1" step="1" value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  className="mt-1 w-full border rounded-lg p-3 text-sm" required />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-600">Note (optional)</label>
                <textarea value={note} onChange={(e) => setNote(e.target.value)}
                  rows="2" placeholder="Reason for stock adjustment"
                  className="mt-1 w-full border rounded-lg p-3 text-sm" />
              </div>

              <button type="submit" disabled={submitting}
                className={`w-full py-3 rounded-lg text-white text-sm font-medium ${
                  type === 'ADD' ? 'bg-emerald-600' : 'bg-red-600'
                } disabled:opacity-50`}>
                {submitting ? 'Processing...' : type === 'ADD' ? 'Confirm Stock Addition' : 'Confirm Stock Reduction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
