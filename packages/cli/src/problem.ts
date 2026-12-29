/** Something people can solve themselves. It is shown without a stack trace. */
export class Problem extends Error {
  readonly hint: string;

  constructor(message: string, hint: string) {
    super(message);
    this.name = 'Problem';
    this.hint = hint;
  }
}
