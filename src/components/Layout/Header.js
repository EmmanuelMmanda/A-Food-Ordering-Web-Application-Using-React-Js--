import { useContext } from "react";
import CartContext from "../../store/Cart-Context";
import Icon from "../UI/Icon";

export default function Header({ cartOpen, onOpen, onClose, heading, preview, locked }) {
  const { count } = useContext(CartContext);
  const summary = count + (count === 1 ? " item" : " items");
  return (
    <header>
      {cartOpen ? (
        <h1 ref={heading} tabIndex="-1" className="brand">
          <button aria-label="Back to menu" disabled={locked} onClick={onClose}>
            <Icon name="back" />
          </button>
          Your cart
        </h1>
      ) : <span className="brand">Foody</span>}
      {preview && <small className="preview">Preview</small>}
      {cartOpen ? <span className="badge">{summary}</span> : (
        <button className="cart-link" onClick={onOpen} aria-label={"View cart, " + summary}>
          <span className="badge" aria-live="polite">{summary}</span>
        </button>
      )}
    </header>
  );
}
