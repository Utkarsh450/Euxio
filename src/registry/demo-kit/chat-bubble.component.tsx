/** What a person asked for, so it is clear why the agent does what it does. */
export function ChatBubble({ children }: { children: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-foreground/6 px-3.5 py-2 text-[0.8125rem] leading-5 text-pretty">
      {children}
    </p>
  );
}
