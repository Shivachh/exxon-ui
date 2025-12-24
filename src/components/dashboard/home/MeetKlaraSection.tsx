import { Box, Title, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

export default function MeetKlaraSection() {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isBigScreen = useMediaQuery("(min-width: 1600px)");

  return (
    <Box
      style={{
        position: "relative",
        height: "300px",
        width: "100%",
        backgroundImage: "url('/assets/home/meet-klara.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: "white",
        overflow: "hidden",
        minHeight: isMobile ? "30vh" : isBigScreen ? "30vh" : "40vh",
        display: "flex",
        alignItems: "center",
      }}
      className="mt-8"
    >
      <Box
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.10) 45%, rgba(0,0,0,0) 100%)",
          zIndex: 1,
        }}
      />
      <Box
        style={{
          position: "absolute",
          top: "50%",
          transform: "translateY(-50%) translateX(50%)",
          left: isMobile ? "2rem" : "6rem",
          zIndex: 2,
          maxWidth: isMobile ? "90%" : "540px",
        }}
      >
        <Title
          order={2}
          style={{
            // fontSize: isMobile ? "1.5rem" : "56px",
            fontWeight: 700,
            lineHeight: 1.3,
            marginBottom: "0.5rem",
            color: "white",
          }}
          className="text-[1.5rem] md:text-[40px] xl:text-[56px]"
        >
          Meet CADET
        </Title>

        <Text
          style={{
            // fontSize: isMobile ? "0.9rem" : "36px",
            lineHeight: 1.5,
            color: "#E0E7EF",
          }}
          className="text-[0.9rem] md:text-[20px] xl:text-[36px]"
        >
          Data drive insights from your design and cost
          <br />
          AI expert!
        </Text>
      </Box>
    </Box>
  );
}
