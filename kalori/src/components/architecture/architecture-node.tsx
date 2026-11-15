import { Fragment, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { cn } from '@/lib/utils';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface NodeFact {
  label: string;
  value: string;
}

interface ArchitectureNodeProps {
  kind: string;
  icon: IconComponent;
  title: string;
  detail?: string;
  facts?: NodeFact[];
  status?: ReactNode;
  className?: string;
}

/**
 * One service in the architecture sheet. The kind label, title, facts and state
 * all come from the running system — nothing here is sample data.
 */
export function ArchitectureNode({
  kind,
  icon: Icon,
  title,
  detail,
  facts,
  status,
  className,
}: ArchitectureNodeProps) {
  return (
    <div
      role="group"
      aria-label={`${kind}: ${title}`}
      className={cn(
        'flex flex-col rounded-md border border-border bg-card px-3.5 py-3',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] leading-none text-muted-foreground">
          <Icon className="size-3" aria-hidden="true" />
          {kind}
        </span>
        {status}
      </div>

      <p className="mt-2 text-[13px] font-medium leading-5">{title}</p>

      {detail ? (
        <p className="mt-0.5 font-mono text-[11px] leading-4 text-muted-foreground">{detail}</p>
      ) : null}

      {facts && facts.length > 0 ? (
        <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 border-t border-hairline pt-2 font-mono text-[10.5px] leading-4">
          {facts.map((fact) => (
            <Fragment key={fact.label}>
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="truncate text-right text-foreground/75" title={fact.value}>
                {fact.value}
              </dd>
            </Fragment>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
