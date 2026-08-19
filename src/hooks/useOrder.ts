import { useMutation } from "@tanstack/react-query";
import { api, OrderData } from "@/lib/api";
import { toast } from "sonner";

export const useCreateOrder = () => {
  return useMutation({
    mutationFn: (data: OrderData) => api.orders.create(data),
    onSuccess: () => {
      toast.success("تم إرسال طلبك بنجاح!");
    },
    onError: (error: Error) => {
      toast.error("فشل في إرسال الطلب. يرجى المحاولة مرة أخرى.");
      console.error("Order creation error:", error);
    },
  });
};
