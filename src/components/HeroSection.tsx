import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import heroBg from "@/assets/pic1.jpeg";
import logoImg from "@/assets/logo.png";

export default function HeroSection() {

  return (
    <section className="relative h-[calc(100vh-64px)] h-[calc(100dvh-64px)] flex items-center justify-center overflow-hidden">
      <img
        src={heroBg}
        alt="مجوهرات سوار الذهبية"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-brown/70" />

      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mx-auto pt-14 pb-16 md:pt-16 md:pb-24 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-2 md:mb-4 w-full flex justify-center"
        >
          <img src={logoImg} alt="سِوَار" className="h-36 md:h-52 w-auto drop-shadow-xl" />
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
          className="w-full flex justify-center mb-6 md:mb-10"
        >
          <div className="bg-white/5 backdrop-blur-md border border-gold/30 rounded-2xl p-6 md:p-10 flex flex-col items-center gap-4 max-w-2xl shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gold/5 animate-pulse" />
            
            <div className="relative z-10 text-center">
              <div className="flex items-center justify-center gap-3 mb-4 text-gold/80">
                <div className="h-[1px] w-12 bg-gold/30" />
                <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] font-bold">تنويه هام</span>
                <div className="h-[1px] w-12 bg-gold/30" />
              </div>
              
              <h2 className="text-white text-xl md:text-3xl font-body leading-relaxed drop-shadow-lg mb-2">
                الاسعار في السوق مضطربة حالياً
              </h2>
              <p className="text-cream/80 text-sm md:text-lg font-body">
                وسيتم عرض الاسعار حين استقرار السوق
              </p>
            </div>
            
            {/* Elegant corner accents */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold/20 rounded-br-2xl" />
          </div>
        </motion.div>


        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link
            to="/products"
            className="inline-block gold-gradient text-white font-bold px-5 py-2.5 md:px-8 md:py-3 rounded-xl text-sm md:text-lg hover:scale-105 transition-all shadow-[0_8px_25px_rgba(212,175,55,0.25)]"
          >
            تصفّح المنتجات
          </Link>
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
            document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span className="text-gold/50 text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-medium transition-colors group-hover:text-gold">اكتشف المزيد</span>
          <ChevronDown className="w-6 h-6 md:w-8 md:h-8 text-gold/80 hover:text-gold transition-colors drop-shadow-[0_2px_10px_rgba(212,175,55,0.4)]" strokeWidth={1} />
        </motion.div>
      </motion.div>
    </section>
  );
}
