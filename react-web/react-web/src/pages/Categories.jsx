
import { useEffect, useMemo, useState } from 'react';
import {
  getCategories,
  getProducts,
  createCategory,
  updateCategory,
  deleteCategory
} from '../services/api';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tags,
  Package,
  SlidersHorizontal,
  AlertTriangle,
  CheckCircle2,
  Layers3,
  ArrowUpRight,
  FolderOpen
} from 'lucide-react';

const emptyForm = {
  name: '',
  description: '',
  status: 'ACTIVE'
};

const inputClass =
  'mt-2 w-full rounded-xl border border-[#E5E8DD] bg-[#FAFBF7] px-4 py-3 text-sm text-[#263226] outline-none transition focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/30 placeholder:text-[#A6AEA0]';

const labelClass =
  'text-xs font-bold uppercase tracking-wide text-[#66745F]';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);

      const [categoryRes, productRes] = await Promise.all([
        getCategories(),
        getProducts()
      ]);

      setCategories(categoryRes.data);
      setProducts(productRes.data);
      setError('');
    } catch {
      setError('Unable to load categories. Check the API server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCategories = useMemo(
    () =>
      categories.filter((category) =>
        category.name.toLowerCase().includes(search.toLowerCase())
      ),
    [categories, search]
  );

  const getProductCount = (categoryId) =>
    products.filter(
      (product) => String(product.categoryId) === String(categoryId)
    ).length;

  const openAdd = () => {
    setSelected(null);
    setForm(emptyForm);
    setError('');
    setModal(true);
  };

  const openEdit = (category) => {
    setSelected(category);

    setForm({
      name: category.name,
      description: category.description || '',
      status: category.status
    });

    setError('');
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === form.name.trim().toLowerCase() &&
        String(category.id) !== String(selected?.id)
    );

    if (duplicate) {
      setError('A category with this name already exists.');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        status: form.status
      };

      if (selected) {
        await updateCategory(selected.id, payload);
        setMessage('Category updated successfully.');
      } else {
        await createCategory(payload);
        setMessage('Category created successfully.');
      }

      setModal(false);
      await loadData();
    } catch {
      setError('Unable to save category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const usedByProducts = getProductCount(category.id);

    if (usedByProducts > 0) {
      setError(
        `Cannot delete "${category.name}". It is assigned to ${usedByProducts} product(s).`
      );
      return;
    }

    if (!window.confirm(`Delete category "${category.name}"?`)) return;

    try {
      await deleteCategory(category.id);
      setMessage('Category deleted successfully.');
      await loadData();
    } catch {
      setError('Unable to delete category.');
    }
  };

  const activeCount = categories.filter(
    (category) => category.status === 'ACTIVE'
  ).length;

  const assignedCount = categories.filter(
    (category) => getProductCount(category.id) > 0
  ).length;

  const unassignedCount = categories.length - assignedCount;

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <p className="text-[10px] uppercase tracking-[2px] font-bold text-[#929B8B]">
            INVENTORY / ORGANISATION
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#263226] mt-2">
            Categories
          </h1>

          <p className="text-sm text-[#879286] mt-2">
            Build a structured catalogue for your products.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-2 bg-[#263226] hover:bg-[#3B4B38] text-white px-5 py-3 rounded-xl text-sm font-semibold transition shadow-lg shadow-[#263226]/10"
        >
          <Plus size={18} />
          Add Category
        </button>
      </section>

      {/* Feedback Messages */}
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
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#879286]">
              Total Categories
            </p>

            <div className="w-10 h-10 rounded-xl bg-[#E8F0D9] text-[#526C38] flex items-center justify-center">
              <Tags size={19} />
            </div>
          </div>

          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {categories.length}
          </h3>

          <p className="text-xs text-[#929B8B] mt-2">
            Created in catalogue
          </p>
        </div>

        <div className="bg-white border border-[#E8EADF] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#879286]">
              Active Categories
            </p>

            <div className="w-10 h-10 rounded-xl bg-[#DDECE5] text-[#477B60] flex items-center justify-center">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {activeCount}
          </h3>

          <p className="text-xs text-[#929B8B] mt-2">
            Currently available
          </p>
        </div>

        <div className="bg-white border border-[#E8EADF] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#879286]">
              Assigned Categories
            </p>

            <div className="w-10 h-10 rounded-xl bg-[#EAE8F5] text-[#71669B] flex items-center justify-center">
              <Layers3 size={19} />
            </div>
          </div>

          <h3 className="text-3xl font-bold text-[#263226] mt-3">
            {assignedCount}
          </h3>

          <p className="text-xs text-[#929B8B] mt-2">
            Linked to products
          </p>
        </div>
      </section>

      {/* Category Search */}
      <section className="bg-white border border-[#E8EADF] rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={16} className="text-[#71835D]" />
          <h2 className="text-sm font-bold text-[#354333]">
            Find a Category
          </h2>
        </div>

        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
            size={18}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name..."
            className="w-full border border-[#E5E8DD] bg-[#FAFBF7] rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/20"
          />
        </div>
      </section>

      {/* Category Collection */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
              CATALOGUE STRUCTURE
            </p>

            <h2 className="text-lg font-bold text-[#263226] mt-1">
              Category Collection
            </h2>
          </div>

          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#66745F] bg-[#F1F4E9] rounded-full px-3 py-2 w-fit">
            <FolderOpen size={14} />
            {filteredCategories.length} Categories
          </span>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E8EADF] rounded-2xl p-14 text-center">
            <div className="w-10 h-10 border-4 border-[#DDE8CC] border-t-[#526C38] rounded-full animate-spin mx-auto" />
            <p className="text-sm text-[#929B8B] mt-4">
              Loading categories...
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="bg-white border border-[#E8EADF] rounded-2xl p-14 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F1F4E9] flex items-center justify-center mx-auto">
              <Tags className="text-[#899B75]" size={30} />
            </div>

            <p className="font-bold text-[#354333] mt-4">
              No categories found
            </p>

            <p className="text-sm text-[#929B8B] mt-2">
              Try another search or create a new category.
            </p>

            {search === '' && (
              <button
                onClick={openAdd}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526C38] hover:text-[#263226]"
              >
                <Plus size={16} />
                Create your first category
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCategories.map((category, index) => {
              const productCount = getProductCount(category.id);

              return (
                <div
                  key={category.id}
                  className="group bg-white border border-[#E8EADF] rounded-[22px] p-5 sm:p-6 hover:border-[#D5DFC5] hover:shadow-lg hover:shadow-[#263226]/5 transition duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#E8F0D9] text-[#526C38] flex items-center justify-center">
                      <Tags size={23} />
                    </div>

                    <span
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-full ${
                        category.status === 'ACTIVE'
                          ? 'bg-[#E8F0D9] text-[#58713E]'
                          : 'bg-[#F0F1ED] text-[#899385]'
                      }`}
                    >
                      {category.status}
                    </span>
                  </div>

                  <div className="mt-6">
                    <p className="text-[10px] uppercase tracking-[1.5px] text-[#A0A995] font-bold">
                      CATEGORY {String(index + 1).padStart(2, '0')}
                    </p>

                    <h3 className="font-bold text-xl text-[#263226] mt-2 break-words">
                      {category.name}
                    </h3>

                    <p className="text-sm text-[#879286] mt-2 min-h-[42px] leading-6">
                      {category.description || 'No description available.'}
                    </p>
                  </div>

                  <div className="mt-5 bg-[#F8F9F4] rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#71835D]">
                      <Package size={17} />
                      <span className="text-xs font-medium">
                        Products assigned
                      </span>
                    </div>

                    <span className="text-lg font-bold text-[#354333]">
                      {productCount}
                    </span>
                  </div>

                  <div className="flex gap-3 mt-5 pt-4 border-t border-[#EFF0E9]">
                    <button
                      onClick={() => openEdit(category)}
                      className="flex-1 flex justify-center items-center gap-2 border border-[#E5E8DD] rounded-xl py-2.5 text-sm font-semibold text-[#66745F] hover:bg-[#E8F0D9] hover:border-[#D5DFC5] transition"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(category)}
                      className="flex-1 flex justify-center items-center gap-2 border border-[#E8C6C2] rounded-xl py-2.5 text-sm font-semibold text-[#A83232] hover:bg-[#F9E8E6] transition"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Category Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-[#202820]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#FAFBF7] rounded-[24px] w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">

            <div className="sticky top-0 z-10 bg-[#FAFBF7] p-5 sm:p-6 border-b border-[#E8EADF] flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[2px] text-[#929B8B] font-bold">
                  CATALOGUE MANAGEMENT
                </p>

                <h2 className="font-bold text-xl text-[#263226] mt-1">
                  {selected ? 'Edit Category' : 'Add New Category'}
                </h2>
              </div>

              <button
                onClick={() => setModal(false)}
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

              <div>
                <label className={labelClass}>
                  Category Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="e.g. Electronics"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Description
                </label>

                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Describe what products belong in this category..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Category Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="bg-[#F1F4E9] rounded-xl p-4 flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#71835D] shrink-0">
                  <ArrowUpRight size={17} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#52604E]">
                    Category assignment
                  </p>
                  <p className="text-xs text-[#879286] mt-1 leading-5">
                    Products assigned to this category will remain linked when you update its details.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-[#E8EADF]">
                <button
                  type="button"
                  onClick={() => setModal(false)}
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
                      : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
