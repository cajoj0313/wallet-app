# mobile-app

当前目录已经补到了 React Native 工程骨架层，包括：

1. `package.json`
2. `App.tsx`
3. `index.js`
4. `app.json`
5. `babel.config.js`
6. `metro.config.js`
7. `src/` 下的 API、导航、状态和页面骨架

当前默认接口地址定义在：

1. `src/config/api.ts`

当前已经补齐：

1. `ios/` 原生工程
2. `android/` 原生工程
3. `Gemfile`
4. `Pods` 安装能力
5. `scripts/check-ios-env.sh`

当前仍然缺少的内容：

1. 本机 iOS Simulator 平台安装
2. 真机或模拟器运行验证

建议接入步骤：

1. 在 `mobile-app` 目录执行 `npm install`
2. 按本机环境修改 `src/config/api.ts` 中的后端地址
3. 执行 `npm run pods`
4. 在 Xcode 安装对应 iOS Simulator 平台
5. 执行 `npm run ios`

如果 `npm run ios` 仍然失败，先执行：

```bash
./scripts/check-ios-env.sh
```

当前代码目标是先把业务层和结构层固定下来，后续再把原生壳工程补齐。
