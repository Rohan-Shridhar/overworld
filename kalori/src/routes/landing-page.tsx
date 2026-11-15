import { ArchitectureSheet } from '@/components/landing/architecture-sheet';
import { FoundationScope } from '@/components/landing/foundation-scope';
import { OpeningBrief } from '@/components/landing/opening-brief';
import { RunLocally } from '@/components/landing/run-locally';
import { TechnologyStack } from '@/components/landing/technology-stack';
import { PageShell, Section } from '@/components/layout/page-shell';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';

export function LandingPage() {
  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:ring-3 focus:ring-ring/50"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <PageShell>
          <OpeningBrief />
        </PageShell>

        <Section id="architecture" labelledBy="architecture-heading">
          <ArchitectureSheet />
        </Section>

        <Section id="foundation" labelledBy="foundation-heading">
          <FoundationScope />
        </Section>

        <Section id="technology" labelledBy="technology-heading">
          <TechnologyStack />
        </Section>

        <Section id="run-locally" labelledBy="run-locally-heading">
          <RunLocally />
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
