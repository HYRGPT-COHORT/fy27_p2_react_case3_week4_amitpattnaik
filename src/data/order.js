export const orders = [
  {
    order_id: 1001,
    user_id: 1,
    order_date: "2026-08-10T10:30:00",
    payment_method: "cash",
    total_amount: 1049.98,
    items: [
      {
        details_id: 1,
        product_id: 1,
        product_name: "Laptop",
        quantity: 1,
        price: 999.99,
        subtotal: 999.99,
      },
      {
        details_id: 2,
        product_id: 4,
        product_name: "Travel Backpack",
        quantity: 1,
        price: 49.99,
        subtotal: 49.99,
      },
    ],
  },
  {
    order_id: 1002,
    user_id: 1,
    order_date: "2026-08-05T14:15:00",
    payment_method: "upi",
    total_amount: 159.98,
    items: [
      {
        details_id: 3,
        product_id: 2,
        product_name: "Wireless Headphones",
        quantity: 2,
        price: 79.99,
        subtotal: 159.98,
      },
    ],
  },
];