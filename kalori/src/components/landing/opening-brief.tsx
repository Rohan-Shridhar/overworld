import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_VERSION } from '@/config/app.config';

const SCOPE_FACTS = [
  { label: 'release', value: 'foundation', tone: 'default' },
  { label: 'engine', value: 'not implemented', tone: 'muted' },
  { label: 'build', value: `v${APP_VERSION}`, tone: 'default' },
] as const;

/**
 * Deliberately unequal opening: the name holds a narrow column, the purpose and
 * the release boundary sit beside it. No eyebrow, no centred hero.
 */
export function OpeningBrief() {
  return (
    <div className="grid gap-8 pb-4 pt-10 lg:grid-cols-12 lg:gap-8 lg:pt-16">
      <div className="lg:col-span-4">
        <h1 className="text-[34px] font-semibold leading-[1.04] tracking-[-0.03em] md:text-[46px]">
          Geopolitical{' '}
          <br />
          Sandbox
        </h1>

        <dl className="mt-6 max-w-[260px] border-t border-border pt-3 font-mono text-[11px] leading-6">
          {SCOPE_FACTS.map((fact) => (
            <div key={fact.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className={fact.tone === 'muted' ? 'text-state-degraded' : 'text-foreground'}>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="lg:col-span-7 lg:col-start-6">
        <p className="max-w-[62ch] text-[15px] leading-7 text-muted-foreground">
          A platform for modelling statecraft decisions: policy levers in, consequences out, against
          a persistent world state.
        </p>
        <p className="mt-4 max-w-[62ch] text-[15px] leading-7 text-muted-foreground">
          This release establishes the platform underneath that: an HTTP API, MongoDB Atlas
          persistence and a realtime channel, with tests, linting and workspace scripts wired
          together.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/world">Open the world map</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="#architecture">Inspect system state</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
