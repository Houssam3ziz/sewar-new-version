
interface CustomerData {
  full_name: string;
  phone_primary: string;
  phone_secondary?: string;
  email: string;
  address: string;
  location_link?: string;
}

interface OrderItem {
  product: { name: string; image: string };
  quantity: number;
  price: string;
  weight: number;
}

export const getItemsHtml = (items: OrderItem[]) => {
  return items.map(item => `
    <tr style="font-family: 'Cairo', 'Almarai', Tahoma, Arial, sans-serif;">
      <td style="padding: 12px 10px; border: 1px solid #eeeeee; text-align: right;">
        <div style="display: flex; align-items: center; gap: 12px; direction: rtl;">
          <img src="${item.product.image}" alt="${item.product.name}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid #f0f0f0;" />
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <span style="font-weight: 600; color: #444; font-size: 14px;">${item.product.name}</span>
            <span style="font-size: 12px; color: #888;">الوزن: ${item.weight} جرام</span>
          </div>
        </div>
      </td>
      <td style="padding: 12px 10px; border: 1px solid #eeeeee; text-align: center; font-size: 14px; color: #666;">${item.quantity}</td>
      <td style="padding: 12px 10px; border: 1px solid #eeeeee; text-align: left; font-weight: bold; font-size: 14px; color: #b88e36; white-space: nowrap;">${parseFloat(item.price).toLocaleString("en-US")} ج.م</td>
    </tr>
  `).join('');
};

export const getLocationHtml = (link?: string) => {
  if (!link) return '<span style="color: #999; font-style: italic; font-size: 13px;">لا يوجد</span>';
  return `<a href="${link}" style="color: #b88e36; text-decoration: none; font-weight: bold; border-bottom: 1px solid #b88e36; font-size: 13px;">فتح في خرائط Google 📍</a>`;
};
