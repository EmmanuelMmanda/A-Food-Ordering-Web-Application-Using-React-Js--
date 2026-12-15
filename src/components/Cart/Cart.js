import { useContext, useEffect, useRef } from "react";
import CartContext from "../../store/Cart-Context";
import CheckOut from "./CheckOut";
import Icon from "../UI/Icon";
import MealImage from "../UI/MealImage";
import { money } from "../../format";

export default function Cart({ requestDelivery, onClose, delivery, setDelivery, outcome,
  setOutcome, locked, preview }) {
  const { items, totalAmount, resetCart, adjust } = useContext(CartContext);
  const pending = useRef(false);
  const message = useRef(null);
  const { status, reference } = outcome;

  useEffect(() => {
    if (status !== "sending") message.current?.focus();
  }, [status]);

  async function sendOrder(details) {
    if (!items.length || pending.current || locked) return;
    pending.current = true;
    setOutcome({ status: "sending" });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const result = await requestDelivery({ ...details, mealsData: items }, controller.signal);
      if (result.status === "confirmed" && result.reference) {
        resetCart();
        setDelivery({ fullname: "", phone: "", address: "" });
      }
      setOutcome(result);
    } catch {
      setOutcome({ status: "unknown" });
    } finally {
      clearTimeout(timer);
      pending.current = false;
    }
  }

  if (!items.length) {
    return (
      <div className="notice">
        <h2 ref={message} tabIndex="-1">{reference ? "Order request received" : "Your cart is empty"}</h2>
        {reference && <p>Reference: {reference}</p>}
        <button className="primary" onClick={onClose}>Back to menu</button>
      </div>
    );
  }

  return (
    <div className="checkout">
      <section aria-label="Selected meals">
        {items.map(item => (
          <div className="cart-row" key={item.id}>
            <MealImage meal={item} eager />
            <div>
              <strong>{item.desc}</strong>
              <div className="quantity">
                Qty {item.amount}
                <button aria-label={"Remove " + item.desc} disabled={locked}
                  onClick={() => adjust(item, -item.amount)}><Icon name="remove" /></button>
              </div>
            </div>
            <strong>{money(item.price * item.amount)}</strong>
          </div>
        ))}
        <div className="line total">
          <strong>Total</strong><strong className="price">{money(totalAmount)}</strong>
        </div>
      </section>
      <div>
        <CheckOut onSubmit={sendOrder} delivery={delivery} setDelivery={setDelivery}
          locked={locked} status={status} preview={preview} />
        {status === "refused" && <p role="alert" ref={message} tabIndex="-1">Order declined. Your cart is saved on this page. Check your details and try again.</p>}
        {status === "unknown" && (
          <div role="alert" ref={message} tabIndex="-1">
            <p>No confirmation received. Check with the restaurant before sending again.</p>
            <button className="secondary" onClick={() => setOutcome({})}>I checked. No order was received.</button>
          </div>
        )}
        {status === "preview" && <p role="status" ref={message} tabIndex="-1">Delivery details checked. No order was sent.</p>}
      </div>
    </div>
  );
}
