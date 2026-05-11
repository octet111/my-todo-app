"use client";

import { FormEvent, useState, useSyncExternalStore } from "react";
import {
  addTodo,
  deleteTodo,
  getServerTodosSnapshot,
  getTodosSnapshot,
  subscribeTodos,
} from "@/lib/todoStorage";

export default function TodoApp() {
  const todos = useSyncExternalStore(
    subscribeTodos,
    getTodosSnapshot,
    getServerTodosSnapshot,
  );
  const [input, setInput] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = input.trim();
    if (!text) {
      return;
    }

    addTodo(text);
    setInput("");
  }

  return (
    <section className="w-full max-w-xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          TODO
        </h1>
        <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          このブラウザに TODO を保存します。再読み込み後も一覧は残ります。
        </p>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2" htmlFor="todo-input">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            新しい TODO
          </span>
          <input
            id="todo-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="やることを入力"
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-600"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-zinc-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          追加
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          一覧
        </h2>
        {todos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            まだ TODO がありません。
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center justify-between gap-4 bg-white px-4 py-3 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50"
              >
                <span className="min-w-0 flex-1">{todo.text}</span>
                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`${todo.text} を削除`}
                  className="shrink-0 rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
