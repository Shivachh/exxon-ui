import React from "react";
import ReactDOM from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { MsalProvider } from "@azure/msal-react";
import { datadogRum } from "@datadog/browser-rum";
import { reactPlugin } from "@datadog/browser-rum-react";

import { msalInstance } from "./auth/msalInstance";
import AppLoader from "./AppLoader";
import "@mantine/core/styles.css";
import "./styles/index.css";
import { Notifications } from "@mantine/notifications";
import "@mantine/notifications/styles.css";
import "@mantine/dates/styles.css";
import ErrorBoundary from "./ErrorBoundary";

datadogRum.init({
  applicationId: import.meta.env.VITE_DATADOG_APPLICATION_ID,
  clientToken: import.meta.env.VITE_DATADOG_CLIENT_TOKEN,
  site: "datadoghq.com",
  service: "emassist",
  env: "dev",

  // Specify a version number to identify the deployed version of your application in Datadog
  // version: '1.0.0',
  sessionSampleRate: 100,
  sessionReplaySampleRate: 20,
  defaultPrivacyLevel: "mask-user-input",
  plugins: [reactPlugin({ router: false })],
});

const root = document.getElementById("root");

if (root) {
  ReactDOM.createRoot(root).render(
    <ErrorBoundary>
      <MsalProvider instance={msalInstance}>
        <MantineProvider defaultColorScheme="dark">
          <Notifications position="top-right" />
          <AppLoader />
        </MantineProvider>
      </MsalProvider>
    </ErrorBoundary>
  );
} else {
  console.error("No #root element found");
}
