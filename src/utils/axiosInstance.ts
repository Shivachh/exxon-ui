import axios from "axios";
import { msalInstance } from "../auth/msalInstance";
import { InteractionRequiredAuthError } from "@azure/msal-browser";

const instance = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_API_URL}/api/v1`,
});

instance.interceptors.request.use(async (config) => {
  const accounts = msalInstance.getAllAccounts();
  if (accounts.length === 0) return config;

  try {
    const result = await msalInstance.acquireTokenSilent({
      scopes: [`api://${import.meta.env.VITE_AZURE_CLIENT_ID}/access_as_user`],
      account: accounts[0],
    });

    if (result?.accessToken) {
      config.headers.Authorization = `Bearer ${result.accessToken}`;
    }
  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      await msalInstance.acquireTokenRedirect({
        scopes: [
          `api://${import.meta.env.VITE_AZURE_CLIENT_ID}/access_as_user`,
        ],
      });
    } else {
      console.error("Token acquisition error:", error);
    }
  }

  return config;
});

export default instance;
