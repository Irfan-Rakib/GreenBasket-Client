const takaFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
});

export const formatTaka = (value) => {
  const amount = Number(value);
  return takaFormatter.format(Number.isFinite(amount) ? amount : 0);
};
