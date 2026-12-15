import "./preview.css";

const menu = [
  { id: "chapati", desc: "Chapati, salad & roast chicken", img: "menu-art.webp#chapati", price: 2000 },
  { id: "rice", desc: "Rice & roast potatoes", img: "menu-art.webp#rice", price: 4000 },
];

export const preview = {
  preview: true,
  loadMeals: async () => menu,
  requestDelivery: async () => ({ status: "preview" }),
};
