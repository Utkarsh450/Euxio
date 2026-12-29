/** A headline for demos of backgrounds, so you can judge how words read on them. */
export function BackdropWords({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex size-full flex-col items-center justify-center p-6 text-center">
      <div className="relative isolate before:absolute before:-inset-x-14 before:-inset-y-8 before:-z-1 before:rounded-full before:bg-background/80 before:blur-2xl">
        <p className="text-3xl font-semibold tracking-[-0.035em] text-balance @2xl:text-6xl">
          {title}
        </p>
        <p className="mt-1 text-sm font-medium text-balance @2xl:mt-2 @2xl:text-lg">{text}</p>
      </div>
    </div>
  );
}
