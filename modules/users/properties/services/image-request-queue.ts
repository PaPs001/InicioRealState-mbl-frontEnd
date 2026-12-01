// Shared by automatic previews; explicit downloads keep their own queue.
export class ImageRequestQueue {
  private active = 0;
  private waiting: Array<() => void> = [];
  private pending = new Map<string, Promise<string>>();

  constructor(private readonly concurrency = 3) {}

  load(key: string, task: () => Promise<string>): Promise<string> {
    const pending = this.pending.get(key);
    if (pending) return pending;

    const request = new Promise<string>((resolve, reject) => {
      this.waiting.push(() => {
        this.active++;
        Promise.resolve()
          .then(task)
          .then(resolve, reject)
          .finally(() => {
            this.active--;
            this.drain();
          });
      });
    }).finally(() => {
      if (this.pending.get(key) === request) this.pending.delete(key);
    });
    this.pending.set(key, request);
    this.drain();
    return request;
  }

  private drain() {
    while (this.active < this.concurrency && this.waiting.length) {
      this.waiting.shift()!();
    }
  }
}
