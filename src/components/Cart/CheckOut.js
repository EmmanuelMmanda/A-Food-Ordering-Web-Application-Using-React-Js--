import Icon from "../UI/Icon";

const fields = [
  ["fullname", "Name", "person", "name", 100],
  ["phone", "Phone number", "message", "tel", 24],
  ["address", "Address", "pin", "street-address", 250],
];

export default function CheckOut({ onSubmit, delivery, setDelivery, locked, status, preview }) {
  function validate(event) {
    event.preventDefault();
    const values = {};
    for (const [name] of fields) {
      const input = event.currentTarget.elements.namedItem(name);
      const value = input.value.trim();
      let error = "";
      if (!value) error = "Please fill in this field.";
      else if (name === "phone" && !/^\+?\d{7,15}$/.test(value.replace(/[\s().-]/g, ""))) {
        error = "Enter a valid phone number.";
      }
      input.setCustomValidity(error);
      if (!input.reportValidity()) return;
      values[name] = value;
    }
    onSubmit(values);
  }

  return (
    <form onSubmit={validate} aria-busy={status === "sending"}>
      <h2>Delivery details</h2>
      {fields.map(([name, label, icon, autocomplete, maxLength]) => (
        <label key={name}>
          {label}
          <span className="field">
            <input name={name} type={name === "phone" ? "tel" : "text"}
              autoComplete={preview ? "off" : autocomplete} required maxLength={maxLength}
              value={delivery[name]} disabled={locked}
              onChange={event => {
                event.target.setCustomValidity("");
                setDelivery({ ...delivery, [name]: event.target.value });
              }} />
            <Icon name={icon} />
          </span>
        </label>
      ))}
      <p className="terms">{preview ? "Preview only. Use test details." : "Pay on delivery."}</p>
      <button className="primary" disabled={locked} type="submit">
        {status === "sending" ? "Sending…" : "Confirm order"} <Icon name="next" />
      </button>
    </form>
  );
}
