import type { Todo } from "@/types/todo";

export const TODO_STORAGE_KEY = "my-todo-app:todos";

const listeners = new Set<() => void>();
let cachedTodos: Todo[] | null = null;

function isTodo(value: unknown): value is Todo {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "text" in value &&
    typeof value.text === "string"
  );
}

function isTodoArray(value: unknown): value is Todo[] {
  return Array.isArray(value) && value.every(isTodo);
}

export function loadTodos(): Todo[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(TODO_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);
    return isTodoArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos: Todo[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // Ignore quota errors and private browsing restrictions.
  }
}

function ensureCache(): Todo[] {
  if (cachedTodos === null) {
    cachedTodos = loadTodos();
  }

  return cachedTodos;
}

function setCachedTodos(todos: Todo[]): void {
  cachedTodos = todos;
  saveTodos(todos);
  listeners.forEach((listener) => listener());
}

export function subscribeTodos(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined") {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === TODO_STORAGE_KEY) {
        cachedTodos = null;
        listener();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", handleStorage);
    };
  }

  return () => {
    listeners.delete(listener);
  };
}

export function getTodosSnapshot(): Todo[] {
  if (typeof window === "undefined") {
    return [];
  }

  return ensureCache();
}

export function getServerTodosSnapshot(): Todo[] {
  return [];
}

export function addTodo(text: string): void {
  setCachedTodos([{ id: crypto.randomUUID(), text }, ...ensureCache()]);
}

export function deleteTodo(id: string): void {
  setCachedTodos(ensureCache().filter((todo) => todo.id !== id));
}
