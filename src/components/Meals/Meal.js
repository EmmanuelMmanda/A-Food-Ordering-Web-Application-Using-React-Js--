import { useContext } from "react";
import { money } from "../../format";
import CartContext from "../../store/Cart-Context";
import MealImage from "../UI/MealImage";
import Icon from "../UI/Icon";

export default function Meal({ meal, eager }) {
  const { items, adjust } = useContext(CartContext);
  const amount = items.find(item => item.id === meal.id)?.amount || 0;
  return (
    <article>
      <MealImage meal={meal} eager={eager} />
      <h2>{meal.desc}</h2>
      <div className="line">
        <strong className="price">{money(meal.price)}</strong>
        <div role="group" className="stepper" aria-label={meal.desc}>
          <button disabled={!amount} aria-label={"Remove one " + meal.desc}
            onClick={() => adjust(meal, -1)}><Icon name="minus" /></button>
          <output>{amount}</output>
          <button aria-label={"Add one " + meal.desc}
            onClick={() => adjust(meal, 1)}><Icon name="plus" /></button>
        </div>
      </div>
    </article>
  );
}
