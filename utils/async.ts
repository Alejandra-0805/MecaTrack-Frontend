/** Simula la latencia de red de los servicios mock. Se elimina al conectar el backend. */
export const delay = (ms = 450) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
