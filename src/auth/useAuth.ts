import { useMsal } from "@azure/msal-react";
import { AccountInfo, InteractionRequiredAuthError } from "@azure/msal-browser";

const isMockMode = import.meta.env.VITE_MOCK_MSAL === "true";
// const isDevEnv = import.meta.env.MODE === "development";

// const frontendOrigin = isDevEnv
//   ? "http://localhost:5173"
//   : "https://wa-emassist-dev02.azurewebsites.net";

export function useAuth() {
  const { instance, accounts } = useMsal();

  const login = () => {
    if (isMockMode) {
      localStorage.setItem("auth_token", "mocked.jwt.token.1234");
      localStorage.setItem(
        "mock_user",
        JSON.stringify({ username: "dev@emassist.com" })
      );
      window.location.href = "/dashboard";
    } else {
      instance
        .loginPopup({ scopes: ["user.read"] })
        .then((response) => {
          instance.setActiveAccount(response.account);
        })
        .catch((err) => {
          console.error("Login popup error:", err);
        });
    }
  };

  const logout = (options?: { postLogoutRedirectUri?: string }) => {
    if (isMockMode) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("mock_user");
      window.location.href = "/login?loggedOut=true";
    } else {
      const active = instance.getActiveAccount() ?? accounts[0];
      const logoutRedirect =
        options?.postLogoutRedirectUri ||
        `${import.meta.env.VITE_FRONTEND_URL}/login?loggedOut=true`;

      if (active) {
        instance.logoutRedirect({
          postLogoutRedirectUri: logoutRedirect,
          account: active,
        });
      } else {
        instance.clearCache();
        window.location.href = logoutRedirect;
      }
    }
  };

  const getToken = async (): Promise<string | null> => {
    if (isMockMode) return "mocked.jwt.token.1234";

    let activeAccount = instance.getActiveAccount();
    if (!activeAccount && accounts.length > 0) {
      activeAccount = accounts[0];
      instance.setActiveAccount(activeAccount);
    }

    if (!activeAccount) {
      return null;
    }

    try {
      const result = await instance.acquireTokenSilent({
        account: activeAccount,
        scopes: ["user.read"],
      });
      return result.accessToken;
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        console.warn("Silent token failed. Prompting login popup...");
        await instance.loginPopup({ scopes: ["user.read"] });
      } else {
        console.error("Token acquisition error:", err);
      }
      return null;
    }
  };

  let activeAccount = instance.getActiveAccount();
  if (!activeAccount && accounts.length > 0) {
    activeAccount = accounts[0];
    instance.setActiveAccount(activeAccount);
  }

  // const account = isMockMode ? { username: "dev@emassist.com" } : activeAccount;

  const account: AccountInfo | null = isMockMode
    ? ({
        username: "dev@emassist.com",
        localAccountId: "mock-local",
      } as AccountInfo)
    : activeAccount;

  return { login, logout, getToken, account };
}
