import { ArthanaLoadingContent } from "@/shared/components/ui";

interface QuizProfileLoadingViewProps {
  headline: string;
  subtitle: string;
}

export function QuizProfileLoadingView({ headline, subtitle }: QuizProfileLoadingViewProps) {
  return <ArthanaLoadingContent variant="embedded" headline={headline} message={subtitle} />;
}
