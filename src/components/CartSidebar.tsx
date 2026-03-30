import { Link } from "react-router-dom";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { getProductPrice } from "@/data/products";
import { useGoldPrices } from "@/hooks/useGoldPrices";

export default function CartSidebar() {
  const { items, isOpen, setCartOpen, removeItem, updateQuantity } = useCartStore();
  const { data: prices } = useGoldPrices();

  const total = items.reduce((s, i) => s + getProductPrice(i.product, prices?.perGram) * i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brown/40 z-50"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-background z-50 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="font-heading text-xl text-foreground">سلة التسوق</h2>
              <button onClick={() => setCartOpen(false)} className="p-1 text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                السلة فارغة
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {items.map((item) => {
                    const price = getProductPrice(item.product, prices?.perGram);
                    return (
                      <div key={item.product.id} className="flex gap-3 bg-card rounded-lg p-3 border border-border">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-20 h-20 rounded-md object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground text-sm truncate">{item.product.name}</h4>
                          <p className="text-xs text-muted-foreground">{item.product.weight} جرام • {item.product.karat}</p>
                          <p className="text-sm font-bold text-primary mt-1">{(price * item.quantity).toLocaleString("ar-EG")} ج.م</p>
                          <div className="flex items-center gap-2 mt-2">
                            <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1 rounded bg-muted hover:bg-border">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1 rounded bg-muted hover:bg-border">
                              <Plus className="w-3 h-3" />
                            </button>
                            <button onClick={() => removeItem(item.product.id)} className="p-1 rounded text-destructive hover:bg-destructive/10 mr-auto">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="p-4 border-t border-border space-y-3">
                  <div className="flex justify-between font-heading text-lg">
                    <span>المجموع</span>
                    <span className="text-primary font-bold">{total.toLocaleString("ar-EG")} ج.م</span>
                  </div>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="block text-center gold-gradient text-cream py-3 rounded-lg font-bold hover:opacity-90 transition-opacity"
                  >
                    إتمام الطلب
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
