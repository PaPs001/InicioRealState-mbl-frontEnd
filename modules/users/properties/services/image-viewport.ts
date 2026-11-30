type Viewport = { top: number; height: number }

// Scrolling updates only image sections, without rerendering the entire detail screen.
export class ImageViewport {
  private snapshot: Viewport = { top: 0, height: 0 }
  private listeners = new Set<() => void>()

  getSnapshot = () => this.snapshot
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  update(top: number, height: number) {
    if (this.snapshot.top === top && this.snapshot.height === height) return
    this.snapshot = { top, height }
    this.listeners.forEach(listener => listener())
  }
}
