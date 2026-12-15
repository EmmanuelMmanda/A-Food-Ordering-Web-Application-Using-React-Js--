import { useContext, useLayoutEffect, useRef, useState } from "react";
import Cart from "./components/Cart/Cart";
import Header from "./components/Layout/Header";
import Meals from "./components/Meals/Meals";
import CartContext from "./store/Cart-Context";
import CartProvider from "./store/CartProvider";
import "./index.css";

function Order({ loadMeals, requestDelivery, preview }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [delivery, setDelivery] = useState({ fullname: "", phone: "", address: "" });
  const [outcome, setOutcome] = useState({});
  const { count } = useContext(CartContext);
  const previous = useRef(null);
  const heading = useRef(null);

  useLayoutEffect(() => {
    if (cartOpen) {
      window.scrollTo(0, 0);
      heading.current.focus({ preventScroll: true });
    } else if (previous.current) {
      window.scrollTo(0, previous.current.y);
      previous.current.button.focus({ preventScroll: true });
    }
  }, [cartOpen]);

  function openCart(event) {
    previous.current = { button: event.currentTarget, y: window.scrollY };
    setCartOpen(true);
  }

  function closeCart() {
    setOutcome({});
    setCartOpen(false);
  }

  const locked = outcome.status === "sending" || outcome.status === "unknown";
  return (
    <div className="shell">
      <Header onOpen={openCart} onClose={closeCart} cartOpen={cartOpen}
        locked={locked} heading={heading} preview={preview} />
      <main>
        <div hidden={cartOpen}>
          <Meals loadMeals={loadMeals} onOpen={openCart} />
        </div>
        {cartOpen && (
          <Cart count={count} requestDelivery={requestDelivery} onClose={closeCart}
            delivery={delivery} setDelivery={setDelivery} outcome={outcome}
            setOutcome={setOutcome} locked={locked} preview={preview} />
        )}
      </main>
    </div>
  );
}

export default function App(props) {
  return <CartProvider><Order {...props} /></CartProvider>;
}
