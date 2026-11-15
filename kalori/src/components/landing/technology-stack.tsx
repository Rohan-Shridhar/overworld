import { SectionHeading } from '@/components/common/section-heading';
import { Reveal } from '@/components/motion/reveal';

const STACK_GROUPS = [
  {
    label: 'client',
    tools: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'React Router',
      'Zustand',
      'TanStack Query',
      'Lucide React',
      'MapLibre GL JS',
    ],
  },
  {
    label: 'server',
    tools: [
      'Node.js',
      'Express.js',
      'TypeScript',
      'MongoDB Atlas',
      'Mongoose',
      'Socket.IO',
      'Zod',
    ],
  },
  {
    label: 'testing',
    tools: ['Vitest', 'Supertest', 'React Testing Library'],
  },
  {
    label: 'workspace',
    tools: ['npm workspaces', 'ESLint', 'Prettier'],
  },
] as const;

export function TechnologyStack() {
  return (
    <>
      <SectionHeading id="technology-heading" title="Technology stack" />

      <dl className="border-t border-border">
        {STACK_GROUPS.map((group, index) => (
          <Reveal
            key={group.label}
            index={index}
            className="grid gap-1 border-b border-border py-3.5 md:grid-cols-[160px_minmax(0,1fr)] md:gap-6"
          >
            <dt className="font-mono text-[11px] leading-6 text-muted-foreground">{group.label}</dt>
            <dd className="text-sm leading-6 text-foreground">{group.tools.join(', ')}</dd>
          </Reveal>
        ))}
      </dl>
    </>
  );
}
