"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Filter = "all" | "active" | "completed";
type Todo = { id: string; text: string; completed: boolean };

const starterTodos: Todo[] = [
  { id: "plan", text: "整理今天的工作计划", completed: true },
  { id: "design", text: "完成产品首页设计", completed: false },
  { id: "read", text: "阅读 30 分钟", completed: false },
];

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>(starterTodos);
  const [filter, setFilter] = useState<Filter>("all");
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("morrow-todos");
    if (stored) {
      try {
        setTodos(JSON.parse(stored) as Todo[]);
      } catch {
        window.localStorage.removeItem("morrow-todos");
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("morrow-todos", JSON.stringify(todos));
  }, [todos, ready]);

  const visibleTodos = useMemo(
    () => todos.filter((todo) => filter === "all" || (filter === "completed" ? todo.completed : !todo.completed)),
    [todos, filter],
  );
  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;
  const progress = todos.length ? Math.round((completedCount / todos.length) * 100) : 0;

  function addTodo(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTodos((current) => [{ id: crypto.randomUUID(), text, completed: false }, ...current]);
    setDraft("");
  }

  function toggleTodo(id: string) {
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <section className="todo-panel" aria-labelledby="page-title">
        <header className="hero">
          <div>
            <span className="eyebrow">MY DAY</span>
            <h1 id="page-title">把今天，<em>轻轻完成。</em></h1>
            <p>专注重要的事，给每个完成的瞬间一点空间。</p>
          </div>
          <div className="progress-ring" style={{ "--progress": `${progress * 3.6}deg` } as React.CSSProperties} aria-label={`已完成 ${progress}%`}>
            <div><strong>{progress}%</strong><span>完成</span></div>
          </div>
        </header>

        <form className="add-form" onSubmit={addTodo}>
          <label className="sr-only" htmlFor="new-todo">添加新任务</label>
          <span className="add-icon">＋</span>
          <input id="new-todo" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="接下来想完成什么？" autoComplete="off" />
          <button type="submit" disabled={!draft.trim()}>添加任务</button>
        </form>

        <div className="toolbar">
          <div className="filters" aria-label="筛选任务">
            {(["all", "active", "completed"] as const).map((value) => (
              <button key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>
                {{ all: "全部", active: "待完成", completed: "已完成" }[value]}
              </button>
            ))}
          </div>
          <span className="remaining"><b>{activeCount}</b> 件事等你完成</span>
        </div>

        <div className="todo-list" aria-live="polite">
          {visibleTodos.length ? visibleTodos.map((todo) => (
            <article className={`todo-item ${todo.completed ? "done" : ""}`} key={todo.id}>
              <button className="check" onClick={() => toggleTodo(todo.id)} aria-label={todo.completed ? `将“${todo.text}”标记为未完成` : `完成“${todo.text}”`}>
                <span>✓</span>
              </button>
              <button className="todo-text" onClick={() => toggleTodo(todo.id)}>{todo.text}</button>
              <button className="delete" onClick={() => setTodos((current) => current.filter((item) => item.id !== todo.id))} aria-label={`删除“${todo.text}”`}>×</button>
            </article>
          )) : (
            <div className="empty-state"><span>✦</span><h2>这里已经清空啦</h2><p>给自己留一点空白，也是一种完成。</p></div>
          )}
        </div>

        <footer>
          <span>{todos.length} 个任务 · {completedCount} 个已完成</span>
          {completedCount > 0 && <button onClick={() => setTodos((current) => current.filter((todo) => !todo.completed))}>清除已完成</button>}
        </footer>
      </section>
    </main>
  );
}
