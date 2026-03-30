import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MapPin, Send, Mail } from "lucide-react";

export default function ContactSection() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", phone: "", message: "" });
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <section className="py-16 px-4 bg-background relative overflow-hidden" id="contact">
      {/* Decorative Gold Blurs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gold/5 blur-[100px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold/5 blur-[100px] rounded-full pointer-events-none translate-x-1/2 translate-y-1/2" />

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="text-center mb-10">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-heading text-4xl md:text-5xl text-foreground mb-4"
          >
            تواصل <span className="gold-text">معنا</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground font-body max-w-xl mx-auto"
          >
            نحن هنا لنستمع إليك ونجيب على استفساراتك. لا تتردد في التواصل معنا لمساعدتك في العثور على ما يناسب ذوقك الرفيع.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Form Side */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3 bg-white shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-gold/10 p-6 md:p-8 rounded-3xl relative h-full flex flex-col justify-center"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80 font-body px-1">الاسم الكامل</label>
                  <input
                    type="text"
                    placeholder="أدخل اسمك الكريم"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-border/80 bg-background/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all placeholder:text-muted-foreground/50 font-body"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80 font-body px-1">رقم الهاتف</label>
                  <input
                    type="tel"
                    placeholder="+20 1XX XXX XXXX"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-border/80 bg-background/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all placeholder:text-muted-foreground/50 font-body text-right"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-body px-1">الرسالة</label>
                <textarea
                  placeholder="كيف يمكننا مساعدتك؟"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-border/80 bg-background/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all placeholder:text-muted-foreground/50 font-body resize-none"
                />
              </div>
              
              <button
                type="submit"
                className="w-full gold-gradient text-white px-6 py-3 rounded-xl font-bold font-body text-lg flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(212,175,55,0.2)] hover:shadow-[0_15px_30px_rgba(212,175,55,0.3)] hover:-translate-y-1 transition-all duration-300"
              >
                <span>إرسال</span>
                <Send className="w-5 h-5 rtl:rotate-180" />
              </button>
              
              {sent && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className="text-center text-green-600 font-medium font-body mt-4"
                >
                  شكراً لك! تم إرسال رسالتك بنجاح وسيتم التواصل معك قريباً.
                </motion.p>
              )}
            </form>
          </motion.div>

          {/* Contact Info Side */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 flex flex-col h-full lg:pt-4"
          >
            <div className="space-y-6 mb-6">
              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-colors duration-500 shadow-sm border border-gold/20">
                  <Phone className="w-6 h-6 text-gold group-hover:text-white transition-colors duration-500" />
                </div>
                <div className="space-y-1 pt-1">
                  <h4 className="font-heading text-xl text-foreground">اتصل بنا</h4>
                  <p className="text-muted-foreground font-body text-sm transition-colors group-hover:text-foreground" dir="ltr">+20 100 000 0000</p>
                  <p className="text-muted-foreground font-body text-sm transition-colors group-hover:text-foreground" dir="ltr">+20 120 000 0000</p>
                </div>
              </div>

              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-colors duration-500 shadow-sm border border-gold/20">
                  <Mail className="w-6 h-6 text-gold group-hover:text-white transition-colors duration-500" />
                </div>
                <div className="space-y-1 pt-1">
                  <h4 className="font-heading text-xl text-foreground">البريد الإلكتروني</h4>
                  <p className="text-muted-foreground font-body text-sm transition-colors group-hover:text-foreground">info@sewar.eg</p>
                </div>
              </div>

              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-colors duration-500 shadow-sm border border-gold/20">
                  <MapPin className="w-6 h-6 text-gold group-hover:text-white transition-colors duration-500" />
                </div>
                <div className="space-y-1 pt-1">
                  <h4 className="font-heading text-xl text-foreground">معرضنا</h4>
                  <p className="text-muted-foreground font-body text-sm leading-relaxed transition-colors group-hover:text-foreground">
                    القاهرة، التجمع الخامس<br />مصر
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-gold/10 shadow-lg relative group flex-1 min-h-[180px] w-full mt-auto">
              <div className="absolute inset-0 bg-gold/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10 mix-blend-overlay"></div>
              <iframe
                title="موقع المتجر"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d110502.60385586036!2d31.18842384375!3d30.0594838!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583fa60b21beeb%3A0x79dfb29652962b3b!2sCairo%2C%20Cairo%20Governorate!5e0!3m2!1sen!2seg!4v1"
                className="w-full h-full grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                loading="lazy"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
