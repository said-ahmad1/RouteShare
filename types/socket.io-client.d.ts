declare module 'socket.io-client' {
  export type Socket = {
    connected: boolean;
    emit: (eventName: string, ...args: any[]) => Socket;
    on: (eventName: string, handler: (...args: any[]) => void) => Socket;
    off: (eventName: string, handler: (...args: any[]) => void) => Socket;
    disconnect: () => void;
  };

  export const io: (url: string, options?: Record<string, unknown>) => Socket;
}
