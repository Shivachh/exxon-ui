import {
  Box,
  Title,
  Text,
  Tabs,
  SimpleGrid,
  Loader,
  Group,
  Paper,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { Clock, MessageCircle, Star, Users } from "lucide-react";
import { useMemo } from "react";
import FeaturesSection from "./FeaturesSection";

export interface Filters {
  startDate: string | null;
  endDate: string | null;
}

interface EfficiencySectionProps {
  stats: {
    status: "" | "fetching" | "fetched" | "failed";
    data: Record<string, any>;
  };
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  activeTab: "user" | "all_users";
  setActiveTab: React.Dispatch<React.SetStateAction<"user" | "all_users">>;
  today: Date;
  isMobile: boolean;
}

export default function EfficiencySection({
  stats,
  filters,
  setFilters,
  activeTab,
  setActiveTab,
  today,
  isMobile,
}: EfficiencySectionProps) {
  const toDate = (val: string | null): Date | null => {
    if (!val) return null;
    const parsed = new Date(val);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  // const dateRangeDisplay = useMemo(() => {
  //   if (filters.startDate && filters.endDate) {
  //     return `${filters.startDate.toISOString().split("T")[0]} → ${
  //       filters.endDate.toISOString().split("T")[0]
  //     }`;
  //   }
  //   return "Select date range";
  // }, [filters]);

  return (
    <Box
      style={{
        width: "100%",
        backgroundColor: "#0b1220",
        color: "white",
        textAlign: "center",
        padding: isMobile ? "2rem 1rem 3.5rem" : "2.5rem 3rem 2rem",
      }}
    >
      <Title
        order={3}
        style={{
          fontSize: isMobile ? "1.3rem" : "1.5rem",
          fontWeight: 600,
          marginBottom: "0.3rem",
        }}
      >
        Efficiency That Makes a Difference
      </Title>

      <Text
        style={{
          color: "#A0A0A0",
          fontSize: isMobile ? "0.9rem" : "1rem",
          marginBottom: isMobile ? "1.2rem" : "1.4rem",
        }}
      >
        Streamline your workflow and save time
        <br />
        with instant answers to your engineering questions.
      </Text>
      <Paper
        shadow="md"
        radius="xl"
        p={isMobile ? "md" : "lg"}
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow:
            "0 0 20px rgba(41,200,255,0.08), inset 0 0 12px rgba(255,255,255,0.02)",
          maxWidth: isMobile ? "92%" : "720px",
          margin: "0 auto 2.5rem",
          backdropFilter: "blur(8px)",
        }}
      >
        <Group justify="center" mb="1.2rem" gap="md" wrap="wrap">
          {/* <DatePickerInput
            label="Start Date"
            placeholder="Select"
            value={filters.startDate?.toISOString().split("T")[0] ?? null}
            onChange={(val) =>
              setFilters((prev) => {
                const start = toDate(val);
                return {
                  ...prev,
                  startDate: start,
                  endDate:
                    prev.endDate && start && prev.endDate < start
                      ? null
                      : prev.endDate,
                };
              })
            }
            clearable
            styles={{
              input: {
                minWidth: "180px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#0E1116",
                color: "white",
                border: "1px solid rgba(255,255,255,0.12)",
                textAlign: "center",
                fontSize: "0.9rem",
                transition: "border 0.2s ease",
              },
              label: { color: "#AAB7C5", fontSize: "0.75rem", marginBottom: 3 },
            }}
          /> */}

          {/* <DatePickerInput
            label="End Date"
            placeholder="Select"
            value={filters.endDate?.toISOString().split("T")[0] ?? null}
            onChange={(val) =>
              setFilters((prev) => ({
                ...prev,
                endDate: toDate(val),
              }))
            }
            clearable
            styles={{
              input: {
                minWidth: "180px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#0E1116",
                color: "white",
                border: "1px solid rgba(255,255,255,0.12)",
                textAlign: "center",
                fontSize: "0.9rem",
              },
              label: { color: "#AAB7C5", fontSize: "0.75rem", marginBottom: 3 },
            }}
          /> */}

          <DatePickerInput
            label="Start date"
            placeholder="Start date"
            value={filters.startDate ? new Date(filters.startDate) : null}
            maxDate={
              filters.endDate
                ? new Date(
                    new Date(filters.endDate).setDate(
                      new Date(filters.endDate).getDate() - 1
                    )
                  )
                : today
            }
            onChange={(val) =>
              setFilters((prev) => ({
                startDate: val,
                endDate:
                  prev.endDate && val && prev.endDate < val
                    ? null
                    : prev.endDate,
              }))
            }
            // styles={{
            //   input: { backgroundColor: "#111317", color: "white" },
            // }}
            styles={{
              input: {
                minWidth: "180px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#0E1116",
                color: "white",
                border: "1px solid rgba(255,255,255,0.12)",
                textAlign: "center",
                fontSize: "0.9rem",
                transition: "border 0.2s ease",
              },
              label: { color: "#AAB7C5", fontSize: "0.75rem", marginBottom: 3 },
            }}
          />
          <DatePickerInput
            label="End date"
            placeholder="End date"
            value={filters.endDate ? new Date(filters.endDate) : null}
            minDate={
              filters.startDate
                ? new Date(
                    new Date(filters.startDate).setDate(
                      new Date(filters.startDate).getDate() + 1
                    )
                  )
                : undefined
            }
            maxDate={today}
            onChange={(val) =>
              setFilters((prev) => ({ ...prev, endDate: val }))
            }
            // styles={{
            //   input: { backgroundColor: "#111317", color: "white" },
            // }}
            styles={{
              input: {
                minWidth: "180px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#0E1116",
                color: "white",
                border: "1px solid rgba(255,255,255,0.12)",
                textAlign: "center",
                fontSize: "0.9rem",
              },
              label: { color: "#AAB7C5", fontSize: "0.75rem", marginBottom: 3 },
            }}
          />
        </Group>
        <Tabs
          value={activeTab}
          onChange={() =>
            setActiveTab((prev) => (prev === "user" ? "all_users" : "user"))
          }
          variant="pills"
          styles={{
            list: {
              justifyContent: "center",
              gap: "0.6rem",
              marginBottom: 0,
            },
            // tab: {
            //   background: "rgba(255,255,255,0.06)",
            //   borderRadius: "9999px",
            //   padding: "0.4rem 1.2rem",
            //   fontSize: "0.9rem",
            //   color: "#C0C9D2",
            //   transition: "all 0.25s ease",
            //   "&:hover": {
            //     border: "1px solid rgba(122,239,255,0.4)",
            //     color: "white",
            //   },
            //   "&[dataActive]": {
            //     background:
            //       "linear-gradient(90deg, #29C8FF 0%, #7AEFFF 70%, #FFFFFF 100%)",
            //     color: "#000",
            //     fontWeight: 600,
            //     boxShadow: "0 0 6px rgba(41,200,255,0.5)",
            //   },
            // },
            tab: {
              borderRadius: "9999px",
            },
          }}
        >
          <Tabs.List>
            <Tabs.Tab value="user">You</Tabs.Tab>
            <Tabs.Tab value="all_users">All Users</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </Paper>

      {/* ---------- Metrics Section ---------- */}
      {stats.status === "fetching" && (
        <Box mt="lg" style={{ display: "flex", justifyContent: "center" }}>
          <Loader color="blue" size={40} />
        </Box>
      )}

      {stats.status === "fetched" && (
        <>
          <SimpleGrid
            cols={isMobile ? 1 : 3}
            spacing={isMobile ? "md" : "sm"}
            mt={isMobile ? "0.4rem" : "0.3rem"}
            mb={isMobile ? "0.6rem" : "0.4rem"}
            style={{
              maxWidth: "820px",
              margin: "0 auto",
              alignItems: "center",
              transform: !isMobile ? "scale(0.95)" : "none",
            }}
          >
            {activeTab === "user" ? (
              <Metric
                icon={"/assets/home/time_saved_icon.svg"}
                number={stats.data.avg_time_saved_minutes ?? "-"}
                label="Total Minutes Saved"
              />
            ) : activeTab === "all_users" ? (
              <Metric
                icon={<Users size={20} color="#FFFFFF" />}
                number={stats.data.active_user_count ?? "-"}
                label="Active Users"
              />
            ) : (
              <></>
            )}

            <Metric
              icon={<Star size={20} color="#FFFFFF" />}
              number={stats.data.avg_user_rating?.[activeTab] ?? 5}
              label="User Satisfaction"
            />
            <Metric
              icon={<MessageCircle size={20} color="#FFFFFF" />}
              number={stats.data.query_counts?.[activeTab] ?? 10}
              label="Queries Answered"
            />
          </SimpleGrid>

          {/* <Box
            mt={isMobile ? "1rem" : "1.1rem"}
            mb={isMobile ? "1rem" : "1.2rem"}
            style={{
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)",
            }}
          />

          <FeaturesSection isMobile={isMobile} /> */}
        </>
      )}
    </Box>
  );
}

/* ---------- Metric Item ---------- */
function Metric({
  icon,
  number,
  label,
}: {
  icon: React.ReactNode | string;
  number: string | number;
  label: string;
}) {
  return (
    <Box style={{ transform: "translateY(-6px)" }}>
      <Title
        order={2}
        style={{
          fontSize: "1.65rem",
          fontWeight: 700,
          lineHeight: 1.1,
          background:
            "linear-gradient(90deg, #29C8FF 0%, #7AEFFF 60%, #FFFFFF 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 2,
        }}
      >
        {number}
      </Title>

      <Box
        style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}
      >
        {typeof icon === "string" ? (
          <img
            src="/assets/home/time_saved_icon.svg"
            alt="Time saved icon"
            width="25"
            height="25"
            loading="lazy"
            // className="text-white"
          />
        ) : (
          icon
        )}
      </Box>

      <Text
        style={{
          color: "#AAB7C5",
          fontSize: "0.85rem",
          marginTop: 0,
        }}
      >
        {label}
      </Text>
    </Box>
  );
}
