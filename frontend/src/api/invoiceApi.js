
import api from "./axios";

export const generateInvoice = async (orderId) => {
  const response = await api.post(`/invoices/${orderId}/generate`);
  return response.data;
};

export const getInvoice = async (orderId) => {
  const response = await api.get(`/invoices/${orderId}`);
  return response.data;
};

export const getAllInvoices = async (page = 1, limit = 10) => {
  const response = await api.get(
    `/invoices?page=${page}&limit=${limit}`
  );
  return response.data;
};
