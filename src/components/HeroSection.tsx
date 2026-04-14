import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ChevronDown } from "lucide-react";
import heroBg from "@/assets/pic1.jpeg";
import logoImg from "@/assets/logo.png";
import { useGoldPrices } from "@/hooks/useGoldPrices";

export default function HeroSection() {
  const { data: prices, isLoading, isError, refetch } = useGoldPrices();
  const [activeTab, setActiveTab] = useState<"gold" | "silver">("gold");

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

      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mx-auto pt-16 pb-20 md:pt-20 md:pb-28 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-3 md:mb-6 w-full flex justify-center"
        >
          <img src={logoImg} alt="سِوَار" className="h-40 md:h-56 w-auto drop-shadow-xl" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-white text-sm md:text-2xl mb-4 md:mb-6 font-body drop-shadow-sm max-w-2xl mx-auto"
        >
          أناقة الذهب بين يديك — تشكيلة فاخرة من المجوهرات الذهبية
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col gap-3 md:gap-5 mb-4 md:mb-6 w-full"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-cream/70 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري تحميل الأسعار...</span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-2 text-cream/70 justify-center">
              <span className="text-sm md:text-base">عذراً، تعذر تحميل الأسعار الحالية</span>
              <button 
                onClick={() => refetch()}
                className="text-xs text-gold underline hover:text-white transition-colors"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : prices ? (
            <>
              {/* Toggle Tabs */}
              <div className="flex justify-center mb-2">
                <div className="bg-white/10 backdrop-blur-lg p-1 rounded-full border border-white/20 flex gap-1">
                  <button
                    onClick={() => setActiveTab("gold")}
                    className={`px-6 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all ${activeTab === "gold" ? "gold-gradient text-white shadow-lg" : "text-white/60 hover:text-white"}`}
                  >
                    أسعار الذهب
                  </button>
                  <button
                    onClick={() => setActiveTab("silver")}
                    className={`px-6 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all ${activeTab === "silver" ? "bg-white/20 text-white shadow-lg" : "text-white/60 hover:text-white"}`}
                  >
                    أسعار الفضة
                  </button>
                </div>
              </div>

              <div className="min-h-[110px] md:min-h-[100px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {activeTab === "gold" ? (
                    <motion.div
                      key="gold-prices"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full">
                        {(["24K", "21K", "18K"] as const).map((k) => (
                          <div key={k} className="bg-cream/10 backdrop-blur-md border border-gold/40 rounded-xl px-3 py-2.5 md:px-7 md:py-4 text-center shadow-lg transition-transform hover:scale-105 min-w-[110px] md:min-w-[140px] flex-1 md:flex-none">
                            <span className="block text-gold text-[10px] md:text-base font-bold mb-0.5">عيار {k.replace("K", "")}</span>
                            <span className="block text-white text-sm md:text-xl font-heading font-numbers">
                              {prices.perGram[k].toLocaleString("en-US")} <span className="text-[8px] md:text-xs opacity-70">{prices.currency}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="silver-prices"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <div className="flex justify-center">
                        {(["999"] as const).map((s) => (
                          <div key={s} className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl px-8 py-4 text-center shadow-lg transition-transform hover:scale-105 min-w-[140px]">
                            <span className="block text-white/70 text-[10px] md:text-base font-bold mb-0.5">فضة {s}</span>
                            <span className="block text-white text-sm md:text-xl font-heading font-numbers">
                              {prices.silverPerGram[s]?.toLocaleString("en-US")} <span className="text-[8px] md:text-xs opacity-70">{prices.currency}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : null}
        </motion.div>

        {prices && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-white/60 text-[10px] mb-4 md:mb-6 font-numbers"
          >
            آخر تحديث: {prices.lastUpdatedDate} - {prices.lastUpdatedTime}
          </motion.p>
        )}


        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <button
            onClick={() => {
              document.getElementById('coming-soon')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-block gold-gradient text-white font-bold px-5 py-2.5 md:px-8 md:py-3 rounded-xl text-sm md:text-lg hover:scale-105 transition-all shadow-[0_8px_25px_rgba(212,175,55,0.25)] flex items-center gap-2"
          >
            🚀 ترقبوا الإطلاق الكبير
          </button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-4 md:bottom-2 left-0 right-0 flex justify-center z-20"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="cursor-pointer group flex flex-col items-center gap-1.5"
          onClick={() => {
            document.getElementById('coming-soon')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span className="text-gold/50 text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-medium transition-colors group-hover:text-gold">اكتشف المزيد</span>
          <ChevronDown className="w-6 h-6 md:w-8 md:h-8 text-gold/80 hover:text-gold transition-colors drop-shadow-[0_2px_10px_rgba(212,175,55,0.4)]" strokeWidth={1} />
        </motion.div>
      </motion.div>
    </section>
  );
}
