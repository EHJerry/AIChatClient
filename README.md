# AI Chat Client

基于 Vue 3 + TypeScript + Vite 构建的 AI 聊天客户端，支持多模型切换和自定义头像。

## 功能特性

- **多模型切换** — 支持 MiniMax-M3、MiniMax-M2.7 等模型，通过下拉菜单快速切换
- **自定义头像** — 支持通过 Emoji、URL 或上传图片设置用户和模型头像
- **消息气泡** — 区分用户/模型消息，带时间戳和头像显示
- **加载动画** — 请求过程中显示思考中动画
- **Enter 发送** — 按 Enter 发送消息，Shift+Enter 换行

## 技术栈

- Vue 3 (Composition API + `<script setup>`)
- TypeScript
- Vite

## 项目结构

```
src/
├── App.vue                  # 主应用组件（聊天逻辑、设置面板）
├── main.ts                  # 入口文件
├── style.css                # 全局样式
├── types/
│   └── index.ts             # Message 类型定义
├── components/
│   ├── ChatMessage.vue      # 消息气泡组件
│   ├── ChatInput.vue        # 输入框组件
│   └── ModelSelector.vue    # 模型选择器组件
└── assets/                  # 静态资源
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 后端接口

客户端默认请求 `http://localhost:8091/v1/chat`，请求格式：

```json
{
  "modelType": "minimax",
  "modelName": "MiniMax-M3",
  "question": "你好"
}
```

响应格式：

```json
{
  "answer": "回复内容"
}
```
