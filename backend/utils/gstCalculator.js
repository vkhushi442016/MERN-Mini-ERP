const SELLER_STATE = "Madhya Pradesh";

const roundMoney = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const calculateGST = ({
  sellingPrice,
  quantity,
  gstRate,
  customerState,
}) => {
  const taxableAmount = roundMoney(sellingPrice * quantity);

  const totalTax = roundMoney(
    taxableAmount * gstRate / 100
  );

  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (
    customerState.trim().toLowerCase() ===
    SELLER_STATE.toLowerCase()
  ) {
    cgst = roundMoney(totalTax / 2);
    sgst = roundMoney(totalTax - cgst);
  } else {
    igst = totalTax;
  }

  return {
    taxableAmount,
    cgst,
    sgst,
    igst,
    totalTax,
    lineTotal: roundMoney(taxableAmount + totalTax),
  };
};

module.exports = {
  calculateGST,
  roundMoney,
  SELLER_STATE,
};