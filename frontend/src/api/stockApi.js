import api from "./axios";

export const getProductLedger = async (productId) => {
  const response = await api.get(`/products/${productId}/ledger`);
  return response.data;
};