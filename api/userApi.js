import axios from "axios";
import { API_BASE_URL, getAuthHeaders } from "../src/config/api";

const USER_BASE_URL = `${API_BASE_URL}/api/users`;
const PRODUCT_BASE_URL = `${API_BASE_URL}/api/products`;

export const loginAPI = async (credentials) => {
  try {
    const response = await axios.post(`${USER_BASE_URL}/login`, credentials, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

export const registerAPI = async (userData) => {
  try {
    const response = await axios.post(`${USER_BASE_URL}/register`, userData, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

export const addProductAPI = async (productData) => {
  try {
    const response = await axios.post(PRODUCT_BASE_URL, productData, {
      withCredentials: true,
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error("Network Error");
  }
};
