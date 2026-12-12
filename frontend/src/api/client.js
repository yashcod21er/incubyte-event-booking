import axios from "axios";
import { readSession } from "./session";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
});

let handleSessionRejected = () => {};

client.interceptors.request.use((config) => {
  const session = readSession();

  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }

  return config;
});

// A failed login also returns 401, but it carries no token, so it is left to
// the login form.
client.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config.headers.Authorization) {
    handleSessionRejected();
  }

  return Promise.reject(error);
});

/**
 * Sets what happens when the API rejects the saved token. The handler is looked
 * up when a response arrives, so it also covers requests that are already on
 * their way. Returns a function that removes it.
 */
export const onSessionRejected = (handler) => {
  handleSessionRejected = handler;

  return () => {
    handleSessionRejected = () => {};
  };
};

export default client;
