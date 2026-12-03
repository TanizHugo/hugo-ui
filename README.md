# Hugo UI · 个人组件库

个人前端设计系统与纯前端组件展示馆。以熟练用户的紧凑工具界面为默认方向，把认可案例、交互约定、React组件和AI引用说明放在同一处。

- 本机：`D:\.code\hugo-ui`
- 私有仓库：[Treasure-Secret-Base/hugo-ui](https://github.com/Treasure-Secret-Base/hugo-ui)
- 知识库：`D:\.code\my_obsidian\项目\Hugo UI`
- 版本：0.1.0。新组件均为**试验中**，不冒充已经获得用户认可。

## 启动

需要Node.js 24以上（本次使用24.13）、npm和可用的npm网络。日历单元检查使用Node原生TypeScript加载能力。

```powershell
cd D:\.code\hugo-ui
npm ci
npm run dev
```

打开 <http://127.0.0.1:5186>。仅绑定本机；不连接真实业务、数据库、用户账号或AI生成接口。示例日期固定为2026-12-03北京时间，便于重复比较，组件实际默认使用调用时的当前日期。

## 已具备的基础

- 左侧快捷范围＋双月日历；手机单月；起止日期突出、中间连续着色；手动应用与取消；默认北京时间。
- 标准弹窗、按钮与紧凑操作栏；明确的关闭策略和按钮位置。
- 预览、接入示例、组件约定分开；展示加载、空数据、禁用与错误等适用状态。
- “复制给AI”区分直接复用与参考设计，包含版本、源码、完整示例、规范和当前试调参数。剪贴板不可用时提供手动复制。
- 强调色、圆角、密度可联动试调，保存到本机浏览器并导出JSON；不改变源码或正式版本。
- 组件清单包含状态、版本、来源；已认可筛选暂为空，必须等用户明确认可后登记。

## 目录

| 目录                       | 作用                                         |
| -------------------------- | -------------------------------------------- |
| `packages/react`           | 独立的React组件、样式和类型声明              |
| `apps/gallery`             | 纯前端展示馆与示例，开发时引用同一份组件源码 |
| `registry/components.json` | 组件编号、版本、状态、源码与规则             |
| `docs`                     | 设计原则、组件约定、AI接入和待定选择         |
| `tests`                    | 日历边界、清单一致性和浏览器行为验证         |

## 验证与打包

```powershell
npm run build
npm test
npm run install:browsers
npm run test:e2e
npm run pack:ui
```

`pack:ui`生成`.local/packs/hugo-ui-react-0.1.0.tgz`，业务项目安装该文件并显式导入样式。包不包含展示馆和测试数据，详情见[AI接入](docs/ai-integration.md)。没有发布到公共npm，也未接入或更新AI工作台等业务项目。

Windows浏览器测试工具默认安装到`D:\.code\playwright-browsers`，脚本自动复用；已有`PLAYWRIGHT_BROWSERS_PATH`时尊重该设置。`npm run check:package`会按安装包内容摘要更新隔离消费目录，避免同版本打包被旧缓存冒充。

开始修改前读取[项目约定](AGENTS.md)、[设计原则](docs/design-principles.md)和[初始化说明](docs/foundation.md)。本项目不是Windows桌面APP，不引入Tauri骨架。
