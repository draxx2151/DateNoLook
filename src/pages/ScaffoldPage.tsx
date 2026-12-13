import { ArrowLeft, Sparkles } from "lucide-react";
import { campusConfig } from "../config/campus";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";

interface ScaffoldPageProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function ScaffoldPage({ eyebrow, title, description }: ScaffoldPageProps) {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Card className="p-8 sm:p-12 text-center space-y-6">
            <div className="flex justify-center">
              <Badge tone="lavender">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {eyebrow} · {campusConfig.shortName}
                </span>
              </Badge>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-ink-900">
              {title}
            </h1>

            <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-ink-500">
              {description}
            </p>

            <div className="pt-2 flex justify-center">
              <Button to="/" variant="secondary" size="md">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Landing Page</span>
              </Button>
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}
