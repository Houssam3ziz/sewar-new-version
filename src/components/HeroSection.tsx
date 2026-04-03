import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ChevronDown } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import logoImg from "@/assets/logo.png";
import { useGoldPrices } from "@/hooks/useGoldPrices";

export default function HeroSection() {
  const { data: prices, isLoading } = useGoldPrices();

  return (
    <section className="relative h-screen h-[100dvh] min-h-screen flex items-center justify-center overflow-hidden">
      <img
        src={heroBg}
        alt="مجوهرات سوار الذهبية"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-brown/70" />

      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-10 w-full flex justify-center"
        >
          <img src={logoImg} alt="سِوَار" className="h-24 md:h-56 w-auto drop-shadow-xl" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-white text-base md:text-2xl mb-8 font-body drop-shadow-sm max-w-2xl mx-auto"
        >
          أناقة الذهب بين يديك — تشكيلة فاخرة من المجوهرات الذهبية
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-2 md:flex md:flex-wrap justify-center gap-3 md:gap-4 mb-4"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-cream/70 col-span-2 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري تحميل الأسعار...</span>
            </div>
          ) : prices ? (
            (["24K", "21K", "18K"] as const).map((k, idx) => (
              <div key={k} className={`bg-cream/10 backdrop-blur-md border border-gold/40 rounded-xl px-4 py-3 md:px-7 md:py-4 text-center shadow-lg ${idx === 2 ? 'col-span-2 mx-auto min-w-[140px]' : ''}`}>
                <span className="block text-gold text-xs md:text-base font-bold mb-0.5 md:mb-1">عيار {k.replace("K", "")}</span>
                <span className="block text-white text-base md:text-xl font-heading font-numbers">
                  {prices.perGram[k].toLocaleString("en-US")} <span className="text-[10px] md:text-xs opacity-70">{prices.currency}</span>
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
            className="text-white/60 text-xs mb-10 font-numbers"
          >
            آخر تحديث: {prices.lastUpdatedDate} - {prices.lastUpdatedTime}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link
            to="/products"
            className="inline-block gold-gradient text-white font-bold px-8 py-3.5 md:px-10 md:py-4 rounded-xl text-lg md:text-xl hover:scale-105 transition-all shadow-[0_8px_25px_rgba(212,175,55,0.25)]"
          >
            تصفّح المنتجات
          </Link>
        </motion.div>
      </div>

      {/* Scroll Down Arrow */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-6 md:bottom-10 left-0 right-0 flex justify-center z-20"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="cursor-pointer group flex flex-col items-center gap-2"
          onClick={() => {
            document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span className="text-gold/50 text-[10px] uppercase tracking-[0.2em] font-medium transition-colors group-hover:text-gold">اكتشف المزيد</span>
          <ChevronDown className="w-10 h-10 text-gold/80 hover:text-gold transition-colors drop-shadow-[0_2px_10px_rgba(212,175,55,0.4)]" strokeWidth={1} />
        </motion.div>
      </motion.div>
    </section>
  );
}
