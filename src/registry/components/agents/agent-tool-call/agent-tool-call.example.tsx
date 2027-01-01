import { AgentToolCall } from '.';

export function Example() {
  return <AgentToolCall name="search_web" status="done" input={{ query: 'a' }} output="b" />;
}
