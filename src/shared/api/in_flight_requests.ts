export class InFlightRequests<T> {
  private readonly pending = new Map<string, Promise<T>>();

  run(key: string, factory: () => Promise<T>): Promise<T> {
    const existing = this.pending.get(key);
    if (existing) return existing;

    const request = Promise.resolve()
      .then(factory)
      .finally(() => {
        if (this.pending.get(key) === request) {
          this.pending.delete(key);
        }
      });

    this.pending.set(key, request);
    return request;
  }

  clear(): void {
    this.pending.clear();
  }
}
