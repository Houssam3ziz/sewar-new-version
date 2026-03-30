import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "@/store/cartStore";
import { getProductPrice } from "@/data/products";
import { useGoldPrices } from "@/hooks/useGoldPrices";
import { CheckCircle } from "lucide-react";

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const navigate = useNavigate();
  const { data: goldPrices } = useGoldPrices();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    phone2: "",
    email: "",
    address: "",
  });

  const total = items.reduce((s, i) => s + getProductPrice(i.product, goldPrices?.perGram) * i.quantity, 0);

  if (items.length === 0 && !submitted) {
    return (
      <div className="pt-24 pb-20 px-4 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg mb-4">السلة فارغة</p>
          <button onClick={() => navigate("/products")} className="gold-gradient text-cream px-6 py-3 rounded-lg font-bold">
            تصفّح المنتجات
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="pt-24 pb-20 px-4 min-h-screen flex items-center justify-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <CheckCircle className="w-16 h-16 text-green mx-auto mb-4" />
          <h2 className="font-heading text-3xl text-foreground mb-2">تم إرسال طلبك بنجاح!</h2>
          <p className="text-muted-foreground mb-6">سنتواصل معك قريباً لتأكيد الطلب</p>
          <button onClick={() => navigate("/")} className="gold-gradient text-cream px-6 py-3 rounded-lg font-bold">
            العودة للرئيسية
          </button>
        </motion.div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    clearCart();
  };

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen">
      <div className="container mx-auto max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl text-center mb-10 text-foreground"
        >
          إتمام <span className="gold-text">الطلب</span>
        </motion.h1>

        <div className="grid md:grid-cols-5 gap-8">
          <motion.form
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleSubmit}
            className="md:col-span-3 space-y-4"
          >
            <input
              type="text" placeholder="الاسم الكامل" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="tel" placeholder="رقم الهاتف (أساسي)" required value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="tel" placeholder="رقم هاتف إضافي (اختياري)" value={form.phone2}
              onChange={(e) => setForm({ ...form, phone2: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="email" placeholder="البريد الإلكتروني" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <textarea
              placeholder="العنوان الكامل" required rows={3} value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
            <button type="submit" className="w-full gold-gradient text-cream py-3 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity">
              تأكيد الطلب
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2 bg-card rounded-xl border border-border p-4 h-fit"
          >
            <h3 className="font-heading text-lg mb-3 text-foreground">ملخص الطلب</h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="text-foreground">{item.product.name} × {item.quantity}</span>
                  <span className="text-muted-foreground">{(getProductPrice(item.product, goldPrices?.perGram) * item.quantity).toLocaleString("ar-EG")} ج.م</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border mt-4 pt-4 flex justify-between font-heading text-lg">
              <span>المجموع</span>
              <span className="text-primary font-bold">{total.toLocaleString("ar-EG")} ج.م</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
