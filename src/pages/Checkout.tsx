import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useCartStore } from "@/store/cartStore";
import { getProductPrice } from "@/data/products";
import { useGoldPrices } from "@/hooks/useGoldPrices";
import { CheckCircle, ArrowRight, ShieldCheck, Truck, Lock, CreditCard } from "lucide-react";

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

  const total = useMemo(() => 
    items.reduce((s, i) => s + getProductPrice(i.product, goldPrices?.perGram) * i.quantity, 0),
  [items, goldPrices]);

  if (items.length === 0 && !submitted) {
    return (
      <div className="pt-32 pb-20 px-4 min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="text-center relative z-10">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="w-10 h-10 text-muted-foreground opacity-30" />
          </div>
          <h1 className="text-3xl font-heading mb-4">حقيبة التسوق فارغة</h1>
          <p className="text-muted-foreground text-lg mb-8 max-w-sm mx-auto">يبدو أنك لم تضف أي قطع إلى حقيبتك بعد. استكشف مجموعتنا الرائعة الآن.</p>
          <Link to="/products" className="gold-gradient text-cream px-10 py-4 rounded-xl font-bold inline-block shadow-lg hover:shadow-xl transition-all">
            تصفّح المنتجات
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="pt-32 pb-20 px-4 min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 blur-[100px] rounded-full pointer-events-none transform -translate-y-1/2"></div>
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          className="text-center max-w-lg mx-auto bg-white/40 backdrop-blur-xl p-12 rounded-[2.5rem] border border-white/50 shadow-2xl relative z-10"
        >
          <div className="w-24 h-24 bg-green/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-green/20">
            <CheckCircle className="w-12 h-12 text-green" />
          </div>
          <h2 className="font-heading text-4xl text-foreground mb-4">تم إرسال طلبك بنجاح!</h2>
          <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
            شكراً لثقتكم بـ <span className="text-primary font-bold">سِوَار</span>. لقد استلمنا طلبك وسنتواصل معك خلال 24 ساعة لتأكيد التفاصيل وموعد التوصيل.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate("/")} className="gold-gradient text-cream px-8 py-4 rounded-xl font-bold shadow-md hover:opacity-90 transition-all">
              العودة للرئيسية
            </button>
            <button onClick={() => navigate("/products")} className="bg-white text-foreground border border-border px-8 py-4 rounded-xl font-bold hover:bg-muted/50 transition-all">
              مواصلة التسوق
            </button>
          </div>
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
    <div className="pt-32 pb-20 px-4 md:px-8 bg-background relative overflow-hidden min-h-screen">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full pointer-events-none -translate-y-1/2"></div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 border-b border-border/50 pb-8">
          <div>
            <Link to="/products" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4 group">
              <ArrowRight className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
              <span>العودة للمنتجات</span>
            </Link>
            <h1 className="font-heading text-4xl md:text-5xl text-foreground mt-2">
              إتمام <span className="gold-text">الطلب</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground bg-white/30 backdrop-blur-sm p-3 rounded-2xl border border-white/50">
            <div className="flex items-center gap-1.5 border-l border-border pl-4">
              <Lock className="w-4 h-4 text-primary" />
              <span>دفع آمن</span>
            </div>
            <div className="flex items-center gap-1.5 border-l border-border pl-4">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>ضمان سِوَار</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-primary" />
              <span>شحن مؤمّن</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Order Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border shadow-sm">
                <h3 className="text-xl font-heading mb-6 border-b border-border/50 pb-4">معلومات الشحن</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">الاسم الكامل</label>
                    <input
                      type="text" required placeholder="مثال: محمد أحمد علي"
                      value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-5 py-4 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium pr-1">رقم الهاتف (أساسي)</label>
                    <input
                      type="tel" required placeholder="01xxxxxxxxx"
                      value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-5 py-4 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium pr-1">رقم هاتف إضافي (اختياري)</label>
                    <input
                      type="tel" placeholder="01xxxxxxxxx"
                      value={form.phone2} onChange={(e) => setForm({ ...form, phone2: e.target.value })}
                      className="w-full px-5 py-4 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">البريد الإلكتروني</label>
                    <input
                      type="email" required placeholder="yourname@example.com"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-5 py-4 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">العنوان الكامل بالتفصيل</label>
                    <textarea
                      required rows={3} placeholder="المحافظة، المدينة، اسم الشارع، رقم المبنى"
                      value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full px-5 py-4 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/30 rounded-2xl border border-border/50 flex gap-4 items-start italic">
                <div className="mt-1"><Lock className="w-4 h-4 text-muted-foreground" /></div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  نحن نقدّر خصوصيتك. يتم تشفير بياناتك واستخدامها فقط لمعالجة طلبك وتوصيله إليك بأعلى معايير الأمان.
                </p>
              </div>

              <button type="submit" className="w-full gold-gradient text-cream py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
                تأكيد وإرسال الطلب
              </button>
            </form>
          </motion.div>

          {/* Order Summary Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-5"
          >
            <div className="bg-white rounded-3xl border border-border shadow-xl overflow-hidden sticky top-32">
              <div className="bg-muted/50 p-6 border-b border-border">
                <h3 className="font-heading text-xl">ملخص الطلب</h3>
              </div>
              <div className="p-6 space-y-6 max-h-[400px] overflow-y-auto scrollbar-none">
                {items.map((item) => (
                  <div key={item.product.id} className="flex gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-border bg-muted flex-shrink-0">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h4 className="font-medium text-foreground leading-tight mb-1">{item.product.name}</h4>
                      <p className="text-xs text-muted-foreground mb-2">عيار {item.product.karat.replace('K', '')} | {item.product.weight} جرام</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold">{item.quantity} × {(getProductPrice(item.product, goldPrices?.perGram)).toLocaleString("ar-EG")} ج.م</span>
                        <span className="text-primary font-bold">{(getProductPrice(item.product, goldPrices?.perGram) * item.quantity).toLocaleString("ar-EG")} ج.م</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-6 bg-muted/20 space-y-4 border-t border-border">
                <div className="flex justify-between text-muted-foreground">
                  <span>المجموع الفرعي</span>
                  <span>{total.toLocaleString("ar-EG")} ج.م</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>التوصيل</span>
                  <span className="text-green font-medium">مجاني</span>
                </div>
                <div className="border-t border-border/50 pt-4 flex justify-between items-end">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium mb-1">المبلغ الإجمالي</p>
                    <p className="text-3xl font-heading text-primary font-bold">{total.toLocaleString("ar-EG")} ج.م</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-primary/5 space-y-3">
                <div className="flex items-center gap-2 text-xs text-primary font-medium">
                  <CreditCard className="w-4 h-4" />
                  <span>طريقة الدفع: نقداً عند الاستلام</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
