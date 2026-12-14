# 场景范式：筛选工具栏对齐规范与交付前实屏自检门禁

- 归类：场景范式与交付门禁（2026-12-14 复盘沉淀）
- 适用场景：数据中心、报表页、后台列表页顶部由「下拉选择 + 日期区间 + 多选商品/维度 + 搜索框 + 筛选/管理按钮」组合而成的横向工具栏。
- 关联红线：[AI 设计宪法 · 红线 11（筛选工具栏等高对齐与实屏目检）](../ai-design-constitution.md#红线-11筛选工具栏等高对齐禁止套壳撑高与交付前实屏目检)

---

## 一、反复出现的 5 类低级基础问题（反例清单）

以下是跨项目开发与改版中最容易反复踩坑的基础问题，写任何新筛选栏前先对照自查：

| # | 现象（肉眼一眼违和） | 真实根因 | 正确解法 |
| :- | :--- | :--- | :--- |
| 1 | **组合日期框比旁边的下拉框/按钮高出一截（如 `40px` vs `34px`）** | 外层自己写了带 `border` + `padding` 的盒子，里面又顺手给 `<input type="date">` 挂了全局 `.input` 类（自带 `height: 34px`），叠加后被撑成 `40px` | 外层组合容器严格锁死基准高度 `height: var(--hui-control-h, 34px); box-sizing: border-box;`；内部子输入框**严禁再挂全局 `.input` 类**，改为 `height: calc(100% - 2px); border: none; background: transparent; padding: 0;` |
| 2 | **下拉框文字偏顶/偏底，或箭头与周边控件不齐** | 直接裸用 Windows 浏览器原生 `<select>`，不同平台对原生 `line-height`、`padding`、边框圆角渲染不一致 | 优先用 Hugo UI 顶层浮层选择器；过渡期确需使用 `<select>` 时，必须显式写 `appearance: none; -webkit-appearance: none; height: 34px; line-height: 32px; padding: 0 28px 0 10px; box-sizing: border-box;` 并配统一 SVG 下拉箭头 |
| 3 | **日期输入框文字和波浪号 `~` 之间出现一大截空白** | `<input type="date">` 硬写了过宽的 `width`（如 `122px+`）且带了额外内边距 | 按等宽数字紧凑定宽（`width: 106px–110px; padding: 0; font-variant-numeric: tabular-nums;`），并紧贴日历图标 |
| 4 | **右侧管理按钮（如「⚙ 设置/管理」）在换行后孤立掉到下一行最左侧** | 工具栏左右两组共用同一个 `flex-wrap: wrap` 容器，左侧一换行就把右侧按钮挤成孤零零的尾行 | 外层工具栏固定**左右两区结构**：`display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;`；左侧筛选组 `flex: 1 1 auto; min-width: 0; flex-wrap: wrap;`，右侧操作组 `flex: 0 0 auto;` 始终锚定右上角 |
| 5 | **页内切换模式（如「综合榜 ↔ 活动榜」）后，顶部副标题仍显示旧模式的日期或文案** | 页面主副标题写死绑定了旧视图的数据字段，切换子模式时未同步切换 | 凡是页内含双模式/多视图切换，主副标题、快捷日期条、导出按钮必须按当前 `mode` 显式分流，禁止残留另一视图的过期信息 |

---

## 二、标准 CSS 骨架（React / Vue / 原生通用）

```css
/* 统一控件基准高度（随风格包：常规 34px / 高密 30px） */
.toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}

/* 同排任意控件统一 34px + border-box，绝不互相撑高 */
.toolbar-select,
.toolbar-field,
.toolbar-btn {
  height: var(--hui-control-h, 34px);
  box-sizing: border-box;
  border-radius: var(--hui-radius-sm, 6px);
}

/* 组合输入容器：内部子 input 禁止套用全局 .input */
.toolbar-field {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  border: 1px solid var(--hui-line, #e2e8f0);
  background: var(--hui-surface, #ffffff);
}

.toolbar-field > input {
  height: calc(var(--hui-control-h, 34px) - 4px);
  line-height: calc(var(--hui-control-h, 34px) - 4px);
  border: none;
  background: transparent;
  padding: 0;
  outline: none;
  font-variant-numeric: tabular-nums;
}

/* 过渡期兜底原生 select 重置（首选仍为顶层浮层选择器） */
.toolbar-select {
  appearance: none;
  -webkit-appearance: none;
  line-height: calc(var(--hui-control-h, 34px) - 2px);
  padding: 0 28px 0 10px;
}
```

---

## 三、交付前强制实屏目检 6 条硬门禁（Visual QA Gate）

**核心铁律：编译通过、TypeScript 零报错、单元测试全绿、接口返回 `HTTP 200`，都不等于页面合格。禁止把用户当成第一双验收眼睛。**

凡涉及新增页面、改版布局或调整工具栏/表单样式，交付前必须实际打开渲染后的页面（或无头浏览器截图并实际读取查看），逐条确认以下 6 项：

1. **同排控件等高且顶底齐平**：同一行内的下拉框、日期组合框、输入框、按钮实测渲染高度差 `<= 1px`，顶部与底部边缘对齐无锯齿跳动。
2. **文字垂直居中、留白匀称**：下拉框、日期框、按钮内部文字垂直居中无偏顶/偏底，日期与连接符 `~` 之间无大段空白。
3. **换行自然、右侧操作不孤悬**：在常见桌面宽度（`1440px` / `1280px` / `1040px`）下检查换行表现，右侧管理/导出按钮不掉成孤立尾行，整页无横向滚动条溢出。
4. **切模式/切状态无脏残留**：切换 Tab 或子模式后，页面副标题、角标、空态与筛选值同步更新，不残留上一个视图的日期或提示。
5. **深浅主题与对比度核查**：在浅色默认主题与至少一套深色主题下确认文字、边框、高亮列、徽章均清晰可读，无白字白底或发灰糊字。
6. **端到端真实入口贯通**：不仅测底层工具函数，还必须通过最外层真实控制器/页面入口完成一次真实请求回归（含正常角色与无权角色拦截验证），杜绝“单测全过、入口一调就 500/503”。

### 自动化几何断言参考（Playwright）

可在 E2E 回归中直接给筛选工具栏加上几何高度校验，把肉眼容易漏看的像素偏差变成机器硬门禁：

```ts
const boxes = await page.locator('.toolbar-filters > *').evaluateAll((els) =>
  els.map((el) => {
    const r = el.getBoundingClientRect()
    return { top: Math.round(r.top), height: Math.round(r.height) }
  })
)
const heights = boxes.map((b) => b.height)
expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1)
```
