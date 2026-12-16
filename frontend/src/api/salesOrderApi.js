import api from "./axios";

export const getSalesOrders = async (params = {}) => {
  const response = await api.get("/sales-orders", { params });
  return response.data;
};

export const getSalesOrderById = async (id) => {
  const response = await api.get(`/sales-orders/${id}`);
  return response.data;
};

export const createSalesOrder = async (orderData) => {
  const response = await api.post("/sales-orders", orderData);
  return response.data;
};

export const confirmSalesOrder = async (id) => {
  const response = await api.patch(`/sales-orders/${id}/confirm`);
  return response.data;
};

export const cancelSalesOrder = async (id) => {
  const response = await api.patch(`/sales-orders/${id}/cancel`);
  return response.data;
};