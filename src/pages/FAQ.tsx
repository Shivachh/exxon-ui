import React from "react";
import {
  Box,
  Stack,
  Text,
  Title,
  Accordion,
  Container,
  Anchor,
} from "@mantine/core";
import parse from "html-react-parser";

const FAQ = () => {
  const faqList = [
    {
      question: "Where can I learn more about AI at ExxonMobil?",
      answer: `
        <div className="space-y-2">
          <p className="text-sm text-[#99A1AF]">
            <span>Industry standards - For access to industry standards,</span>
            <a
              href="http://goto/IHS"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/IHS
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>GPs - For access to all Global Practices,</span>
            <a
              href="http://goto/Codebeamer"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/Codebeamer
            </a>
            or
            <a
              href="http://goto/PublishedGPs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/PublishedGPs
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>DPs - For access to all Design Practices,</span>
            <a
              href="http://goto/DesignPractices"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/DesignPractices
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>CEM/CEP - For guidance on cost engineering,</span>
            <a
              href="http://goto/Methods"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/Methods
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>PTGs - For guidance on polypropylene technology,</span>
            <a
              href="http://goto/PPTechMan"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/PPTechMan
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>JEP - For guidance on joint execution procedures,</span>
            <a
              href="http://goto/GPPP"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/GPPP
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>EMCAPS - For guidance on ExxonMobil Capital Project System,</span>
            <a
              href="http://goto/EMCAPS"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/EMCAPS
            </a>
          </p>
          <p className="text-sm text-[#99A1AF]">
            <span>Everything else - If you can't find the right answer/data source in CADET, try using </span>
            <a
              href="http://goto/Search"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500 underline"
            >
              goto/Search
            </a>
          </p>
        </div>`,
    },
    {
      question: "Does CADET have integrations to other systems?",
      answer: `<p className="text-sm text-[#99A1AF]">Currently there are no live integrations with other systems (eg. Codebeamer, SharePoint, EMCAPs, Global Projects Library, Aconex, etc). Data ingested into CADET is a snapshot which is periodically updated, but may not be the latest.</p>`,
    },
    {
      question: "Can I use CADET to perform engineering calculations?",
      answer: `<p className="text-sm text-[#99A1AF]">CADET is not intended to replace dedicated calculation tools or validated engineering methods. While it uses GPT-4o and may handle math well in some cases, all outputs should be verified before use. Think of CADET as an expert assistant for guidance and insights—not a substitute for rigorous calculations.</p>`,
    },
    {
      question: "Can I upload my own documents?",
      answer: `<p className="text-sm text-[#99A1AF]">No. At present time, data sources are controlled by admin permissions only, but we are evaluating adding this feature on our roadmap.</p>`,
    },
    {
      question: "Can CADET interpret figures or images?",
      answer: `<p className="text-sm text-[#99A1AF]">CADET can only extract text from images and figures to help retrieve relevant information, but it does not interpret or analyze the data within those visuals.<br/>For example, it cannot identify a specific point on a curve based on given X and Y coordinates. However, this functionality is planned for future development and is included in the application roadmap.</p>`,
    },
  ];
  return (
    <Box
      style={{
        flex: 1,
        // overflowY: "auto",
        // background: `
        //       linear-gradient(180deg, #0b1220 0%, #0b1220 40%, #0c1b2a 70%, #0a1925 100%),
        //       radial-gradient(900px at top center, rgba(30,60,90,0.25) 0%, rgba(11,18,32,0) 80%)
        //     `,
        // backgroundBlendMode: "overlay",
        // height: "100%",
        minHeight: 0,

        // paddingBottom: "4rem",
        background: "#0b1220",
      }}
      className="pt-2 pb-8 px-6 xl:px-10"
    >
      <div>
        <Stack mt="xl" gap="sm">
          <Title order={3} c="white">
            FAQ
          </Title>
          <Text size="sm" c="gray.3">
            Find answers to the frequently asked questions below.
          </Text>

          {/* <Box mt="md">
            <Text fw={700} size="sm" c="white" tt="uppercase" mb="xs">
              AI General
            </Text>
          </Box> */}

          <Accordion
            variant="separated"
            radius="md"
            styles={{
              control: { color: "white" },
              item: { backgroundColor: "rgba(16,32,48,0.4)" },
            }}
          >
            {faqList.length > 0 &&
              faqList.map((faq, index) => (
                <Accordion.Item key={index} value={(index + 1).toString()}>
                  <Accordion.Control>{faq.question}</Accordion.Control>
                  <Accordion.Panel>{parse(faq.answer)}</Accordion.Panel>
                </Accordion.Item>
              ))}
          </Accordion>
        </Stack>
        <Stack mt="xl" gap="sm">
          <Title order={3} c="white">
            Contacts
          </Title>
          <Text size="sm" c="gray.3">
            If you want to use new data sources or add new capabilities to this
            application, reach out to{" "}
            <Anchor
              href="https://mysite.na.xom.com/Person.aspx?accountname=i:0%23.w%7cna%5ctwmckee&Source=https:%2f%2fishareteam5.na.xom.com%2fsites%2fCmpEnblCOE%2fAIRiskandCompliance%2f_layouts%2fuserdisp.aspx?Force%3D1%26ID%3D2122%26Source%3Dhttps%253A%252F%252Fishareteam5%252Ena%252Exom%252Ecom%252Fsites%252FCmpEnblCOE%252FAIRiskandCompliance%252FLists%252FNew%252520Registration%252520and%252520Assessment%252FAllItems%252Easpx%26AjaxDelta%3D1%26isStartPlt1%3D1746109394365&Title=Responsible%20AI"
              target="_blank"
              rel="noopener noreferrer"
              c="cyan"
              underline="always"
            >
              McKee, Wes
            </Anchor>{" "}
            the business custodian for the application.
          </Text>
        </Stack>
      </div>
    </Box>
  );
};

export default FAQ;
