import axios from "../utils/axiosInstance";

export async function getUserDetails(): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.get(`/users/get_user`);
    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   "Failed to generate bulk SAS url.";
    // throw new Error(message);
    return { status: "failed", data: "" };
  }
}
