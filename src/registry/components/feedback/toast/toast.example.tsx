import { ToastStack, useToasts } from '.';

export function Example() {
  const { toasts, dismiss } = useToasts([
    { id: 'saved', tone: 'success', title: 'Saved', duration: Infinity },
  ]);
  return <ToastStack toasts={toasts} onDismiss={dismiss} />;
}
