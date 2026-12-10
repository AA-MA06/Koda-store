import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import wishlistService from "../services/wishlistService";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import api, { getErrorMessage } from "../api/axios";
import { toast } from "react-toastify";
import { Trash2, ShoppingCart } from "lucide-react";
import ErrorState from "../components/ErrorState";

export default function Wishlist() {
  const { refresh: refreshWishlist } = useWishlist();
  const { refreshCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError(""); // Reset error on retry
      const data = await wishlistService.getWishlist();

      // Deep extraction to find the actual array of products
      let extractedArray = [];
      if (Array.isArray(data)) {
        extractedArray = data;
      } else if (data && typeof data === "object") {
        // The API returns { success: true, wishlist: { ... } }
        const target = data.wishlist || data.data || data;

        if (Array.isArray(target)) {
          extractedArray = target;
        } else if (Array.isArray(target.products)) {
          extractedArray = target.products;
        } else if (Array.isArray(target.items)) {
          extractedArray = target.items;
        } else if (Array.isArray(target.data)) {
          extractedArray = target.data;
        }
      }

      setItems(extractedArray);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await wishlistService.removeFromWishlist(productId);
      setItems((prev) =>
        prev.filter((item) => (item.product?._id || item._id) !== productId),
      );
      refreshWishlist();
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Are you sure you want to clear your entire wishlist?"))
      return;
    try {
      await wishlistService.clearWishlist();
      setItems([]);
      refreshWishlist();
      toast.success("Wishlist cleared");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMoveToCart = async (productId) => {
    try {
      await api.post("/carts/items", { productId, quantity: 1 });
      await wishlistService.removeFromWishlist(productId);

      setItems((prev) =>
        prev.filter((item) => (item.product?._id || item._id) !== productId),
      );
      refreshWishlist();
      refreshCart();
      toast.success("Moved to cart successfully!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading)
    return (
      <div className="text-center mt-20 font-semibold text-slate-500">
        Loading Wishlist...
      </div>
    );

  // Display the error page if the API fails
  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6 mt-10">
        <ErrorState message={error} onRetry={fetchWishlist} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 mt-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b pb-4">
        <h1 className="text-2xl font-bold text-slate-800">
          My Wishlist ({items.length})
        </h1>
        {items.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-sm text-red-500 hover:text-red-700 font-semibold transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <h2 className="text-xl text-slate-500 mb-4 font-medium">
            Your wishlist is empty!
          </h2>
          <Link
            to="/products"
            className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        /* Grid Layout */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            // Safely extract product data
            const product = item.product || item;
            const productId = product._id || product.id;

            // Safely extract image URL
            const imageUrl =
              product.images?.[0]?.url ||
              product.images?.[0] ||
              product.image ||
              "https://via.placeholder.com/150";

            return (
              <div
                key={productId}
                className="border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition bg-white flex flex-col"
              >
                {/* Image */}
                <div className="h-48 w-full mb-4 overflow-hidden rounded-lg bg-slate-100 flex-shrink-0">
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <h3 className="font-bold text-slate-800 truncate mb-1">
                  {product.name}
                </h3>
                <p className="text-indigo-600 font-semibold mb-4">
                  {product.price} EGP
                </p>

                {/* Actions */}
                <div className="flex flex-col gap-2 mt-auto">
                  <button
                    onClick={() => handleMoveToCart(productId)}
                    className="flex items-center justify-center gap-2 w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition"
                  >
                    <ShoppingCart size={16} /> Move to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(productId)}
                    className="flex items-center justify-center gap-2 w-full border border-red-200 text-red-500 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition"
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
