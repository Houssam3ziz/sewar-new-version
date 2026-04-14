
interface CustomerData {
  full_name: string;
  phone_primary: string;
  phone_secondary?: string;
  email: string;
  address: string;
  location_link?: string;
}

interface OrderItem {
  product: { name: string };
  quantity: number;
  price: string;
}

export const getItemsHtml = (items: OrderItem[]) => {
  return items.map(item => `
    <tr>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.product.name}</td>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border: 1px solid #ddd; text-align: left;">${parseFloat(item.price).toLocaleString("en-US")} ج.م</td>
    </tr>
  `).join('');
};

export const getLocationHtml = (link?: string) => {
  if (!link) return 'لا يوجد';
  return `<a href="${link}" style="color: #b88e36; text-decoration: underline;">فتح في خرائط Google</a>`;
};
