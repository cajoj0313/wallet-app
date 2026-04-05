# React Native 原生工程接入指南

## 1. 目标

当前 `mobile-app` 已具备业务代码层，但尚未包含完整的 React Native CLI 原生壳工程。

本文档用于说明如何把当前代码接入到标准 RN 原生工程中。

## 2. 当前已具备内容

当前目录已具备：

1. `App.tsx`
2. `index.js`
3. `app.json`
4. `babel.config.js`
5. `metro.config.js`
6. `src/api`
7. `src/navigation`
8. `src/store`
9. `src/screens`
10. `src/config/api.ts`
11. `ios/`
12. `android/`
13. `Gemfile`
14. `scripts/check-ios-env.sh`

换句话说，业务层已经有了，缺的是原生壳。

## 3. 缺失内容

当前仍缺少：

1. 本机可用 iOS Simulator 平台
2. 真机或模拟器运行验证

## 4. 推荐接入方式

当前仓库已经完成了这一步，原生壳已从同版本 React Native CLI 模板接入。

## 5. 建议步骤

### 第一步

保留当前这些文件不动：

1. `App.tsx`
2. `index.js`
3. `src/`
4. `babel.config.js`
5. `metro.config.js`
6. `tsconfig.json`

### 第二步

检查 `package.json`，确保以下依赖仍然保留：

1. React Navigation
2. TanStack Query
3. Axios
4. Zustand
5. `react-native-safe-area-context`
6. `react-native-screens`
7. `react-native-gesture-handler`
8. `react-native-reanimated`

### 第三步

按运行环境修改接口地址：

```text
src/config/api.ts
```

- iOS 模拟器可先用 `http://127.0.0.1:8080/api/v1`
- 真机调试时需要改成当前开发机的局域网 IP

### 第四步

安装依赖：

```bash
npm install
```

### 第五步

安装 Pods：

```bash
npm run pods
```

说明：

- 当前脚本会把 gems 安装到 `vendor/bundle`
- 并使用 `RUBYOPT=-rlogger` 兼容本机 Ruby 2.6 环境

### 第六步

启动 iOS：

```bash
npm run ios
```

如果报找不到 iOS Simulator 目标，需要先在 Xcode 里安装对应平台组件。

建议先执行：

```bash
./scripts/check-ios-env.sh
```

它会一次性输出：

1. Xcode 版本
2. 已安装 SDK
3. 已安装 Simulator runtime
4. 可用模拟器设备
5. workspace 和 Pods 状态

## 6. alias 与 Babel 注意事项

当前项目使用了：

```ts
@/api/...
@/store/...
@/screens/...
```

因此必须保留：

- [babel.config.js](/Users/supercao/workspace/my-pocket/mobile-app/babel.config.js)

中的 `module-resolver` 配置。

## 7. React Navigation 依赖注意事项

当前已经用到：

1. `@react-navigation/native`
2. `@react-navigation/native-stack`
3. `@react-navigation/bottom-tabs`

通常还需要原生依赖：

1. `react-native-screens`
2. `react-native-safe-area-context`
3. `react-native-gesture-handler`
4. `react-native-reanimated`

接入后如果报原生模块缺失，优先检查：

1. `npm install` 是否完成
2. `pod install` 是否完成
3. Xcode DerivedData 是否需要清理

## 8. 当前页面接入优先级

建议接入后优先验证：

1. 登录页
2. 首页
3. 交易列表
4. 预算页
5. 图表页
6. 我的页

原因：

这些页面已经有实际 API 接入代码，最容易先验证主链路。

## 9. 后续建议

原生壳接入成功后，建议下一步：

1. 真机或模拟器跑通登录
2. 补 UI 组件层
3. 替换当前页面内联样式
4. 补表单校验与 toast 提示

## 10. 相关文件

1. [README.md](/Users/supercao/workspace/my-pocket/mobile-app/README.md)
2. [package.json](/Users/supercao/workspace/my-pocket/mobile-app/package.json)
3. [App.tsx](/Users/supercao/workspace/my-pocket/mobile-app/App.tsx)
4. [api.ts](/Users/supercao/workspace/my-pocket/mobile-app/src/config/api.ts)
5. [RN_PAGE_API_MAPPING.md](/Users/supercao/workspace/my-pocket/RN_PAGE_API_MAPPING.md)
