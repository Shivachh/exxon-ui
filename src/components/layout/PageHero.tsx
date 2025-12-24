import { Box, Text, Title, Flex } from "@mantine/core";
import { Link } from "react-router-dom";

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumb?: BreadcrumbItem[];
}

export default function PageHero({
  title,
  subtitle,
  breadcrumb,
}: PageHeroProps) {
  return (
    <Box
      style={{
        width: "100%",
        background: "linear-gradient(to right, #1e3a8a, #0e7490)",
        borderRadius: "0.75rem",
        padding: "1.5rem",
        marginBottom: "1.5rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <Box>
        {breadcrumb && breadcrumb.length > 0 && (
          <Flex align="center" gap={4} mb={8} wrap="wrap">
            {breadcrumb.map((item, index) => (
              <Flex key={index} align="center" gap={4}>
                {item.to ? (
                  <Text
                    component={Link}
                    to={item.to}
                    size="xs"
                    fw={500}
                    style={{
                      color: "rgba(255,255,255,0.8)",
                      textDecoration: "none",
                    }}
                  >
                    {item.label}
                  </Text>
                ) : (
                  <Text
                    size="xs"
                    fw={500}
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    {item.label}
                  </Text>
                )}
                {index < breadcrumb.length - 1 && (
                  <Text size="xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                    /
                  </Text>
                )}
              </Flex>
            ))}
          </Flex>
        )}

        <Title order={2} style={{ color: "white" }}>
          {title}
        </Title>

        {subtitle && (
          <Text
            size="sm"
            style={{ color: "rgba(255,255,255,0.8)", marginTop: 4 }}
          >
            {subtitle}
          </Text>
        )}
      </Box>
    </Box>
  );
}
