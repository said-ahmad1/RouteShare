type Handler = (...args: any[]) => void;

class SocketIoShim {
  connected = false;
  private listeners = new Map<string, Set<Handler>>();

  emit(_eventName: string, ..._args: any[]) {
    return this;
  }

  on(eventName: string, handler: Handler) {
    const handlers = this.listeners.get(eventName) ?? new Set<Handler>();
    handlers.add(handler);
    this.listeners.set(eventName, handlers);
    return this;
  }

  off(eventName: string, handler: Handler) {
    this.listeners.get(eventName)?.delete(handler);
    return this;
  }

  disconnect() {
    this.connected = false;
    this.listeners.clear();
  }
}

export const io = () => new SocketIoShim();
