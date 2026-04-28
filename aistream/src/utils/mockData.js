const AI_RESPONSES = {
  default: `# 你好！我是AI助手

这是一个演示**流式Markdown渲染**的示例。我会向你展示各种Markdown元素如何逐步出现。

## 1. 列表展示

这是一个无序列表：
- **第一项**：这是第一个列表项
- **第二项**：这是第二个列表项
- **第三项**：这是第三个列表项

这是一个有序列表：
1. 第一步：准备工作
2. 第二步：开始实施
3. 第三步：检查结果

## 2. 代码块示例

\`\`\`javascript
// 这是一个JavaScript函数示例
function greet(name) {
  const message = \`Hello, \${name}!\`;
  console.log(message);
  return message;
}

// 调用函数
greet('World');
\`\`\`

## 3. 文本样式

- **加粗文本**：使用双星号
- *斜体文本*：使用单星号
- ~~删除线~~：使用双波浪线
- \`行内代码\`：使用反引号

## 4. 引用块

> 这是一个引用块示例。
> 引用可以包含多行文本。
> 
> > 还可以嵌套引用！

## 5. 表格

| 功能 | 状态 | 说明 |
|------|------|------|
| 流式渲染 | ✅ | 实时Markdown渲染 |
| 代码高亮 | ✅ | highlight.js支持 |
| 光标闪烁 | ✅ | 输入状态指示 |

---

**总结**：这就是流式Markdown渲染的完整演示！`,
  
  code: `# 代码实现示例

让我为你展示一个**React组件**的实现：

\`\`\`jsx
import React, { useState, useEffect } from 'react';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');

  const addTodo = () => {
    if (input.trim()) {
      setTodos([
        ...todos,
        {
          id: Date.now(),
          text: input.trim(),
          completed: false
        }
      ]);
      setInput('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id 
        ? { ...todo, completed: !todo.completed }
        : todo
    ));
  };

  return (
    <div className="todo-container">
      <h1>待办事项</h1>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && addTodo()}
        placeholder="添加新任务..."
      />
      <button onClick={addTodo}>添加</button>
      <ul>
        {todos.map(todo => (
          <li
            key={todo.id}
            onClick={() => toggleTodo(todo.id)}
            className={todo.completed ? 'completed' : ''}
          >
            {todo.text}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TodoList;
\`\`\`

### 代码说明

1. **useState**：用于管理状态
2. **useEffect**：用于处理副作用
3. **事件处理**：onClick、onKeyPress等
4. **条件渲染**：根据completed状态切换样式

\`\`\`css
.todo-container {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
}

.todo-container h1 {
  color: #333;
  text-align: center;
}

.todo-container input {
  width: 70%;
  padding: 10px;
  margin-right: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.todo-container button {
  padding: 10px 20px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.todo-container button:hover {
  background-color: #0056b3;
}

.todo-container ul {
  list-style: none;
  padding: 0;
  margin-top: 20px;
}

.todo-container li {
  padding: 10px;
  background-color: #f9f9f9;
  margin-bottom: 5px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.todo-container li:hover {
  background-color: #f0f0f0;
}

.todo-container li.completed {
  text-decoration: line-through;
  color: #999;
}
\`\`\`

这就是一个完整的React待办事项组件！`,
  
  explain: `# 概念解释

## 什么是响应式编程？

**响应式编程（Reactive Programming）**是一种编程范式，专注于数据流和变化传播。

### 核心概念

1. **数据流（Data Stream）**：时间轴上的事件序列
2. **观察者模式（Observer Pattern）**：订阅-发布机制
3. **操作符（Operators）**：转换、过滤、组合数据流的函数

### 响应式 vs 命令式

| 特性 | 响应式 | 命令式 |
|------|--------|--------|
| 关注点 | **做什么** | **怎么做** |
| 状态管理 | 自动同步 | 手动管理 |
| 数据流 | 声明式 | 命令式 |
| 异步处理 | 原生支持 | 需要额外处理 |

### 示例对比

\`\`\`javascript
// 命令式编程
let a = 5;
let b = 10;
let c = a + b;
console.log(c); // 15

a = 20;
console.log(c); // 仍然是 15，不会自动更新
\`\`\`

\`\`\`javascript
// 响应式编程（使用RxJS）
import { BehaviorSubject, combineLatest } from 'rxjs';

const a$ = new BehaviorSubject(5);
const b$ = new BehaviorSubject(10);

const c$ = combineLatest([a$, b$]).pipe(
  map(([a, b]) => a + b)
);

c$.subscribe(value => {
  console.log('c =', value); // 自动响应变化
});

// 输出: c = 15

a$.next(20);
// 输出: c = 30（自动更新！）
\`\`\`

> **关键优势**：响应式编程让代码更简洁、更可维护，特别适合处理**异步操作**和**UI交互**。

### 常见应用场景

- **用户界面**：处理用户输入、表单验证
- **实时数据**：WebSocket连接、实时更新
- **事件驱动**：按钮点击、键盘事件
- **状态管理**：Redux、Vuex等状态管理库

希望这个解释对你有帮助！`
}

export function mockStreamResponse(userMessage) {
  let responseContent = AI_RESPONSES.default
  
  const lowerMessage = userMessage.toLowerCase()
  if (lowerMessage.includes('代码') || lowerMessage.includes('code') || lowerMessage.includes('编程')) {
    responseContent = AI_RESPONSES.code
  } else if (lowerMessage.includes('解释') || lowerMessage.includes('概念') || lowerMessage.includes('什么是')) {
    responseContent = AI_RESPONSES.explain
  }
  
  return charByCharGenerator(responseContent, 30)
}

async function* charByCharGenerator(text, delayMs = 30) {
  for (let i = 0; i < text.length; i++) {
    await sleep(delayMs)
    yield text[i]
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
