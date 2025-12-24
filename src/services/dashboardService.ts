import { stats } from "../data/dashboard";
import axios from "../utils/axiosInstance";

function normalizeStats(stats: any) {
  if (!stats?.data) return stats;

  const d = stats.data;

  const safe = (val: number, decimal?: number) => {
    if (val === 0) return "-";
    return Number.isInteger(val) ? val.toString() : val.toFixed(decimal || 2);
  };

  const pluralize = (val: number, singular: string, plural?: string) =>
    val === 1 ? singular : plural || `${singular}s`;

  const formatDurationObj = (
    totalMinutes: number | null | undefined
  ): string => {
    if (
      totalMinutes == null ||
      isNaN(Number(totalMinutes)) ||
      totalMinutes === 0
    )
      return "-";

    const minutes = Math.max(0, Math.floor(Number(totalMinutes)));

    if (minutes < 60) {
      return `${minutes}m`;
    } else if (minutes < 1440) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
    } else {
      const days = Math.floor(minutes / 1440);
      const remainingHours = Math.floor((minutes % 1440) / 60);
      return remainingHours ? `${days}d ${remainingHours}h` : `${days}d`;
    }
  };

  const formatCompactNumber = (num?: number): string => {
    if (num == null || isNaN(num) || num == 0) return "-";
    if (num < 1000) return num.toString();
    if (num < 1_000_000)
      return `${(num / 1000).toFixed(num >= 10_000 ? 0 : 1)}k`;
    return `${(num / 1_000_000).toFixed(1)}M`;
  };

  return {
    ...stats,
    data: {
      ...d,
      avg_time_saved_minutes: formatDurationObj(d.avg_time_saved_minutes),
      query_counts: {
        user: formatCompactNumber(d.query_counts?.user),
        all_users: formatCompactNumber(d.query_counts?.all_users),
      },
      active_user_count: safe(d.active_user_count),
      avg_user_rating: {
        user: safe(d.avg_user_rating?.user, 1),
        all_users: safe(d.avg_user_rating?.all_users, 1),
      },
    },
  };
}

export async function fetchStats(payload?: stats): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.post(`/queries/time_saved`, payload);
    if (res.data?.status !== "success") {
      throw new Error(res.data?.message || "Stats fetch failed");
    }
    const normalized = normalizeStats(res.data);
    return normalized;
  } catch (error: any) {
    // console.log("deleteDocument error---", error);
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   error?.message ||
    //   "Delete failed due to server error.";
    // throw new Error(message);
    return { status: "failed", data: "" };
  }
}
