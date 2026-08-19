import { getProductPrice, Product, fallbackGoldPrices } from "@/data/products";
import { getItemsHtml, getLocationHtml } from "./formatEmail";

const SERVICE_ID = "service_3w6xapj";
const TEMPLATE_ID = "template_6x1h2l8";
const PUBLIC_KEY = "gTqMNueqFQLjkX4WL";

interface OrderCustomerData {
  full_name: string;
  phone_primary: string;
  phone_secondary?: string;
  email: string;
  address: string;
  location_link?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export const sendOrderNotification = async (orderData: OrderCustomerData, cartItems: CartItem[], total: number, livePrices?: Record<string, number>) => {
  const formattedItemsForHtml = cartItems.map(item => ({
    product: { 
      name: item.product.name,
      image: item.product.image 
    },
    quantity: item.quantity,
    price: getProductPrice(item.product, livePrices).toString(),
    weight: item.product.weight
  }));

  const items_html = getItemsHtml(formattedItemsForHtml);
  const location_html = getLocationHtml(orderData.location_link);

  const prices = livePrices ?? fallbackGoldPrices;
  const gold_prices_text = `عيار 24: ${prices["24K"]} | عيار 21: ${prices["21K"]} | عيار 18: ${prices["18K"]}`;
  const order_time = new Intl.DateTimeFormat('ar-EG', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo'
  }).format(new Date());

  const templateParams = {
    full_name: orderData.full_name,
    phone_primary: orderData.phone_primary,
    phone_secondary: orderData.phone_secondary || 'لا يوجد',
    email: orderData.email,
    address: orderData.address,
    location_html: location_html,
    items_html: items_html,
    order_time: order_time,
    gold_prices: gold_prices_text,
    total: total.toLocaleString("en-US"),
  };

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: templateParams
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Email sending failed: ${error}`);
    }

    console.log('Email sent successfully');
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    // We don't want to block the order completion if email failing, but we log it
    return false;
  }
};