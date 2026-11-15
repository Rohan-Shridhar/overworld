import { SectionHeading } from '@/components/common/section-heading';
import { Reveal } from '@/components/motion/reveal';

const FOUNDATION_CAPABILITIES = [
  {
    name: 'API routing and request validation',
    note: 'Express routers, controllers, services and middleware, with a Zod schema validating every request boundary.',
  },
  {
    name: 'MongoDB Atlas persistence',
    note: 'Mongoose models and a bounded connection lifecycle with retry, degraded startup and a clean disconnect.',
  },
  {
    name: 'Realtime channel',
    note: 'Socket.IO mounted at /socket.io and proxied by the Vite dev server, including the websocket upgrade.',
  },
  {
    name: 'Centralised error handling',
    note: 'One error envelope for every failure, plus a health check that reports API, database and realtime state.',
  },
  {
    name: 'Workspace scripts and tests',
    note: 'npm workspaces running dev, build, lint and test across the client and server packages.',
  },
] as const;

export function FoundationScope() {
  return (
    <>
      <SectionHeading
        id="foundation-heading"
        title="Foundation scope"
        meta={`${FOUNDATION_CAPABILITIES.length} implemented`}
      />

      <div className="border-t border-border">
        {FOUNDATION_CAPABILITIES.map((capability, index) => (
          <Reveal
            key={capability.name}
            index={index}
            className="grid gap-1 border-b border-border py-4 md:grid-cols-12 md:gap-6"
          >
            <h3 className="text-sm font-medium md:col-span-5">{capability.name}</h3>
            <p className="text-[13.5px] leading-6 text-muted-foreground md:col-span-7">
              {capability.note}
            </p>
          </Reveal>
        ))}
      </div>
    </>
  );
}
