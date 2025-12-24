import { useEffect, useState } from "react";
import {
  Button,
  Paper,
  Title,
  Text,
  Divider,
  Container,
  Stack,
  Group,
  Box,
  Loader,
} from "@mantine/core";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function LoginPage() {
  const { login, account } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const hasSessionExpired = params.get("sessionExpired") === "true";
  const isLoggedOut = params.get("loggedOut") === "true";

  const [hasAttemptedLogin, setHasAttemptedLogin] = useState(false);

  const showSessionExpired =
    hasSessionExpired && !isLoggedOut && !account && hasAttemptedLogin;
  const showLoggedOut = isLoggedOut;

  const redirectPath = params.get("redirect") || "/dashboard";

  useEffect(() => {
    if (account) {
      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 100);
    }
  }, [account, navigate, redirectPath]);

  const handleLogin = () => {
    setHasAttemptedLogin(true);
    login();
  };

  if (account) {
    return (
      <Box
        className="flex items-center justify-center h-screen bg-black text-white"
        role="status"
        aria-live="polite"
      ></Box>
    );
  }

  return (
    <Box className="flex flex-col md:flex-row h-screen w-screen bg-black text-white">
      {/* Left image */}
      <Box
        className="hidden md:block w-1/2 h-full bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/refinery-login-2.jpg')" }}
      />

      {/* Right login panel */}
      <Box className="w-full md:w-1/2 flex items-center justify-center min-h-screen bg-[#1a1b1e] px-6 md:px-12">
        <Container size="xs">
          <Stack align="center" gap="lg">
            <Title
              order={1}
              className="text-[#e4002b] text-4xl md:text-5xl font-extrabold tracking-wide mt-8 mb-4 font-sans"
            >
              CADET
            </Title>

            <Paper
              withBorder
              shadow="md"
              radius="md"
              p="xl"
              className="bg-transparent text-white w-full"
            >
              <Stack>
                <Text size="lg" fw={600}>
                  Your AI Partner for empowering capital project and operations
                  teams.
                </Text>

                <Divider />

                {showSessionExpired && (
                  <Box
                    className="p-2 bg-yellow-700/30 border border-yellow-600 text-yellow-300 text-sm rounded"
                    role="alert"
                    aria-live="polite"
                  >
                    🔒 Session expired. Please log in again.
                  </Box>
                )}

                {showLoggedOut && (
                  <Box
                    className="p-2 bg-green-800/30 border border-green-700 text-green-300 text-sm rounded"
                    role="alert"
                    aria-live="polite"
                  >
                    ✅ You have been logged out successfully.
                  </Box>
                )}

                <Group justify="center">
                  <Button
                    onClick={handleLogin}
                    fullWidth
                    size="md"
                    radius="md"
                    color="blue"
                    className="text-sm font-medium py-3"
                    aria-label="Sign in with Microsoft account"
                  >
                    Sign in with Microsoft
                  </Button>
                </Group>
              </Stack>
            </Paper>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
