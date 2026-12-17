
import { useEffect, useMemo, useState } from 'react';
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/api';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
  Package,
  SlidersHorizontal,
  Boxes,
  AlertTriangle,
  ImagePlus,
  Tag,
  IndianRupee,
  CheckCircle2
} from 'lucide-react';

const emptyForm = {
  name: '',
  sku: '',
  categoryId: '',
  description: '',
  price: '',
  quantity: '',
  image: '',
  status: 'ACTIVE'
};

const inputClass =
  'mt-2 w-full rounded-xl border border-[#E5E8DD] bg-[#FAFBF7] px-4 py-3 text-sm text-[#263226] outline-none transition focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/30 placeholder:text-[#A6AEA0]';

const labelClass =
  'text-xs font-bold uppercase tracking-wide text-[#66745F]';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);

      const [productRes, categoryRes] = await Promise.all([
        getProducts(),
        getCategories()
      ]);

      setProducts(productRes.data);
      setCategories(categoryRes.data);
      setError('');
    } catch {
      setError('Could not load products. Check that the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === 'ALL' ||
        String(product.categoryId) === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const getCategoryName = (id) => {
    return categories.find(
      (category) => String(category.id) === String(id)
    )?.name || 'Uncategorised';
  };

  const openAdd = () => {
    setForm(emptyForm);
    setSelected(null);
    setError('');
    setModal('form');
  };

  const openEdit = (product) => {
    setSelected(product);

    setForm({
      ...emptyForm,
      ...product,
      categoryId: String(product.categoryId),
      price: String(product.price),
      quantity: String(product.quantity)
    });

    setError('');
    setModal('form');
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const duplicateSku = products.some((product) =>
      product.sku.toLowerCase() === form.sku.trim().toLowerCase() &&
      String(product.id) !== String(selected?.id)
    );

    if (!form.name.trim() || !form.sku.trim() || !form.categoryId) {
      setError('Product name, SKU and category are required.');
      return;
    }

    if (duplicateSku) {
      setError('This SKU already exists. Please use a unique SKU.');
      return;
    }

    if (form.price === '' || Number(form.price) <= 0) {
      setError('Price must be greater than zero.');
      return;
    }

    if (
      form.quantity === '' ||
      Number(form.quantity) < 0 ||
      !Number.isInteger(Number(form.quantity))
    ) {
      setError('Quantity must be a whole number and cannot be negative.');
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    try {
      setSaving(true);

      if (selected) {
        await updateProduct(selected.id, payload);
        setMessage('Product updated successfully.');
      } else {
        await createProduct(payload);
        setMessage('Product added successfully.');
      }

      setModal('');
      await loadData();
    } catch {
      setError('Unable to save product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProduct(product.id);
      setMessage('Product deleted successfully.');
      await loadData();
    } catch {
      setError('Unable to delete product.');
    }
  };

  const activeCount = products.filter(
    (product) => product.status === 'ACTIVE'
  ).length;

  const totalUnits = products.reduce(
    (sum, product) => sum + Number(product.quantity || 0),
    0
  );

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <p className="text-[10px] uppercase tracking-[2px] font-bold text-[#929B8B]">
            INVENTORY / CATALOGUE
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#263226] mt-2">
            Products
          </h1>

          <p className="text-sm text-[#879286] mt-2">
            Keep your product catalogue organized and up to date.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-2 bg-[#263226] hover:bg-[#3B4B38] text-white px-5 py-3 rounded-xl text-sm font-semibold transition shadow-lg shadow-[#263226]/10"
        >
          <Plus size={18} />
          Add Product
        </button>
      </section>

      {/* Messages */}
      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D7E5C4] bg-[#EEF4E6] px-4 py-3 text-sm text-[#526C38]">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} />
            {message}
          </div>

          <button onClick={() => setMessage('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && !modal && (
        <div className="flex items-center gap-2 rounded-xl border border-[#E8C6C2] bg-[#F9E8E6] px-4 py-3 text-sm text-[#A83232]">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      {/* Overview Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E8EADF] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-xs font-medium text-[#879286]">Total Products</p>
            <div className="w-10 h-10 rounded-xl bg-[#E8F0D9] text-[#526C38] flex items-center justify-center">
              <Package size={19} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {products.length}
          </h3>
          <p className="text-xs text-[#929B8B] mt-2">Products in catalogue</p>
        </div>

        <div className="bg-white border border-[#E8EADF] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-xs font-medium text-[#879286]">Active Products</p>
            <div className="w-10 h-10 rounded-xl bg-[#DDECE5] text-[#477B60] flex items-center justify-center">
              <CheckCircle2 size={19} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {activeCount}
          </h3>
          <p className="text-xs text-[#929B8B] mt-2">Currently active</p>
        </div>

        <div className="bg-white border border-[#E8EADF] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-xs font-medium text-[#879286]">Total Stock Units</p>
            <div className="w-10 h-10 rounded-xl bg-[#EAE8F5] text-[#71669B] flex items-center justify-center">
              <Boxes size={19} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {totalUnits}
          </h3>
          <p className="text-xs text-[#929B8B] mt-2">Units across all products</p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="bg-white border border-[#E8EADF] rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={16} className="text-[#71835D]" />
          <h2 className="text-sm font-bold text-[#354333]">
            Find Products
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name..."
              className="w-full border border-[#E5E8DD] bg-[#FAFBF7] rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/20"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-56 border border-[#E5E8DD] bg-[#FAFBF7] rounded-xl px-4 py-3 text-sm text-[#52604E] outline-none focus:border-[#9CB96B]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Product Catalogue */}
      <section className="bg-white border border-[#E8EADF] rounded-[22px] overflow-hidden">

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFF0E9]">
          <div>
            <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
              YOUR COLLECTION
            </p>
            <h2 className="text-lg font-bold text-[#263226] mt-1">
              Product Catalogue
            </h2>
          </div>

          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#66745F] bg-[#F1F4E9] rounded-full px-3 py-2 w-fit">
            <Package size={14} />
            {filteredProducts.length} Products
          </span>
        </div>

        {loading ? (
          <div className="p-14 text-center">
            <div className="w-10 h-10 border-4 border-[#DDE8CC] border-t-[#526C38] rounded-full animate-spin mx-auto" />
            <p className="text-sm text-[#929B8B] mt-4">
              Loading products...
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-14 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F1F4E9] flex items-center justify-center mx-auto">
              <Package className="text-[#899B75]" size={30} />
            </div>

            <p className="font-bold text-[#354333] mt-4">
              No products found
            </p>

            <p className="text-sm text-[#929B8B] mt-2">
              Try changing your search or category filter.
            </p>

            {search === '' && categoryFilter === 'ALL' && (
              <button
                onClick={openAdd}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526C38] hover:text-[#263226]"
              >
                <Plus size={16} /> Add your first product
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F9F4] text-[#929B8B] text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-bold">Product</th>
                  <th className="px-5 py-4 font-bold">SKU</th>
                  <th className="px-5 py-4 font-bold">Category</th>
                  <th className="px-5 py-4 font-bold">Price</th>
                  <th className="px-5 py-4 font-bold">Quantity</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-[#F0F1EB] hover:bg-[#FAFBF7] transition"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-[180px]">
                        <div className="w-11 h-11 rounded-xl bg-[#F1F4E9] overflow-hidden flex items-center justify-center shrink-0">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package size={20} className="text-[#82936E]" />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-[#354333]">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-[#929B8B] mt-1">
                            ID: {product.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-[#899385] whitespace-nowrap">
                      {product.sku}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 bg-[#F1F4E9] text-[#657653] rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap">
                        <Tag size={12} />
                        {getCategoryName(product.categoryId)}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#354333] whitespace-nowrap">
                      ₹{product.price}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`font-semibold ${
                        Number(product.quantity) <= 10
                          ? 'text-[#A83232]'
                          : 'text-[#354333]'
                      }`}>
                        {product.quantity}
                      </span>
                      <span className="text-[10px] text-[#929B8B] ml-1">
                        units
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold ${
                        product.status === 'ACTIVE'
                          ? 'bg-[#E8F0D9] text-[#58713E]'
                          : 'bg-[#F0F1ED] text-[#899385]'
                      }`}>
                        {product.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          title="View details"
                          onClick={() => {
                            setSelected(product);
                            setModal('details');
                          }}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#71835D] hover:bg-[#E8F0D9] transition"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit product"
                          onClick={() => openEdit(product)}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#71835D] hover:bg-[#E8F0D9] transition"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete product"
                          onClick={() => handleDelete(product)}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#A83232] hover:bg-[#F9E8E6] transition"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredProducts.length > 0 && (
          <div className="px-5 py-4 border-t border-[#EFF0E9] flex items-center justify-between">
            <p className="text-xs text-[#929B8B]">
              Showing {filteredProducts.length} of {products.length} products
            </p>
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#899385]">
              StockFlow Catalogue
            </span>
          </div>
        )}
      </section>

      {/* Add / Edit Product Modal */}
      {modal === 'form' && (
        <div className="fixed inset-0 z-50 bg-[#202820]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#FAFBF7] rounded-[24px] w-full max-w-2xl max-h-[94vh] overflow-y-auto shadow-2xl">

            <div className="sticky top-0 z-10 bg-[#FAFBF7] p-5 sm:p-6 border-b border-[#E8EADF] flex justify-between items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
                  PRODUCT MANAGEMENT
                </p>
                <h2 className="font-bold text-xl text-[#263226] mt-1">
                  {selected ? 'Edit Product' : 'Add New Product'}
                </h2>
              </div>

              <button
                onClick={() => setModal('')}
                className="w-10 h-10 rounded-xl bg-white border border-[#E5E8DD] flex items-center justify-center text-[#66745F] hover:bg-[#F0F1EB]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">

              {error && (
                <div className="flex items-center gap-2 bg-[#F9E8E6] border border-[#E8C6C2] text-[#A83232] p-3 rounded-xl text-sm">
                  <AlertTriangle size={17} />
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Product Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>SKU *</label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. ELEC-001"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Price (₹) *</label>
                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
                    />
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Available Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Product Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Write a short product description..."
                />
              </div>

              <div>
                <label className={labelClass}>Product Image URL</label>
                <div className="relative">
                  <ImagePlus
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
                  />
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {form.image && (
                <div className="bg-white border border-[#E8EADF] rounded-xl p-3 flex items-center gap-4">
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="w-16 h-16 object-cover rounded-lg bg-[#F1F4E9]"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#52604E]">
                      Image Preview
                    </p>
                    <p className="text-[10px] text-[#929B8B] mt-1">
                      Product image from the provided URL
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-[#E8EADF]">
                <button
                  type="button"
                  onClick={() => setModal('')}
                  className="px-5 py-3 rounded-xl border border-[#E1E5D9] bg-white text-[#66745F] text-sm font-semibold hover:bg-[#F1F4E9] transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-[#263226] hover:bg-[#3B4B38] disabled:opacity-60 text-white text-sm font-semibold transition"
                >
                  {saving
                    ? 'Saving...'
                    : selected
                      ? 'Save Changes'
                      : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {modal === 'details' && selected && (
        <div className="fixed inset-0 z-50 bg-[#202820]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#FAFBF7] rounded-[24px] w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">

            <div className="p-5 sm:p-6 border-b border-[#E8EADF] flex justify-between items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
                  CATALOGUE
                </p>
                <h2 className="font-bold text-xl text-[#263226] mt-1">
                  Product Details
                </h2>
              </div>

              <button
                onClick={() => setModal('')}
                className="w-10 h-10 rounded-xl bg-white border border-[#E5E8DD] flex items-center justify-center text-[#66745F]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="h-48 rounded-2xl bg-[#F0F2E9] flex items-center justify-center overflow-hidden">
                {selected.image ? (
                  <img
                    src={selected.image}
                    alt={selected.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Package size={55} className="text-[#A2B28E]" />
                )}
              </div>

              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-bold text-[#263226]">
                      {selected.name}
                    </h3>
                    <p className="text-xs text-[#929B8B] mt-2">
                      Product ID: {selected.id}
                    </p>
                  </div>

                  <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold shrink-0 ${
                    selected.status === 'ACTIVE'
                      ? 'bg-[#E8F0D9] text-[#58713E]'
                      : 'bg-[#F0F1ED] text-[#899385]'
                  }`}>
                    {selected.status}
                  </span>
                </div>

                <p className="text-sm text-[#778271] leading-6 mt-4">
                  {selected.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  ['SKU', selected.sku],
                  ['Category', getCategoryName(selected.categoryId)],
                  ['Price', `₹${selected.price}`],
                  ['Available Quantity', `${selected.quantity} units`]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-white border border-[#E8EADF] rounded-xl p-4"
                  >
                    <p className="text-[10px] uppercase tracking-wide font-bold text-[#929B8B]">
                      {label}
                    </p>
                    <p className="text-sm font-bold text-[#354333] mt-2 break-words">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => openEdit(selected)}
                className="w-full flex items-center justify-center gap-2 bg-[#263226] hover:bg-[#3B4B38] text-white rounded-xl py-3.5 text-sm font-semibold transition"
              >
                <Pencil size={16} />
                Edit Product
              </button>

              <button
                onClick={() => setModal('')}
                className="w-full text-sm text-[#929B8B] hover:text-[#52604E] py-1"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
