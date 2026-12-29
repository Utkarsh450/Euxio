import { InstallCommand } from './install-command.component';
import { installCommand } from './install.command';
import { installOptions, taskFor } from './install.options';

/** Every way to add one component to a project. */
export function ComponentInstall({
  slug,
  name,
  className = '',
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  return (
    <InstallCommand
      className={className}
      options={installOptions(installCommand(slug), taskFor(name))}
    />
  );
}
