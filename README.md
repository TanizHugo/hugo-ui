# Hugo UI · 个人组件库

个人前端设计系统与纯前端组件展示馆。以熟练用户的紧凑工具界面为默认方向，把认可案例、交互约定、React组件和AI引用说明放在同一处。

- 本机：`D:\.code\hugo-ui`
- 私有仓库：[Treasure-Secret-Base/hugo-ui](https://github.com/Treasure-Secret-Base/hugo-ui)
- 知识库：`D:\.code\my_obsidian\项目\Hugo UI`
- 当前开发版本：0.3.0-dev.0；源码按Git提交固定，接入前核对实际commit，不将开发版当作已有发布标签。新组件均为**试验中**。

## 启动

需要Node.js 24以上（本次使用24.13）、npm和可用的npm网络。日历单元检查使用Node原生TypeScript加载能力。

```powershell
cd D:\.code\hugo-ui
npm ci
npm run dev
```

打开 <http://127.0.0.1:51860>。仅绑定本机；不连接真实业务、数据库、用户账号或AI生成接口。示例日期固定为2026-12-03北京时间，便于重复比较，组件实际默认使用调用时的当前日期。

预览端口统一在`config/preview.json`配置：开发51860、构建预览51861，均严格占用指定端口。旧5186链接已废弃，该端口被另一个工作台开发任务使用，不能据此判断Hugo UI页面。启动后可运行`npm run check:preview`核对项目目录、版本和身份；浏览器测试也会在开始前进行同样校验，不仅检查HTTP 200。

## 已具备的基础

- 左侧快捷范围＋双月日历；每月提供月/年跳转，手机单月；起止日期突出、中间连续着色；默认点击应用，可体验选完即生效；默认北京时间。
- 通用内容面板、标准弹窗、按钮与紧凑操作栏；标题、主要内容和底部操作各有边界。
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

`pack:ui`生成`.local/packs/hugo-ui-react-0.3.0-dev.0.tgz`，业务项目安装该文件并显式导入样式。包不包含展示馆和测试数据，详情见[AI接入](docs/ai-integration.md)。没有发布到公共npm，也未接入或更新AI工作台等业务项目。

Windows浏览器测试工具默认安装到`D:\.code\playwright-browsers`，脚本自动复用；已有`PLAYWRIGHT_BROWSERS_PATH`时尊重该设置。`npm run check:package`会按安装包内容摘要更新隔离消费目录，避免同版本打包被旧缓存冒充。

开始修改前读取[项目约定](AGENTS.md)、[设计原则](docs/design-principles.md)和[初始化说明](docs/foundation.md)。本项目不是Windows桌面APP，不引入Tauri骨架。

## 独立设计案例

时间选择页已提供直角紧凑、圆角细致、深色工具三个起点。选择案例后，可直接调整字体栈、字号、字重、面板与日期圆角、日期格尺寸、间距、强调色、明暗、阴影、快捷范围布局及应用方式。

案例在独立iframe文档预览，外层展示馆的CSS不会进入案例；浮层也保持案例样式。“外观与密度”仍管理展示馆与其他基础示例，不联动这些独立案例。桌面、手机及自适应预览均可切换，按实际可用宽度自动改为单月，极窄时快捷范围移至顶部。

“另存为案例”只新增到当前浏览器localStorage；内置案例不覆盖。切换和刷新保留各案例的微调草稿，恢复使用“还原”。导出/导入JSON用于手动迁移，复制给AI会包含完整当前快照和真实源码路径。清理浏览器数据会丢失本机案例，应导出需要保留的设计。

案例索引为`registry/cases.json`，数据结构与校验为`packages/react/src/case-design.ts`，渲染复用`DateRangeCase`。内置和本机另存案例仍为试验中，保存不代表用户已认可；当前只有React实现。详细接入与边界见[AI接入](docs/ai-integration.md)。
