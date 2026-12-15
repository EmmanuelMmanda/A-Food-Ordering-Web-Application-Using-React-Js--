const shillings = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export const money = value => "TSh " + shillings.format(value);
