const shapes = {
  next: "M3 12h18m-7-7 7 7-7 7",
  back: "M21 12H3m7-7-7 7 7 7",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  person: "M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1",
  message: "M21 16a3 3 0 0 1-3 3H9l-5 3V7a3 3 0 0 1 3-3h11q3 0 3 3zM8 10h9m-9 4h6",
  pin: "M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  plate: "M3 17h18M5 14a7 7 0 1 1 14 0ZM12 7V4m-2 0h4",
  remove: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};

export default function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={shapes[name]} />
  </svg>;
}
