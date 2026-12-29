export class TaskCancelledError extends Error {
  constructor() {
    super("task cancelled");
  }
}

export interface Task<T> {
  output: Promise<T>;
  cancel: () => void;
}

export type DispatchFn<U> = (index: number, data: U) => void;

interface TaskDetails<T, U> {
  pwr: PromiseWithResolvers<T>;
  data: U;
}

export class Queue<T, U> {
  private tasks: Map<number, TaskDetails<T, U>> = new Map();
  private running = false;

  constructor(
    private dispatch: DispatchFn<U>,
    private sorted: boolean = false,
  ) {}

  private dispatchNext() {
    if (this.running) return;

    let index;
    if (this.sorted) {
      index = this.tasks.keys().reduce((minIndex, index) => Math.min(index, minIndex), Infinity);
    } else {
      index = this.tasks.keys().next().value;
    }
    if (index == undefined) return;

    const details = this.tasks.get(index);
    if (details == undefined) return;

    this.running = true;
    this.dispatch(index, details.data);
  }

  private cancel(index: number) {
    const details = this.tasks.get(index);
    if (details == undefined) return;

    this.tasks.delete(index);

    details.pwr.reject(new TaskCancelledError());
  }

  put(index: number, data: U): Task<T> {
    const pwr = Promise.withResolvers<T>();
    this.tasks.set(index, { pwr, data });

    const task = { output: pwr.promise, cancel: () => this.cancel(index) };
    this.dispatchNext();

    return task;
  }

  resolve(index: number, output: T) {
    const details = this.tasks.get(index);

    if (details) {
      this.tasks.delete(index);
      details.pwr.resolve(output);
    }

    this.running = false;
    this.dispatchNext();
  }

  clear() {
    for (const details of this.tasks.values()) details.pwr.reject(new TaskCancelledError());
    this.tasks.clear();
    this.running = false;
  }
}
