# 给 AI 使用

## 先选意图

“直接复用”适用于React19兼容项目，要求安装本包、连接业务回调，不复制重写组件。“参考设计”适用于Vue或其他技术栈，读取布局、行为与状态约定后实现，不声称已有Vue组件。

页面“复制给AI”生成来源引用，包含组件编号、版本、试验状态、源码、完整示例、组件规范、规则和本机外观试调参数。不会自动访问聊天或发送消息。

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

输出`.local/packs/hugo-ui-react-0.1.0.tgz`。目标项目中安装：

```powershell
npm install D:/.code/hugo-ui/.local/packs/hugo-ui-react-0.1.0.tgz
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

0.1.0的四个组件均experimental。测试通过说明实现经过检查，不能代替用户审美或交互认可。下一步由用户在展示馆体验，再将认可版本及依据登记到registry。
