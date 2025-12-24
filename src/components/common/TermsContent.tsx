import { Stack, Text } from "@mantine/core";

export default function TermsContent() {
  return (
    <Stack gap="md">
      <Text>
        Welcome to CADET which is an application powered by Azure OpenAI. By
        continuing, you acknowledge and agree to the following terms:
      </Text>

      <Text fw={500}>Use of Generative AI</Text>
      <Text>
        This application utilizes large language models to generate text-based
        outputs. These outputs are based on patterns in data and may not always
        be accurate, complete, or appropriate. You are responsible for
        evaluating and verifying all AI-generated content before use.
      </Text>

      <Text fw={500}>Responsible AI Use</Text>
      <Text>
        You agree to use this application ethically and responsibly. Do not use
        it to generate or disseminate harmful, misleading, or inappropriate
        content. All usage must comply with applicable laws, regulations, and
        organizational policies.
      </Text>

      <Text fw={500}>Data Source Disclaimer</Text>
      <Text>
        The data sources used in this application are not integrated with
        official systems of record and may not reflect the most current or
        authoritative information. Outputs should not be considered definitive
        or relied upon for critical decisions without independent verification.
      </Text>

      <Text fw={500}>No Guarantees or Liability</Text>
      <Text>
        The application is provided “as is” without warranties of any kind. We
        do not guarantee the accuracy, reliability, or suitability of generated
        content. We are not liable for any consequences arising from its use.
      </Text>

      <Text fw={500}>Further Reading</Text>
      <Text>
        To learn more about responsible AI practices for this application,
        please visit: Responsible AI for Azure OpenAI.
      </Text>
    </Stack>
  );
}
