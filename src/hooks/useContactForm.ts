import { useMutation } from "@tanstack/react-query";
import { api, ContactFormData, ContactResponse } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

export const useContactForm = () => {
  return useMutation({
    mutationFn: (data: ContactFormData) => api.contact.submit(data),
    onSuccess: () => {
      toast({
        title: "تم الإرسال بنجاح",
        description: "شكراً لك! سنتواصل معك في أقرب وقت ممكن.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في الإرسال",
        description: error.message || "حدث خطأ أثناء محاولة إرسال رسالتك. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });
};
