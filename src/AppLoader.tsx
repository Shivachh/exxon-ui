import { useMsal } from "@azure/msal-react";
import {
  InteractionStatus,
  EventType,
  AuthenticationResult,
} from "@azure/msal-browser";
import { Center, Loader } from "@mantine/core";
import { useEffect } from "react";
import App from "./App";

export default function AppLoader() {
  const { instance, inProgress } = useMsal();

  useEffect(() => {
    if (inProgress === InteractionStatus.None) {
      const accounts = instance.getAllAccounts();
      if (accounts.length > 0 && !instance.getActiveAccount()) {
        instance.setActiveAccount(accounts[0]);
      }
    }
  }, [inProgress, instance]);

  useEffect(() => {
    const callbackId = instance.addEventCallback((event) => {
      if (
        event.eventType === EventType.LOGIN_SUCCESS &&
        (event.payload as AuthenticationResult)?.account
      ) {
        const account = (event.payload as AuthenticationResult).account;
        instance.setActiveAccount(account);
      }
    });

    return () => {
      if (callbackId) instance.removeEventCallback(callbackId);
    };
  }, [instance]);

  if (inProgress !== InteractionStatus.None) {
    return (
      <Center h="100%">
        <Loader color="blue" size="md" />
      </Center>
    );
  }

  return <App />;
}
