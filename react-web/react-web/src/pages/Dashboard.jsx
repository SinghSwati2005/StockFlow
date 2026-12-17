
import { useEffect, useState } from 'react';
import {
  getProducts,
  getCategories,
  getInventory
} from '../services/api';

import {
  Package,
  Tags,
  Boxes,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Sparkles,
  RefreshCw
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, subtitle, index }) => {
  const accents = [
    'bg-[#E8F0D9] text-[#526C38]',
    'bg-[#EAE8F5] text-[#71669B]',
    'bg-[#DDECE5] text-[#477B60]',
    'bg-[#F7E9D9] text-[#B47739]'
  ];

  return (
    <div className="bg-white rounded-[22px] border border-[#E8EADF] p-5 sm:p-6 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#263226]/5 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#879286]">{title}</p>
          <h3 className="text-3xl sm:text-4xl font-bold text-[#263226] mt-3 tracking-tight">
            {value}
          </h3>
        </div>

        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accents[index]}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-[#EFF0E9]">
        <span className="text-xs text-[#899385]">{subtitle}</span>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const [productRes, categoryRes, inventoryRes] = await Promise.all([
        getProducts(),
        getCategories(),
        getInventory()
      ]);

      setProducts(productRes.data);
      setCategories(categoryRes.data);
      setInventory(inventoryRes.data);
    } catch (err) {
      setError('Unable to load dashboard data. Check whether the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#E8F0D9] flex items-center justify-center animate-pulse">
          <Boxes size={24} className="text-[#526C38]" />
        </div>
        <p className="text-sm text-[#879286]">Preparing your inventory overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-100 rounded-2xl p-8 text-center">
        <AlertTriangle size={30} className="text-red-500 mx-auto mb-3" />
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={loadDashboard}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#263226] text-white text-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  const totalStock = inventory.reduce(
    (sum, item) => sum + Number(item.availableStock || 0), 0
  );

  const lowStock = inventory.filter(
    (item) => Number(item.availableStock) <= Number(item.lowStockThreshold)
  );

  const stats = [
    {
      title: 'Total Products',
      value: products.length,
      icon: Package,
      subtitle: 'Products in your catalogue'
    },
    {
      title: 'Categories',
      value: categories.length,
      icon: Tags,
      subtitle: 'Organized product groups'
    },
    {
      title: 'Total Stock Units',
      value: totalStock,
      icon: Boxes,
      subtitle: 'Units currently available'
    },
    {
      title: 'Low Stock Alerts',
      value: lowStock.length,
      icon: AlertTriangle,
      subtitle: 'Products needing attention'
    }
  ];

  return (
    <div className="space-y-8 sm:space-y-10">

      {/* Welcome Section */}
      <section className="relative overflow-hidden bg-[#263226] rounded-[28px] p-6 sm:p-9 text-white">
        <div className="absolute -right-10 -top-24 w-72 h-72 rounded-full border-35 border-white/5" />
        <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-[#C4E77A]/10 blur-2xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-[#C4E77A] text-xs font-semibold mb-5">
              <Sparkles size={14} />
              YOUR INVENTORY AT A GLANCE
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Good to see you.
            </h1>

            <p className="text-sm sm:text-base text-[#C0C9BA] mt-3 max-w-lg leading-6">
              Here's what's happening with your inventory today. Keep track of your products, stock levels and business operations.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 border border-white/10 rounded-2xl px-4 py-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#C4E77A] text-[#263226] flex items-center justify-center">
              <Activity size={19} />
            </div>
            <div>
              <p className="text-xs text-[#C0C9BA]">System status</p>
              <p className="text-sm font-semibold text-[#C4E77A]">Live API Data</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[2px] font-bold text-[#929B8B]">
              PERFORMANCE
            </p>
            <h2 className="text-xl font-bold text-[#263226] mt-1">
              Inventory Overview
            </h2>
          </div>

          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 text-xs font-semibold text-[#66745B] bg-white border border-[#E6E8DE] px-3 py-2.5 rounded-xl hover:bg-[#EDF1E5] transition"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <StatCard
              key={stat.title}
              {...stat}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Products and Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recent Products */}
        <div className="xl:col-span-2 bg-white rounded-3xl border border-[#E8EADF] overflow-hidden">
          <div className="p-5 sm:p-6 flex items-center justify-between border-b border-[#EFF0E9]">
            <div>
              <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
                CATALOGUE
              </p>
              <h2 className="text-lg font-bold text-[#263226] mt-1">
                Recent Products
              </h2>
            </div>

            <div className="w-10 h-10 rounded-xl bg-[#E8F0D9] text-[#526C38] flex items-center justify-center">
              <Package size={19} />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F9F4] text-[#929B8B] text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-bold">Product</th>
                  <th className="px-5 py-4 font-bold">SKU</th>
                  <th className="px-5 py-4 font-bold">Price</th>
                  <th className="px-5 py-4 font-bold">Stock</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                </tr>
              </thead>

              <tbody>
                {[...products].reverse().slice(0, 5).map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-[#F0F1EB] hover:bg-[#FAFBF7] transition"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#354333] min-w-27.5">
                        {product.name}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-xs text-[#899385]">
                      {product.sku}
                    </td>

                    <td className="px-5 py-4 font-medium text-[#354333] whitespace-nowrap">
                      ₹{product.price}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#354333]">
                      {product.quantity}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full ${
                        product.status === 'ACTIVE'
                          ? 'bg-[#E8F0D9] text-[#58713E]'
                          : 'bg-[#F0F1ED] text-[#899385]'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-10 text-sm text-[#929B8B]">
                      No products added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-4 border-t border-[#EFF0E9] flex items-center justify-between">
            <p className="text-xs text-[#929B8B]">
              Showing latest {Math.min(products.length, 5)} products
            </p>
            <span className="text-xs font-semibold text-[#71835D] flex items-center gap-1">
              Catalogue Overview <ArrowUpRight size={14} />
            </span>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-[#F0F2E9] rounded-3xl border border-[#E3E8D9] overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#E0E6D7]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[2px] text-[#879276] font-bold">
                  ATTENTION
                </p>
                <h2 className="text-lg font-bold text-[#263226] mt-1">
                  Stock Alerts
                </h2>
              </div>

              <div className="w-10 h-10 rounded-xl bg-[#F7E9D9] text-[#B47739] flex items-center justify-center">
                <AlertTriangle size={19} />
              </div>
            </div>

            <p className="text-xs text-[#899385] mt-3">
              Products at or below 10 units
            </p>
          </div>

          <div className="p-5 space-y-3">
            {lowStock.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-[#DDEBD1] rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <TrendingUp size={22} className="text-[#58713E]" />
                </div>
                <p className="text-sm font-semibold text-[#52634A]">
                  All stocks look good!
                </p>
                <p className="text-xs text-[#929B8B] mt-1">
                  No low-stock products.
                </p>
              </div>
            ) : (
              lowStock.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 bg-white rounded-2xl p-3.5 border border-[#E8EADF]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#354333] truncate">
                      {item.productName}
                    </p>
                    <p className="text-[10px] text-[#929B8B] mt-1">
                      {item.sku}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#B47739]">
                      {item.availableStock}
                    </p>
                    <p className="text-[10px] text-[#929B8B]">units left</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Inventory Distribution */}
      <section className="bg-white rounded-3xl border border-[#E8EADF] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
          <div>
            <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
              STOCK BREAKDOWN
            </p>
            <h2 className="text-xl font-bold text-[#263226] mt-1">
              Inventory Distribution
            </h2>
            <p className="text-xs text-[#929B8B] mt-1">
              Stock levels across your products
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#F1F4E9] rounded-xl px-3 py-2 text-xs font-semibold text-[#657653]">
            <Boxes size={15} />
            {totalStock} Total Units
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
          {inventory.slice(0, 10).map((item) => {
            const percentage = totalStock
              ? Math.min((item.availableStock / totalStock) * 100, 100)
              : 0;

            const isLow =
              Number(item.availableStock) <= Number(item.lowStockThreshold);

            return (
              <div key={item.productId}>
                <div className="flex justify-between items-center gap-3 mb-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#354333] truncate">
                      {item.productName}
                    </p>
                    <p className="text-[10px] text-[#929B8B] mt-0.5">
                      {item.sku}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#354333]">
                      {item.availableStock}
                    </p>
                    <p className="text-[10px] text-[#929B8B]">units</p>
                  </div>
                </div>

                <div className="h-2.5 bg-[#F0F1EB] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isLow ? 'bg-[#D6A15F]' : 'bg-[#A8C96A]'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}

          {inventory.length === 0 && (
            <p className="text-sm text-[#929B8B]">
              No inventory information available.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
