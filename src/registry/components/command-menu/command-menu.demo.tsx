import {
  FilePlus2,
  Image,
  LayoutDashboard,
  MessageCircle,
  Moon,
  Rocket,
  Settings,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { CommandMenu } from './command-menu.component';
import { CommandDialog } from './command-menu.dialog';
import { commandMenuMeta } from './command-menu.meta';

const groups = [
  {
    label: 'Create',
    items: [
      {
        id: 'page',
        label: 'New page',
        icon: <FilePlus2 />,
        color: '#3b82f6',
        shortcut: ['⌘', 'N'],
      },
      { id: 'image', label: 'Generate an image', icon: <Image />, color: '#ec4899' },
      { id: 'invite', label: 'Invite a teammate', icon: <UserPlus />, color: '#8b5cf6' },
    ],
  },
  {
    label: 'Go to',
    items: [
      { id: 'home', label: 'Dashboard', icon: <LayoutDashboard />, color: '#f97316' },
      { id: 'chat', label: 'Messages', icon: <MessageCircle />, color: '#22c55e' },
      {
        id: 'settings',
        label: 'Settings',
        icon: <Settings />,
        color: '#64748b',
        shortcut: ['⌘', ','],
      },
    ],
  },
  {
    label: 'Actions',
    items: [
      { id: 'deploy', label: 'Deploy to production', icon: <Rocket />, color: '#ef4444' },
      { id: 'dark', label: 'Turn on dark mode', icon: <Moon />, color: '#6366f1' },
    ],
  },
];

export function CommandMenuDemo() {
  const [ran, setRan] = useState('');
  const [open, setOpen] = useState(false);
  return (
    <DemoStage
      name={commandMenuMeta.name}
      settings={
        <div className={setting.row}>
          As a dialog
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-9 cursor-pointer rounded-full bg-secondary px-4 font-medium text-secondary-foreground"
          >
            Open it
          </button>
        </div>
      }
    >
      <div className="flex h-full max-h-96 w-full max-w-lg flex-col">
        <CommandMenu groups={groups} onSelect={({ label }) => setRan(label)} className="min-h-0" />
        <output className="block h-8 shrink-0 pt-3 text-center text-sm text-muted-foreground">
          {ran && `Ran “${ran}”`}
        </output>
      </div>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        onSelect={({ label }) => {
          setRan(label);
          setOpen(false);
        }}
        className="max-h-[min(28rem,80dvh)]"
      />
    </DemoStage>
  );
}
