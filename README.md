# interactive-invitation · 互动礼物网站工具 Skill

把手账风互动礼物网站（**生日惊喜 / 表白 / 邀请函** 三主题）封装成可直接交给 AI 使用的 Agent Skill：支持让 AI 帮你批量换照片、改文案、自由组合页面环节、配置中国/世界双版旅行地图和连接现实礼物的刮刮乐/礼盒，也可以在此基础上继续二次魔改。

- **在线免费编辑器（免安装直接用）**：
  - 主入口（国内直连快）：https://dist-editor.edgeone.dev
  - 备用入口：https://invite.wlongai.com
- **成品效果参考试玩**：https://trip.wlongai.com

## 安装方式

### 方式一：一行命令安装（推荐）

```bash
npx skills add Lonc2100/interactive-invitation
```

### 方式二：手动下载 ZIP 安装

从本仓库 Releases 下载 `interactive-invitation-v0.1.0.zip`，解压后将整个 `interactive-invitation` 文件夹放到目标项目的 `.agents/skills/`（或你的 AI 客户端对应的 Skills 目录），重启会话即可。

## 快速上手

安装完成后，直接在支持 Skills 与本地文件的 AI 客户端里说：

> 「使用 `interactive-invitation`，帮我给【对象/朋友名字】做一份生日互动礼物网站，把这些照片和文案填进去，先给我本地预览，确认后再导出网页包。」

也可以在项目根目录手动运行校验命令（需要 Node.js 20+）：

```powershell
node .agents/skills/interactive-invitation/scripts/invite.mjs init gift-work
node .agents/skills/interactive-invitation/scripts/invite.mjs check gift-work
node .agents/skills/interactive-invitation/scripts/invite.mjs preview gift-work
```

## 核心能力一览

- **3 套主题一键切换**：生日（`birthday`）/ 表白（`confession`）/ 邀请函（`invitation`）
- **7 个互动环节自由开关与排序**：封面与信纸、票根、胶片回忆照、雨天双伞手账、旅行地图、礼物盒与刮刮乐、复古盲袋卡包
- **中国版 / 世界版双旅行地图**：离线内置立体地形底图，支持自定义 2–6 个城市站与拍立得照片
- **连接现实的礼物盒＋寻宝刮刮乐**：可放真实礼物的照片＋藏礼线索（如「去看看衣柜第二层抽屉」）
- **与在线编辑器互通**：导出 `project.zip` 可导入在线编辑器继续拖拉改图；导出 `website.zip` 可独立托管分享

## 常见问题

- **提示「照片缺失」**：核对工程目录里的 `media/` 文件名是否与 `invite.json` 一致。
- **直接双击打开 HTML 看不到照片**：浏览器出于本地安全策略会拦截 `file://` 读取资源，请使用 `preview` 命令预览，或将 `website.zip` 解压上传到静态托管服务（如腾讯云 EdgeOne Pages / Cloudflare Pages / Vercel）打开。

## 许可与致谢

- 内置示例照片均来自 Unsplash 免费许可，完整署名见 `assets/player/licenses/demo-photos.md`；
- 内置手写字体采用 SIL Open Font License（OFL），`three` 与 `fflate` 采用 MIT 许可，对应许可原文均随包分发。
