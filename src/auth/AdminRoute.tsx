import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useEffect, useState } from "react";
import { getUserDetails } from "../services/userService";
import { User } from "../data/user";
import { Center, Loader } from "@mantine/core";

interface AdminRouteProps {
  children: JSX.Element;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const [userData, setUserdata] = useState<{
    status: "loading" | "loaded";
    data: User | null;
  }>({
    status: "loading",
    data: null,
  });

  useEffect(() => {
    const getUserData = async () => {
      const res = await getUserDetails();

      if (res.status !== "success") {
        setUserdata({
          status: "loaded",
          data: null,
        });
        return;
      }
      setUserdata({
        status: "loaded",
        data: res.data,
      });
      return;
    };
    getUserData();
  }, []);

  if (userData.status === "loading") {
    return (
      <Center h="100vh">
        <Loader color="blue" size="md" />
      </Center>
    );
  }

  // if (!userData.data) {
  //   return <Navigate to="/login" replace />;
  // }

  if (userData.data?.role !== "admin") {
    return <Navigate to="/dashboard/admin/view" replace />;
  }

  return children;
};

export default AdminRoute;
