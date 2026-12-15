import { useContext, useEffect, useState } from "react";
import CartContext from "../../store/Cart-Context";
import { money } from "../../format";
import Icon from "../UI/Icon";
import Meal from "./Meal";

export default function Meals({ loadMeals, onOpen }) {
  const { count, totalAmount } = useContext(CartContext);
  const [menu, setMenu] = useState(null);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let current = true;
    setMenu(null);
    loadMeals(controller.signal)
      .then(items => { if (current) setMenu(items); })
      .catch(() => { if (current) setMenu(false); })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt, loadMeals]);

  return (
    <>
      <h1>Choose your meal</h1>
      {menu === null && <p role="status">Loading meals…</p>}
      {menu && menu.length ? (
        <div className="menu">
          {menu.map((meal, i) => <Meal key={meal.id} meal={meal} eager={i < 2} />)}
        </div>
      ) : menu !== null && (
        <div className="notice" role="status">
          <p>{menu ? "No meals available right now." : "Couldn’t load the menu."}</p>
          <button className="primary" onClick={() => retry(attempt + 1)}>Try again</button>
        </div>
      )}
      {count > 0 && (
        <div className="dock">
          <button className="primary" onClick={onOpen}>View cart · {money(totalAmount)} <Icon name="next" /></button>
        </div>
      )}
    </>
  );
}
