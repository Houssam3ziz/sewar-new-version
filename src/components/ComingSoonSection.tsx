import React from "react";
import { motion } from "framer-motion";
import { Rocket, Sparkles, Star } from "lucide-react";

const ComingSoonSection = () => {
  const calculateTimeLeft = () => {
    const launchDate = new Date("2026-04-17T00:00:00").getTime();
    const now = new Date().getTime();
    const difference = launchDate - now;

    if (difference <= 0) return null;

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = React.useState(calculateTimeLeft());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const arabicNumbers = (num: number) => {
    const arabic = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return num.toString().split("").map(d => arabic[parseInt(d)]).join("");
  };

  return (
    <section id="coming-soon" className="relative py-24 md:py-32 overflow-hidden bg-background">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/10 w-64 h-64 bg-gold/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-gold/10 border border-gold/20 mb-8"
          >
            <Rocket className="w-8 h-8 md:w-10 md:h-10 text-gold animate-[bounce_2s_infinite]" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-6xl font-heading font-bold text-brown mb-6"
          >
            انتظرونا قريباً.. <span className="gold-text">الإنطلاق الكبير!</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-2xl text-foreground/70 mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            تجهيزاتنا في مراحلها الأخيرة لنقدم لكم أرقى تشكيلات الذهب والمجوهرات التي تليق بكم.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <div className="relative inline-block">
              <div className="absolute -inset-4 gold-gradient opacity-20 blur-xl rounded-full animate-pulse" />
              <div className="relative bg-white border-2 border-gold/30 rounded-3xl px-8 py-6 md:px-16 md:py-10 shadow-2xl mb-8">
                <p className="text-gold font-bold text-sm md:text-base mb-2 uppercase tracking-widest">موعد الإطلاق</p>
                <h3 className="text-4xl md:text-7xl font-heading font-black text-brown font-numbers flex items-center justify-center gap-4">
                  <span className="relative">
                    ١٧
                    <Sparkles className="absolute -top-4 -right-4 w-6 h-6 text-gold animate-pulse" />
                  </span>
                  <span className="text-gold/20">/</span>
                  <span>٠٤</span>
                </h3>
                <div className="mt-4 flex items-center justify-center gap-2 text-gold/60">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-medium">سِوار – بريق الفخامة</span>
                  <Star className="w-4 h-4 fill-current" />
                </div>
              </div>
            </div>

            {/* Countdown Timer */}
            {timeLeft && (
              <div className="flex justify-center gap-3 md:gap-6 mt-8">
                {[
                  { label: "أيام", value: timeLeft.days },
                  { label: "ساعات", value: timeLeft.hours },
                  { label: "دقائق", value: timeLeft.minutes },
                  { label: "ثواني", value: timeLeft.seconds },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 md:w-24 md:h-24 bg-brown text-white rounded-2xl flex items-center justify-center text-2xl md:text-4xl font-numbers font-black shadow-lg border border-gold/20 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gold/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                      <span className="relative z-10">{arabicNumbers(item.value)}</span>
                    </div>
                    <span className="mt-2 text-[10px] md:text-sm font-bold text-gold uppercase tracking-tighter">
                      {item.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Floating Sparkles Animation */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-gold/20 text-2xl"
            initial={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%`,
              opacity: 0
            }}
            animate={{ 
              y: [-20, -100],
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5]
            }}
            transition={{ 
              duration: 2 + Math.random() * 3, 
              repeat: Infinity,
              delay: Math.random() * 5
            }}
          >
            🚀
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default ComingSoonSection;
