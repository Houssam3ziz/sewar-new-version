import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import logoImg from "@/assets/logo.png";
import { useGoldPrices } from "@/hooks/useGoldPrices";

export default function HeroSection() {
  const { data: prices, isLoading } = useGoldPrices();

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-32 pb-16">
      <img
        src={heroBg}
        alt="مجوهرات سوار الذهبية"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-brown/70" />

      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-4 flex justify-center"
        >
          <img src={logoImg} alt="سِوَار" className="h-28 md:h-48 w-auto" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-cream/80 text-lg md:text-xl mb-8 font-body"
        >
          أناقة الذهب بين يديك — تشكيلة فاخرة من المجوهرات الذهبية
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4 mb-4"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-cream/70">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري تحميل الأسعار...</span>
            </div>
          ) : prices ? (
            (["24K", "21K", "18K"] as const).map((k) => (
              <div key={k} className="bg-cream/10 backdrop-blur-sm border border-gold/30 rounded-lg px-5 py-3 text-center">
                <span className="block text-gold text-sm font-bold">{k}</span>
                <span className="block text-cream text-lg font-heading">
                  {prices.perGram[k].toLocaleString("ar-EG")} {prices.currency}/جرام
                </span>
              </div>
            ))
          ) : null}
        </motion.div>

        {prices && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-cream/50 text-xs mb-8"
          >
            آخر تحديث: {prices.lastUpdated}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link
            to="/products"
            className="inline-block gold-gradient text-cream font-bold px-8 py-3 rounded-lg text-lg hover:opacity-90 transition-opacity"
          >
            تصفّح المنتجات
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
