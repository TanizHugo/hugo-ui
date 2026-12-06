# 给 AI 使用

## 先选意图

“直接复用”适用于React19兼容项目，要求安装本包、连接业务回调，不复制重写组件。“参考设计”适用于Vue或其他技术栈，读取布局、行为与状态约定后实现，不声称已有Vue组件。

页面“复制给AI”生成来源引用，包含组件编号、版本、试验状态、源码、完整示例、组件规范、规则、本机外观试调参数和当前交互选择（如日期应用方式）。开发版须核对实际Git提交与工作区差异，不能仅凭版本号推断提交、推送状态或引用不存在的Git标签。不会自动访问聊天或发送消息。

## 来源可达性

- 同一电脑的编码Agent可在权限允许时读取`D:\.code\hugo-ui`；其他电脑或网页AI不保证能访问本地路径。
- 私有GitHub仓库需要相应授权；分享链接不等于授予访问权限。
- 路径不可用时应由AI报告缺失来源，用户可提供必要源码、规范或截图，不能要求AI仅凭组件名称猜测。
- 正式接入选择固定tag或commit，避免跟随变化中的main。初始tag为`v0.1.0`；工作区的未提交修改和浏览器试调不属于该tag。

## 生成本地组件安装包

在本仓库运行：

```powershell
npm ci
npm run pack:ui
```

输出`.local/packs/hugo-ui-react-0.3.0-dev.0.tgz`。目标项目中安装：

```powershell
npm install D:/.code/hugo-ui/.local/packs/hugo-ui-react-0.3.0-dev.0.tgz
```

目标项目需React19和ReactDOM19。包通过peerDependencies复用宿主React，不捆绑第二份React。私有仓库的根目录是workspace，不应直接当成组件包安装；在另一台电脑先checkout固定版本，再按上述方式打包。

```tsx
import { ThemeProvider, DateRangePicker } from '@hugo-ui/react'
import '@hugo-ui/react/styles.css'

;<ThemeProvider>
  <DateRangePicker value={range} onChange={setRange} timeZone="Asia/Shanghai" />
</ThemeProvider>
```

完整可读示例在`apps/gallery/src/examples`。业务项目自行提供真实数据、保存与取消逻辑、允许范围、业务错误，不把展示数据接入生产。主题参数通过ThemeProvider传入；弹窗和日期浮层会继承参数。宿主需检查自己的CSS覆盖，不能以展示馆通过替代目标项目验收。

## 组件状态

当前本机开发版0.3.0-dev.0的五个组件均experimental。测试通过说明实现经过检查，不能代替用户审美或交互认可。下一步由用户在展示馆体验，再将认可版本及依据登记到registry。

## 日期独立案例接入

三个内置起点登记在`registry/cases.json`。案例和外层展示馆各自设定风格，修改展示馆公共token不改变日期案例。展示馆以独立iframe文档预览，日期弹出的浮层留在同一子文档；只传递限定的设计数据，不执行导入的HTML或任意CSS。

用户可在页面编辑字体栈/字号/字重、面板圆角/日期圆角/日期格尺寸/间距、强调色/明暗/阴影、快捷范围布局与应用方式，切换案例不丢弃各自微调。内置项只读为起点，“另存为”生成新编号和修订，不覆盖原项，最多100个本机案例。草稿和另存均在此浏览器localStorage，清理数据会丢失；导出JSON才是可跨浏览器、跨机器转移的文件，不会自动写入源码或推送仓库。

JSON格式为schemaVersion1，目前仅支持React/date-range/experimental。导入限制128KB，验证枚举、尺寸边界、颜色与版本，丢弃未知字段；重复导入会另起编号和名称，不覆盖现有案例。当前导入要求baseComponentVersion与安装组件版本一致，尚无跨版本自动迁移；损坏的本机案例库不会被新保存静默覆盖。

“复制给AI”携带完整当前JSON（含未另存的微调）、案例编号、修订、字体回退、源码位置和当前复用意图；即使切到接入示例，再改变引用方式也使用当前案例。其他机器AI仍需要读取对应组件源码或安装包，仅有JSON不能在任意框架自动生成相同实现。

```tsx
import { DateRangeCase, parseDateCase } from '@hugo-ui/react'
import '@hugo-ui/react/styles.css'
import exportedCase from './my-date-case.json'

const design = parseDateCase(exportedCase)
// value/onChange连接调用方业务，案例内没有真实账号或接口。
;<DateRangeCase design={design} value={range} onChange={setRange} />
```

字体使用系统、人文无衬线、衬线、等宽四个本机字体栈，未附字体文件；同栈在不同系统未必显示同一字体。字号、字体和颜色等在案例作用域中应用，业务复用没有强制iframe，也不能保证抵抗宿主的所有全局CSS重置；若需要严格保持原貌，应在目标项目验收，或采用独立文档等隔离。Vue目前只能参考重做，未提供Vue可消费组件。
