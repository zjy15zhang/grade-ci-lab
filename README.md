# 成绩判定接口实验项目

配合《持续集成与持续交付实验教程》使用。在含有 `package.json` 的目录打开 PowerShell。本实验使用 Node.js 24、Git、Postman 桌面版，以及同一台 Windows 电脑上的 Jenkins。GitHub Actions 使用 Ubuntu。

## 从这里开始

1. 运行 `npm.cmd ci`，再运行 `npm.cmd start`。浏览器打开 `http://127.0.0.1:3000/health`。
2. 在 Postman 导入 `postman/grade.json` 和 `postman/local.json`，选择 **Grade local** 环境。原始集合有 4 个请求、8 条断言。在 Postman 新增 100 分用例后，以 Collection v2.1 JSON 导出并保存回 `postman/grade.json`。
3. 保持服务窗口开启。在第二个窗口运行 `npm.cmd run test:api`，在终端和 `reports/newman.xml` 核对结果。
4. 在个人实验仓库的 main 分支创建第一个 Git 提交。运行 `npm.cmd run build` 和 `npm.cmd test` 即可在临时端口测试刚生成的制品。`dist/grade.cjs` 和 `dist/revision.txt` 放在一起即可独立运行。
5. 推送到 GitHub 后查看 **Actions → Grade API CI**。仓库中的 `.github/workflows/ci.yml` 运行测试并保存报告。成功的 main 推送另有可下载的应用制品。
6. 在独立窗口运行 `npm.cmd run staging`，保持窗口开启。按讲义用同一 Windows 用户启动 Jenkins，建立从 SCM 读取根目录 `Jenkinsfile` 的流水线，分支填 `*/main`。第一次点 **Build Now**。发布成功后，`http://127.0.0.1:3100/health` 返回完整的提交号。

## 对照文件

| 文件 | 作用 |
| --- | --- |
| `src/grade.cjs` | 执行成绩判定。故障演练修改这里的 `score >= 60`。 |
| `postman/grade.json` 与 `postman/local.json` | 两个平台共用的请求、断言与本机环境。 |
| `scripts/build.cjs` 与 `scripts/check.cjs` | 将应用和当前提交号放入 dist，再用 Newman 测试该目录中的应用。 |
| `scripts/staging.cjs` 与 `scripts/deploy.cjs` | 独立运行的课堂测试环境，以及发布并核对版本的命令。 |

测试环境默认把版本文件保存在当前用户目录下的 `grade-ci-staging`。每个 Jenkins 作业独用一套测试环境。开发服务端口为 3000，测试环境为 3100，讲义中的 Jenkins 使用 8090。所有实验服务均监听 127.0.0.1。

需要更换测试环境目录或端口时，在启动测试环境和 Jenkins 的两个窗口里设置相同的 `LAB_STAGE_DIR` 或 `LAB_STAGE_PORT`。流水线用 `npm ci` 安装锁定的 Newman 依赖。
