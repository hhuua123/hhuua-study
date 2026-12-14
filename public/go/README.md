# Go 训练场

直接打开 index.html，或从自习室站点根目录提供静态服务。课程本身无需构建。点击在线运行时，当前编辑器的代码和测试入口会发给 Go Playground。进度、草稿、笔记与验收状态在当前浏览器的 go-harbor-v2 中，旧版记录保留但不折算。

## 课程维护

- course.js 使用 lesson 模板，每节依次包含目标与正文、示例、输出、三步推演、辨析、实作、参考填入内容、用例、提示。段落之间用独立一行的双冒号分开。导入列表不用写 fmt。
- experiments.js 按章节顺序给出小标题、实验目标、代码变更前后、预期输出、解释。改动原例后同步更新变式。
- projects.js 包含阶段作业、项目规格、前三项带做步骤和人工验收。kits/ 保存原始测试与样本。独立项目没有解答。修改用例名称时同步 app.js 中 verifyReport 的测试清单。
- lab.js 负责编辑与执行。实作比较完整程序的输出，不能据此推断代码结构、并发上限或复杂度。报告按包名及通过的测试项核对，属于学习自测。
- 课程结构参考 [Go 官方教程](https://go.dev/doc/tutorial/)、[A Tour of Go](https://go.dev/tour/list)、[模块组织](https://go.dev/doc/modules/layout)、[并发流水线](https://go.dev/blog/pipelines)、[竞态检测](https://go.dev/doc/articles/race_detector)、[标准库](https://pkg.go.dev/std)。每节另有直达官方资料的链接。

## 重新打包与验证

需要 Node.js 20+、zip 命令、Go 1.22+ 和支持 -race 的本地工具链。无需安装 npm 依赖。

```sh
node build.cjs
node build.cjs --test
```

第一条生成 references.js 和五份下载包。第二条重新生成并执行三个带做项目的竞态测试、40 个示例、40 个对照实验和 40 份参考实现。验收包不含参考实现，完成项目需在对应目录放入学员源码。报告生成和导入步骤见各包的 README.md。

浏览器回归建议覆盖手机与桌面宽度、各阶段跳转、示例和变式草稿隔离、实作输出差异、错题回练、笔记刷新、下载解压、报告通过与失败。独立项目需另行检查真实交付物及验收表中的人工项。
