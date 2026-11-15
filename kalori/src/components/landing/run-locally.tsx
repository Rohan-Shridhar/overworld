import type { ReactNode } from 'react';
import { CommandBlock } from '@/components/common/command-block';
import { SectionHeading } from '@/components/common/section-heading';
import { Reveal } from '@/components/motion/reveal';
import { SERVER_PORT } from '@/config/dev-server.config';

interface SetupStep {
  title: string;
  body: ReactNode;
}

const SETUP_STEPS: SetupStep[] = [
  {
    title: 'Install dependencies',
    body: <CommandBlock id="install" command="npm install" className="mt-2.5" />,
  },
  {
    title: 'Create the local configuration file',
    body: (
      <p className="mt-2 text-[13.5px] leading-6 text-muted-foreground">
        Copy <code className="font-mono text-[12px] text-foreground">server/.env.example</code> to{' '}
        <code className="font-mono text-[12px] text-foreground">server/.env</code>. The file is
        git-ignored and holds one variable.
      </p>
    ),
  },
  {
    title: 'Set MONGODB_URI to your Atlas cluster',
    body: (
      <div className="mt-2 rounded-md border border-hairline bg-sheet px-3 py-2.5">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 font-mono text-[11px] leading-5">
          <dt className="text-muted-foreground">variable</dt>
          <dd className="text-foreground">MONGODB_URI</dd>
          <dt className="text-muted-foreground">file</dt>
          <dd className="text-foreground">server/.env</dd>
          <dt className="text-muted-foreground">requires</dt>
          <dd className="text-foreground">Atlas database user and network access</dd>
        </dl>
      </div>
    ),
  },
  {
    title: 'Start the API and the client together',
    body: (
      <>
        <CommandBlock id="dev" command="npm run dev" className="mt-2.5" />
        <p className="mt-2 font-mono text-[11px] leading-5 text-muted-foreground">
          api localhost:{SERVER_PORT} — client localhost:5173 (Vite)
        </p>
      </>
    ),
  },
];

const VERIFY_COMMANDS = [
  { id: 'lint', command: 'npm run lint' },
  { id: 'test', command: 'npm run test' },
  { id: 'build', command: 'npm run build' },
];

const LOCAL_CONFIG = [
  { label: 'api', value: `localhost:${SERVER_PORT}` },
  { id: 'proxy', label: 'vite proxy', value: '/api, /socket.io' },
  { label: 'secrets', value: 'server/.env' },
  { label: 'env var', value: 'MONGODB_URI' },
];

export function RunLocally() {
  return (
    <>
      <SectionHeading id="run-locally-heading" title="Run locally" meta="Node.js 20.19 or newer" />

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <ol className="list-none space-y-6 p-0 lg:col-span-7">
          {SETUP_STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal index={index}>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-sm font-medium">{step.title}</h3>
                </div>
                {step.body}
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="space-y-8 lg:col-span-4 lg:col-start-9">
          <div>
            <h3 className="text-sm font-medium">Verify the repository</h3>
            <div className="mt-2.5 space-y-2">
              {VERIFY_COMMANDS.map((item) => (
                <CommandBlock key={item.id} id={item.id} command={item.command} />
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium">Local configuration</h3>
            <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-t border-border pt-2.5 font-mono text-[11px] leading-5">
              {LOCAL_CONFIG.map((item) => (
                <div key={item.label} className="col-span-2 grid grid-cols-subgrid">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="text-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
