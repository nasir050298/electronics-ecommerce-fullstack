import React, { createContext, useContext, useMemo, useState } from 'react';
const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  const [coupon, setCouponState] = useState(() => JSON.parse(localStorage.getItem('coupon') || 'null'));
  const save = (next) => { setItems(next); localStorage.setItem('cart', JSON.stringify(next)); };
  const setCoupon = (next) => { setCouponState(next); next ? localStorage.setItem('coupon', JSON.stringify(next)) : localStorage.removeItem('coupon'); };
  const addToCart = (product, qty=1) => save(items.find(i=>i._id===product._id) ? items.map(i=>i._id===product._id?{...i, quantity:Math.min((i.stock||999), i.quantity+Number(qty))}:i) : [...items, {...product, quantity:Number(qty)}]);
  const updateQty = (id, quantity) => save(items.map(i=>i._id===id?{...i,quantity:Math.min(i.stock||999, Number(quantity))}:i).filter(i=>i.quantity>0));
  const remove = (id) => save(items.filter(i=>i._id!==id));
  const clear = () => { save([]); setCoupon(null); };
  const subtotal = items.reduce((s,i)=>s+(i.discountPrice||i.price)*i.quantity,0);
  const shipping = items.length ? (subtotal>1000?0:60) : 0;
  const discount = coupon?.discount || 0;
  const total = Math.max(subtotal + shipping - discount, 0);
  return <CartContext.Provider value={{items, addToCart, updateQty, remove, clear, subtotal, shipping, discount, total, coupon, setCoupon, count:items.reduce((s,i)=>s+i.quantity,0)}}>{children}</CartContext.Provider>;
}
