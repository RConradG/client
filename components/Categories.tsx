import { useState, useEffect } from "react";

interface Category {
  id?: string;
  name: string;
}

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState<Category>({
    id: "",
    name: "",
  });
  const [editCategoryId, setEditCategoryId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const CATEGORY_URL = "http://localhost:3100/api/category";

  useEffect(() => {
    fetch(CATEGORY_URL)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch categories");
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editCategoryId ? "PUT" : "POST";
      const url = editCategoryId
        ? `${CATEGORY_URL}/${editCategoryId}`
        : CATEGORY_URL;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategory.name }),
      });

      const data = await response.json();

      if (editCategoryId) {
        setCategories(
          categories.map((c) => (c.id === editCategoryId ? data : c))
        );
        setEditCategoryId(null);
      } else {
        setCategories([data, ...categories]);
      }

      setNewCategory({ id: "", name: "" });
    } catch (err) {
      console.error(err);
      setError("Failed to add/edit category");
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await fetch(`${CATEGORY_URL}/${id}`, { method: "DELETE" });
      setCategories(categories.filter((c) => c.id !== id));
      setShowDeleteModal(false);
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      setError("Failed to delete category");
    }
  };

  if (loading) return <p>Loading categories...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="max-w-xl mx-auto p-4">
      {/* Add/Edit Form */}
      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Category Name"
          value={newCategory.name}
          onChange={(e) =>
            setNewCategory({ ...newCategory, name: e.target.value })
          }
          className="border p-2 rounded w-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-purple-500 text-white rounded"
        >
          {editCategoryId ? "Edit Category" : "Add Category"}
        </button>
      </form>
      {/* Category List */}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-items-center">
        {categories.map((c) => (
          <div
            key={c.id}
            className="border p-4 rounded mb-2 bg-white dark:bg-gray-800 shadow flex flex-col justify-between max-w-xs w-full"
          >
            <span className="text-gray-900 dark:text-gray-100 mb-2">
              {c.name}
            </span>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setNewCategory({ ...c });
                  setEditCategoryId(c.id || null);
                }}
                className="px-2 py-1 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  setDeleteTarget(c);
                  setShowDeleteModal(true);
                }}
                className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative bg-white dark:bg-gray-800 rounded-lg p-6 w-80 shadow-lg z-10">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
              Delete Category
            </h2>
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Are you sure you want to delete "{deleteTarget.name}"?
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-400 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteTarget.id)}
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
