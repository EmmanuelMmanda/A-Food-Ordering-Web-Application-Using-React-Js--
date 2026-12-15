import { useState } from "react";
import Icon from "./Icon";

export default function MealImage({ meal, eager }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="photo" aria-hidden="true">
      {meal.img && !failed ? (
        <img loading={eager ? "eager" : "lazy"} alt="" src={meal.img}
          referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : <Icon name="plate" />}
    </div>
  );
}
