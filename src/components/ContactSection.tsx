import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MapPin, Send, Mail, Loader2, Instagram, Facebook } from "lucide-react";
import { useContactForm } from "@/hooks/useContactForm";
import { logEvent } from "@/lib/analytics";

export default function ContactSection() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const { mutate, isPending, isSuccess } = useContactForm();

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!form.name.trim()) {
      newErrors.name = "الاسم الكامل مطلوب";
    }

    const phoneRegex = /^01[0125][0-9]{8}$/;
    if (!form.phone.trim()) {
      newErrors.phone = "رقم الهاتف مطلوب";
    } else if (!phoneRegex.test(form.phone.trim().replace(/\s/g, '').replace('+20', ''))) {
      if (!form.phone.includes('+20') && !phoneRegex.test(form.phone.trim())) {
        newErrors.phone = "رقم الهاتف غير صحيح (01XXXXXXXXX)";
      }
    }

    if (!form.message.trim()) {
      newErrors.message = "الرسالة مطلوبة";
    } else if (form.message.trim().length < 10) {
      newErrors.message = "يرجى كتابة رسالة أكثر تفصيلاً";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutate(form, {
      onSuccess: () => {
        setForm({ name: "", phone: "", message: "" });
        logEvent("Interaction", "Contact Form Submit", form.name);
      },
    });
  };

  return (
    <section className="py-16 px-4 bg-background relative overflow-hidden" id="contact">
      {/* Atmospheric Soft Light */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_0%_0%,rgba(212,175,55,0.03)_0%,transparent_50%)] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_100%,rgba(212,175,55,0.03)_0%,transparent_50%)] pointer-events-none" />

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
            className="text-muted-foreground font-body max-w-lg mx-auto"
          >
            نحن هنا لخدمتكم. شاركونا استفساراتكم وسيقوم فريقنا بالتواصل معكم في أقرب وقت.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Form Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.02)] border border-gold/10 p-8 md:p-12 rounded-[2.5rem] relative h-full flex flex-col justify-center"
          >
            <div className="mb-8">
              <h3 className="font-heading text-2xl text-foreground mb-2">أرسل لنا رسالة</h3>
              <p className="text-muted-foreground text-sm font-body">نحن نسعد دائماً باستفساراتكم واقتراحاتكم.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground/70 font-body px-1">الاسم الكامل</label>
                  <input
                    type="text"
                    placeholder="أدخل اسمك الكريم"
                    value={form.name}
                    disabled={isPending}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: "" });
                    }}
                    className={`w-full px-5 py-4 rounded-2xl border ${errors.name ? 'border-red-500' : 'border-gold/15'} bg-offwhite/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-4 focus:ring-gold/5 transition-all placeholder:text-muted-foreground/40 font-body disabled:opacity-50`}
                  />
                  {errors.name && <p className="text-red-500 text-[10px] mt-1 pr-1">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground/70 font-body px-1">رقم الهاتف</label>
                  <input
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    dir="ltr"
                    value={form.phone}
                    disabled={isPending}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      if (errors.phone) setErrors({ ...errors, phone: "" });
                    }}
                    className={`w-full px-5 py-4 rounded-2xl border ${errors.phone ? 'border-red-500' : 'border-gold/15'} bg-offwhite/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-4 focus:ring-gold/5 transition-all placeholder:text-muted-foreground/40 font-body text-right disabled:opacity-50`}
                  />
                  {errors.phone && <p className="text-red-500 text-[10px] mt-1 pr-1">{errors.phone}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground/70 font-body px-1">الرسالة</label>
                <textarea
                  placeholder="كيف يمكننا مساعدتك؟"
                  rows={4}
                  value={form.message}
                  disabled={isPending}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: "" });
                  }}
                  className={`w-full px-5 py-4 rounded-2xl border ${errors.message ? 'border-red-500' : 'border-gold/15'} bg-offwhite/50 focus:bg-white focus:outline-none focus:border-gold/50 focus:ring-4 focus:ring-gold/5 transition-all placeholder:text-muted-foreground/40 font-body resize-none disabled:opacity-50`}
                />
                {errors.message && <p className="text-red-500 text-[10px] mt-1 pr-1">{errors.message}</p>}
              </div>
              
              <button
                type="submit"
                disabled={isPending}
                className="w-full gold-gradient text-white px-8 py-4 rounded-2xl font-bold font-body text-base flex items-center justify-center gap-3 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest relative overflow-hidden group shadow-[0_10px_20px_rgba(212,175,55,0.2)]"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                {isPending ? (
                  <>
                    <span>جاري الإرسال...</span>
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </>
                ) : (
                  <>
                    <span>إرسال الرسالة</span>
                    <Send className="w-5 h-5 rtl:rotate-180 group-hover:translate-x-[-4px] transition-transform" />
                  </>
                )}
              </button>
              
              {isSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="bg-green-50 p-4 rounded-xl border border-green-100 flex items-center justify-center gap-3 mt-4"
                >
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <p className="text-green-700 font-medium font-body text-sm">
                    تم استلام رسالتك بنجاح. سيتم التواصل معك قريباً.
                  </p>
                </motion.div>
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
            <div className="space-y-8 mb-8">
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-xl bg-gold/5 flex items-center justify-center shrink-0 border border-gold/10 group-hover:bg-gold/10 transition-colors duration-300">
                  <Phone className="w-5 h-5 text-gold" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-lg text-foreground">اتصل بنا</h4>
                  <div className="flex flex-col gap-1">
                    <a href="tel:+201033283368" className="text-muted-foreground font-body text-sm hover:text-gold transition-colors" dir="ltr">+20 103 328 3368</a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-xl bg-gold/5 flex items-center justify-center shrink-0 border border-gold/10 group-hover:bg-gold/10 transition-colors duration-300">
                  <Mail className="w-5 h-5 text-gold" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-lg text-foreground">البريد الإلكتروني</h4>
                  <a href="mailto:sewarstore547@gmail.com" className="text-muted-foreground font-body text-sm hover:text-gold transition-colors">
                    sewarstore547@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-xl bg-gold/5 flex items-center justify-center shrink-0 border border-gold/10 group-hover:bg-gold/10 transition-colors duration-300">
                  <MapPin className="w-5 h-5 text-gold" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-lg text-foreground">معرضنا</h4>
                  <p className="text-muted-foreground font-body text-sm leading-relaxed whitespace-pre-line">
                    شارع عبدالرحمن على شارع المحطة، حلوان{"\n"}القاهرة، مصر
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links Row */}
            <div className="flex items-center gap-4 mb-8 pt-6 border-t border-gold/10">
              <span className="text-xs font-bold tracking-widest uppercase text-muted-foreground/60 mr-2">تابعنا:</span>
              <a 
                href="https://www.tiktok.com/@s.ewar" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-full bg-gold/5 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-300"
                title="TikTok"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"></path>
                </svg>
              </a>
              <a 
                href="https://www.instagram.com/s.ewar.eg" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-full bg-gold/5 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-300"
                title="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a 
                href="https://www.facebook.com/share/18MFTCURdr/?mibextid=wwXIfr" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-full bg-gold/5 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-300"
                title="Facebook"
              >
                <Facebook size={18} />
              </a>
              <a 
                href="https://wa.me/201033283368" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-full bg-gold/5 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-300"
                title="WhatsApp"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              </a>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-gold/10 shadow-lg relative group flex-1 min-h-[180px] w-full mt-auto">
              <div className="absolute inset-0 bg-gold/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10 mix-blend-overlay"></div>
              <iframe
                title="موقع المتجر"
                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d305.88168872038784!2d31.334573826694943!3d29.84534220430942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjnCsDUwJzQzLjEiTiAzMcKwMjAnMDUuMCJF!5e0!3m2!1sen!2seg!4v1775215237475!5m2!1sen!2seg"
                className="w-full h-full grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
