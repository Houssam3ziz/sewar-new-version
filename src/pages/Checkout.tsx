import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useCartStore } from "@/store/cartStore";
import { getProductPrice } from "@/data/products";
import { useGoldPrices } from "@/hooks/useGoldPrices";
import { useCreateOrder } from "@/hooks/useOrder";
import { CheckCircle, ArrowRight, ShieldCheck, Truck, Lock, CreditCard, Loader2, MapPin, Navigation } from "lucide-react";

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const navigate = useNavigate();
  const { data: goldPrices } = useGoldPrices();
  const { mutateAsync: createOrder, isPending } = useCreateOrder();
  const [submitted, setSubmitted] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    phone2: "",
    email: "",
    address: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("المتصفح لا يدعم تحديد الموقع");
      return;
    }
    setLocationLoading(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLoading(false);
      },
      () => {
        setLocationError("تعذّر الحصول على الموقع. يرجى السماح بالوصول.");
        setLocationLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };;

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
            شكراً لثقتكم بـ <span className="text-primary font-bold">سِوَار</span>. لقد استلمنا طلبك وسنتواصل معك خلال 24 ساعة لتأكيد السعر النهائي وتفاصيل الطلب وموعد التوصيل.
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

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!form.name.trim()) {
      newErrors.name = "الاسم الكامل مطلوب";
    } else if (form.name.trim().length < 3) {
      newErrors.name = "الاسم يجب أن يكون 3 أحرف على الأقل";
    }

    const phoneRegex = /^01[0125][0-9]{8}$/;
    if (!form.phone.trim()) {
      newErrors.phone = "رقم الهاتف مطلوب";
    } else if (!phoneRegex.test(form.phone.trim())) {
      newErrors.phone = "رقم الهاتف غير صحيح (يجب أن يبدأ بـ 01 ومكون من 11 رقم)";
    }

    if (form.phone2.trim() && !phoneRegex.test(form.phone2.trim())) {
      newErrors.phone2 = "رقم الهاتف الإضافي غير صحيح";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      newErrors.email = "البريد الإلكتروني مطلوب";
    } else if (!emailRegex.test(form.email.trim())) {
      newErrors.email = "البريد الإلكتروني غير صحيح";
    }


    if (!form.address.trim()) {
      newErrors.address = "العنوان بالتفصيل مطلوب";
    } else if (form.address.trim().length < 10) {
      newErrors.address = "يرجى إدخال عنوان أكثر تفصيلاً";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    try {
      await createOrder({
        full_name: form.name,
        phone_primary: form.phone,
        phone_secondary: form.phone2,
        email: form.email,
        address: location
          ? `${form.address} | الموقع: https://maps.google.com/?q=${location.lat},${location.lng}`
          : form.address,
        items: items.map(item => ({
          product: parseInt(item.product.id),
          quantity: item.quantity,
          price: getProductPrice(item.product, goldPrices?.perGram).toString()
        }))
      });
      
      setSubmitted(true);
      clearCart();
    } catch (error) {
      // Error is handled in the hook
    }
  };

  return (
    <div className="pt-32 pb-20 px-4 md:px-8 bg-background relative overflow-hidden min-h-screen">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full pointer-events-none -translate-y-1/2"></div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="flex flex-col items-center text-center mb-16 space-y-6">
          <Link to="/products" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group">
            <ArrowRight className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            <span>العودة للمنتجات</span>
          </Link>
          <h1 className="font-heading text-4xl md:text-6xl text-foreground">
            إتمام <span className="gold-text">الطلب</span>
          </h1>
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gold" />
              <span>ضمان سِوَار</span>
            </div>
            <div className="w-px h-4 bg-border/50"></div>
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-gold" />
              <span>توصيل مؤمّن بالكامل</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Order Summary Side */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-5 lg:order-2"
          >
            <div className="bg-white rounded-3xl lg:rounded-[2rem] border border-border shadow-xl overflow-hidden sticky top-32">
              <div className="bg-muted/50 p-4 md:p-6 border-b border-border">
                <h3 className="font-heading text-lg md:text-xl">ملخص الطلب</h3>
              </div>
              <div className="p-4 md:p-6 space-y-5 max-h-[400px] overflow-y-auto">
                {items.map((item) => (
                  <div key={item.product.id} className="flex gap-3 md:gap-4">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden border border-border bg-muted flex-shrink-0">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h4 className="font-medium text-foreground leading-tight text-xs md:text-sm mb-1 truncate">{item.product.name}</h4>
                      <p className="text-[10px] text-muted-foreground font-numbers">{item.quantity} × {(getProductPrice(item.product, goldPrices?.perGram)).toLocaleString("en-US")} ج.م</p>
                    </div>
                    <div className="flex items-center font-bold text-xs md:text-sm whitespace-nowrap font-numbers">
                      {(getProductPrice(item.product, goldPrices?.perGram) * item.quantity).toLocaleString("en-US")} ج.م
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-6 md:p-8 bg-gold/[0.03] border-t border-border">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] md:text-xs text-muted-foreground font-medium mb-1">المبلغ الإجمالي المستحق</p>
                    <p className="text-2xl md:text-4xl font-heading text-primary font-bold font-numbers">{total.toLocaleString("en-US")} ج.م</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Order Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 lg:order-1"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border shadow-sm">
                <h3 className="text-xl font-heading mb-6 border-b border-border/50 pb-4">معلومات الشحن</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">الاسم الكامل</label>
                    <input
                      type="text" placeholder="مثال: محمد أحمد علي"
                      value={form.name} 
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: "" });
                      }}
                      className={`w-full px-5 py-4 rounded-xl border ${errors.name ? 'border-red-500' : 'border-border'} bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm`}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1 pr-1">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium pr-1">رقم الهاتف (أساسي)</label>
                    <input
                      type="tel" placeholder="01xxxxxxxxx"
                      value={form.phone} 
                      onChange={(e) => {
                        setForm({ ...form, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: "" });
                      }}
                      className={`w-full px-5 py-4 rounded-xl border ${errors.phone ? 'border-red-500' : 'border-border'} bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm`}
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1 pr-1">{errors.phone}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium pr-1">رقم هاتف إضافي (اختياري)</label>
                    <input
                      type="tel" placeholder="01xxxxxxxxx"
                      value={form.phone2} 
                      onChange={(e) => {
                        setForm({ ...form, phone2: e.target.value });
                        if (errors.phone2) setErrors({ ...errors, phone2: "" });
                      }}
                      className={`w-full px-5 py-4 rounded-xl border ${errors.phone2 ? 'border-red-500' : 'border-border'} bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm`}
                    />
                    {errors.phone2 && <p className="text-red-500 text-xs mt-1 pr-1">{errors.phone2}</p>}
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      الموقع على الخريطة <span className="text-muted-foreground font-normal">(اختياري)</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleGetLocation}
                      disabled={locationLoading}
                      className="w-full flex items-center justify-center gap-3 px-5 py-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 text-primary font-medium transition-all disabled:opacity-60"
                    >
                      {locationLoading ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> جاري تحديد الموقع...</>
                      ) : location ? (
                        <><Navigation className="w-5 h-5" /> تم تحديد موقعك ✓</>
                      ) : (
                        <><Navigation className="w-5 h-5" /> مشاركة موقعي الحالي</>
                      )}
                    </button>
                    {locationError && <p className="text-red-500 text-xs mt-1 pr-1">{locationError}</p>}
                    {location && (
                      <div className="mt-3 rounded-2xl overflow-hidden border border-border shadow-sm">
                        <iframe
                          title="موقعك"
                          src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.01},${location.lat - 0.01},${location.lng + 0.01},${location.lat + 0.01}&layer=mapnik&marker=${location.lat},${location.lng}`}
                          className="w-full h-48"
                          loading="lazy"
                        />
                        <div className="bg-muted/50 px-4 py-2 text-[11px] text-muted-foreground flex justify-between items-center">
                          <span>📍 {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
                          <button type="button" onClick={() => setLocation(null)} className="text-red-400 hover:text-red-600 transition-colors">إزالة</button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">البريد الإلكتروني</label>
                    <input
                      type="email" placeholder="yourname@example.com"
                      value={form.email} 
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: "" });
                      }}
                      className={`w-full px-5 py-4 rounded-xl border ${errors.email ? 'border-red-500' : 'border-border'} bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm`}
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1 pr-1">{errors.email}</p>}
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm font-medium pr-1">العنوان الكامل بالتفصيل</label>
                    <textarea
                      rows={3} placeholder="المحافظة، المدينة، اسم الشارع، رقم المبنى"
                      value={form.address} 
                      onChange={(e) => {
                        setForm({ ...form, address: e.target.value });
                        if (errors.address) setErrors({ ...errors, address: "" });
                      }}
                      className={`w-full px-5 py-4 rounded-xl border ${errors.address ? 'border-red-500' : 'border-border'} bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm resize-none`}
                    />
                    {errors.address && <p className="text-red-500 text-xs mt-1 pr-1">{errors.address}</p>}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/30 rounded-2xl border border-border/50 flex gap-4 items-start italic">
                <div className="mt-1"><Lock className="w-4 h-4 text-muted-foreground" /></div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  نحن نقدّر خصوصيتك. يتم تشفير بياناتك واستخدامها فقط لمعالجة طلبك وتوصيله إليك بأعلى معايير الأمان.
                </p>
              </div>

              <button 
                type="submit" 
                disabled={isPending}
                className="w-full gold-gradient text-cream py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    جاري إرسال الطلب...
                  </>
                ) : (
                  "تأكيد وإرسال الطلب"
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
