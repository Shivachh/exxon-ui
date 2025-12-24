import { Box, Text, Button, Loader } from "@mantine/core";
import { IconMessageCircle } from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";

interface HeroSectionProps {
  onStartChat: () => void;
  loading: boolean;
}

export default function HeroSection({
  onStartChat,
  loading,
}: HeroSectionProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");

  return (
    <Box
      style={{
        width: "100%",
        height: "500px",
        position: "relative",
        // background: "linear-gradient(90deg, #071A2E 0%, #0B223E 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingLeft: isMobile ? "2rem" : "2rem",
        paddingTop: isMobile ? "2rem" : "2rem",
        paddingBottom: isMobile ? "3rem" : "4rem",

        color: "white",
        overflow: "hidden",
      }}
      // className="bg-[url('/assets/home/hero-image-video.gif')] bg-cover bg-center bg-no-repeatttt"
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src="/assets/home/hero-image-video.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-black/20 z-0" />
      <Box
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: isMobile ? "92%" : "",
        }}
      >
        <div
          style={{
            // fontSize: isMobile ? "1.6rem" : "64px",
            fontWeight: 700,
            lineHeight: 1.2,
            marginBottom: "0.6rem",
            // background: "linear-gradient(90deg, #ACD9D6 0%, #FFFFFF 100%)",
            // WebkitBackgroundClip: "text",
            // WebkitTextFillColor: "transparent",
            // backgroundClip: "text",
            // color: "transparent",
          }}
          className="text-[1.6rem] md:text-[50px] xl:text-[64px] bg-gradient-to-r from-[#ACD9D6] to-white bg-clip-text text-transparent"
        >
          Cost And Design Engineer in Training
          <br />
          (CADET)
        </div>

        <Text
          style={{
            color: "#AAB7C5",
            // fontSize: isMobile ? "0.85rem" : "32px",
            lineHeight: 1.4,
            marginBottom: "1.2rem",
          }}
          className="text-[0.85rem] md:text-[20px] xl:text-[32px]"
        >
          CADET puts engineering knowledge at your fingertips - powered by
          EMAssist
        </Text>

        <Button
          onClick={onStartChat}
          radius="xl"
          // styles={{
          //   root: {
          //     background: "linear-gradient(90deg, #1FC4FF 0%, #7AE9FF 100%)",
          //     color: "white",
          //     fontWeight: 600,
          //     fontSize: isMobile ? "0.85rem" : "1rem",
          //     paddingInline: "1.6rem",
          //     paddingBlock: "0.55rem",
          //     borderRadius: "9999px",
          //     border: "none",
          //     transition: "transform 0.2s ease, box-shadow 0.2s ease",
          //     "&:hover": {
          //       transform: "translateY(-2px)",
          //       boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
          //     },
          //   },
          // }}
          className="bg-blue-500 disabled:text-white disabled:opacity-70"
          disabled={loading}
        >
          Chat with CADET
          {loading && <Loader color="white" size={16} className="ml-2" />}
        </Button>
      </Box>
    </Box>
  );
}
