import { useReducer } from "react";
import CartContext from "./Cart-Context";

// One source of truth for menu, cart and submitted quantities.
export function reduceCart(items, { meal, change }) {
  if (!meal) return [];
  const index = items.findIndex(item => item.id === meal.id);
  const amount = (items[index]?.amount || 0) + change;
  if (amount <= 0) return items.filter(item => item.id !== meal.id);
  if (index < 0) return [...items, { ...meal, amount }];
  return items.map((item, i) => i === index ? { ...item, amount } : item);
}

export default function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reduceCart, []);
  const value = {
    items,
    count: items.reduce((sum, item) => sum + item.amount, 0),
    totalAmount: items.reduce((sum, item) => sum + item.amount * item.price, 0),
    adjust: (meal, change) => dispatch({ meal, change }),
    resetCart: () => dispatch({}),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
