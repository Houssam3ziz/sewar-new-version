import { Link } from "react-router-dom";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { getProductPrice } from "@/data/products";
import { useGoldPrices } from "@/hooks/useGoldPrices";

export default function CartSidebar() {
  const { items, isOpen, setCartOpen, removeItem, updateQuantity } = useCartStore();
  const { data: prices } = useGoldPrices();

  const total = items.reduce((s, i) => s + getProductPrice(i.product, prices?.perGram) * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brown/60 backdrop-blur-sm z-[100]"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 h-full w-full max-w-[400px] bg-background z-[101] shadow-[-10px_0_40px_rgba(0,0,0,0.1)] flex flex-col border-r border-gold/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="bg-gold/10 p-2 rounded-lg">
                  <ShoppingBag className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-heading text-xl text-foreground">سلة التسوق</h2>
                  <p className="text-xs text-muted-foreground font-body">{itemCount} قطعة</p>
                </div>
              </div>
              <button 
                onClick={() => setCartOpen(false)} 
                className="p-2 rounded-full hover:bg-muted transition-colors group"
              >
                <X className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                    <ShoppingBag className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-heading text-lg">سلة التسوق فارغة</p>
                    <p className="text-sm font-body max-w-[200px]">ابدأ بإضافة بعض المجوهرات الرائعة إلى سلة التسوق الخاصة بك.</p>
                  </div>
                  <button 
                    onClick={() => setCartOpen(false)}
                    className="text-gold font-bold text-sm flex items-center gap-2 hover:gap-3 transition-all"
                  >
                    <span>تصفح المنتجات</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => {
                    const price = getProductPrice(item.product, prices?.perGram);
                    return (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={`${item.product.id}-${item.product.weight}`} 
                        className="flex gap-4 bg-white rounded-2xl p-3 shadow-sm border border-gold/5 group relative"
                      >
                        <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0 border border-border/50">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                          <div>
                            <h4 className="font-heading text-sm md:text-base text-foreground leading-tight">{item.product.name}</h4>
                            <p className="text-[10px] md:text-xs text-muted-foreground mt-1 font-body">
                              {item.product.weight} جرام • {item.product.karat === '999' ? 'فضة 999' : `عيار ${item.product.karat.replace('K', '')}`}
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <p className="text-sm md:text-base font-bold gold-text font-numbers">
                              {(price * item.quantity).toLocaleString("en-US")} <span className="text-[10px] opacity-70">ج.م</span>
                            </p>
                            
                            <div className="flex items-center bg-muted/50 rounded-full p-1 border border-border/30">
                              <button 
                                onClick={() => updateQuantity(item.product.id, item.product.weight, item.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center rounded-full bg-white shadow-sm hover:text-gold transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold font-body font-numbers">{item.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.product.id, item.product.weight, item.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center rounded-full bg-white shadow-sm hover:text-gold transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => removeItem(item.product.id, item.product.weight)}
                          className="absolute -top-2 -left-2 w-7 h-7 bg-white text-destructive rounded-full shadow-md border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-border/50 bg-muted/30 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between font-heading text-lg pt-2">
                    <span>الإجمالي المستحق</span>
                    <span className="gold-text font-bold text-2xl font-numbers">{total.toLocaleString("en-US")} ج.م</span>
                  </div>
                </div>
                
                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="block w-full text-center gold-gradient text-white py-4 rounded-xl font-bold text-lg shadow-[0_10px_30px_rgba(212,175,55,0.3)] hover:shadow-[0_15px_40px_rgba(212,175,55,0.4)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  إتمام الطلب
                </Link>
                
                <p className="text-[10px] text-center text-muted-foreground font-body">
                  تطبق الشروط والأحكام • توصيل آمن ومؤمن بالكامل
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
