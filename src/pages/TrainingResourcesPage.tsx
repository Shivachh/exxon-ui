import {
  Anchor,
  Badge,
  Box,
  Card,
  Container,
  Divider,
  Grid,
  Group,
  Image,
  rem,
  Stack,
  Text,
  Title,
  Accordion,
} from "@mantine/core";
import { useNavigate } from "react-router-dom";

type CardItem = {
  title: string;
  subtitle?: string;
  img: string;
  to?: string;
};

// const hero = {
//   img: "/assets/home/ilt-card.jpeg",
//   title: "Training & Resources",
//   lead: "Need a standard? Get guidance in seconds.",
//   ctaLabel: "Watch Video",
//   ctaHref: "#",
// };

const learningCards: CardItem[] = [
  {
    title: "Intro to CADET",
    subtitle: "Explore tool features and how to navigate CADET",
    img: "/assets/home/intro-to-klara.jpg",
  },
  {
    title: "CADET vs Other AI tools",
    subtitle: "Discover how CADET is stacked up against other AI solutions",
    img: "/assets/home/klara-vs-other-tools-card.jpg",
  },
  {
    title: "CADET Prompting 101",
    subtitle: "Learn to prompt like a pro - context in, quality out",
    img: "/assets/home/klara-prompting-101-card.jpg",
  },
  {
    title: "Fundamentals of AI",
    subtitle:
      "Familiarize yourself with the basic principles of artificial intelligence",
    img: "/assets/home/fundamentals-of-ai-card.jpg",
  },
];

const aiLinks = [
  { label: "Enterprise AI", href: "#" },
  { label: "Navigation link 2", href: "#" },
  { label: "Navigation link 3", href: "#" },
];

const footerNav = [
  "Navigation link 1",
  "Navigation link 2",
  "Navigation link 3",
];

export default function TrainingResourcesPage() {
  const navigate = useNavigate();

  const open = (to?: string) => {
    if (!to) return;
    if (to.startsWith("http")) {
      window.open(to, "_blank", "noopener,noreferrer");
    } else if (to === "#") return;
    else navigate(to);
  };

  return (
    <Box
      style={{
        flex: 1,
        // overflowY: "auto",
        // background: `
        //   linear-gradient(180deg, #0b1220 0%, #0b1220 40%, #0c1b2a 70%, #0a1925 100%),
        //   radial-gradient(900px at top center, rgba(30,60,90,0.25) 0%, rgba(11,18,32,0) 80%)
        // `,
        // backgroundBlendMode: "overlay",
        // height: "100%",
        // minHeight: 0,

        // paddingBottom: "4rem",
      }}
      className="py-6 px-6 xl:px-10 bg-black/50"
    >
      <div className="space-y-4 p-0">
        <Title className="text-[40px] font-medium bg-gradient-to-r from-[#ACD9D6] to-white bg-clip-text text-transparent">
          Training & Resources
        </Title>

        <Grid gutter="xl" align="start" mb="xl">
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Image
              src={"/assets/home/ilt-card.jpg"}
              alt="Instructor-led training"
              radius="md"
              fit="cover"
            />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 7 }}>
            <Stack gap="sm">
              <Text className="text-[18px] text-[#ffffff]">
                Need a standard? Get guidance in seconds.
                <br />
                From Design Practices to Cost Engineering Manuals, AI helps you
                find what matters—faster, with less digging.
              </Text>
              <Text
                fw={700}
                size="sm"
                c="blue.4"
                onClick={() => open("#")}
                className="text-[#2DC5FE] cursor-pointer"
              >
                Learn More
              </Text>
            </Stack>
          </Grid.Col>
        </Grid>

        <Grid gutter="lg">
          {learningCards.map((c) => (
            <Grid.Col key={c.title} span={{ base: 12, sm: 6, md: 3 }}>
              <Card
                radius="lg"
                withBorder
                className="training-card"
                style={{
                  cursor: "pointer",
                  backgroundColor: "rgba(13, 32, 48, 0.55)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 150ms ease",
                }}
                onClick={() => open(c.to)}
              >
                <Card.Section>
                  <Image src={c.img} alt={c.title} h={140} fit="cover" />
                </Card.Section>
                <Stack gap={4} p="sm" style={{ flexGrow: 1 }}>
                  <Text fw={600} c="white">
                    {c.title}
                  </Text>
                  {c.subtitle && (
                    <Text size="sm" c="gray.3">
                      {c.subtitle}
                    </Text>
                  )}
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </div>
    </Box>
  );
}
