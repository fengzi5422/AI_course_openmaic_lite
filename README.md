# 互动课堂 · OpenMAIC Lite

从一个值得讨论的问题出发，生成带讲稿、板书和练习的课件。教师可以修改每一页，在浏览器中逐步讲解，也可以导出文件继续备课。项目参考了 [OpenMAIC](https://github.com/openmaic/openmaic) 的互动课堂设计。

[在线生成一堂课](http://123.57.92.56:8000/classroom/) · [学习空间](http://123.57.92.56:8000/study/) · [独立部署](docs/DEPLOY.md)

## 用一个问题设计一堂课

> 两个班的平均分都提高了，年级平均分为什么反而下降？

1. 将这句话作为课题，学习对象选高中生。学习目标写成「用两组人数不同的数据比较简单平均与加权平均，并解释权重变化如何影响结果」。
2. 查看课件如何从直觉判断过渡到数据对照和计算。重点核对两次统计中各班人数、总分与分母的对应关系。
3. 在随堂练习中改变人数比例，让学生先预测再计算。根据回答决定是否回到例题补充讲解。
4. 校订课件后再下载，保留可编辑版本供下次备课使用。

## 选择使用方式

| | 完整应用 | 学习空间在线版 |
|---|---|---|
| 适合场景 | 管理参考资料、精细编辑、课堂播放 | 快速试讲、主题图解和迁移练习 |
| 生成流程 | 先拟大纲，再按场景生成和校验 | 七个教学环节，生成后再做模型复核和规则检查 |
| 编辑与导出 | 画布编辑、PPTX、可编辑 HTML、PDF | 页面校订、PPTX、可编辑 HTML |
| 运行方式 | 根目录 Next.js 应用与 PostgreSQL | [独立的 FastAPI 服务](online-study/README.md) |

生成课件后，在线版会复核知识点、计算过程和测验答案，浏览器同步检查页面布局。教师可在备课时逐页核对图表与解题步骤，再按班级进度调整讲稿。公开体验站使用 HTTP，请选用公开或已脱敏的教学素材。

## 技术实现

- **生成与排版** · [生成器](lib/generation/) 将主题和参考材料组织成大纲与场景，[数据结构](lib/dsl/) 统一文字、图形和动作的表示，布局引擎安排页面元素。
- **播放与互动** · [播放引擎](lib/playback/) 推进讲稿，[动作引擎](lib/action/) 控制板书、聚光灯和测验。朗读功能调用浏览器提供的语音。
- **编辑与导出** · [可视化编辑器](app/edit/) 与课堂共用课件结构，[导出器](lib/export/) 按目标格式生成文件。PDF 导出需要 Chrome 或 Edge。
- **图解与复核** · 在线版用[审核模块](online-study/lesson_review.py) 检查教学内容，用[图形组件](online-study/web/figures.js) 绘制与课题匹配的示意图和推演步骤。

## 运行完整应用

准备 Node.js 22、pnpm 和 Docker Compose。在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
cp .env.example .env
docker compose up -d db
```

确认 `DATABASE_URL` 指向本地 PostgreSQL，Compose 默认映射到 5434 端口。启用模型生成时，在 `.env` 填写 `LLM_BASE_URL`、`LLM_MODEL` 和 `LLM_API_KEY`。扫描件识别可配置 `OCR_SERVICE_URL`，导出 PDF 可指定 `CHROME_PATH`。

运行 `pnpm dev` 后访问 [本地课堂](http://localhost:3000/)。在参考资料库导入文档，生成课程时勾选所需材料。运行 `pnpm test` 检查课件结构、生成和导出逻辑，使用 `pnpm build` 与 `pnpm start` 构建并启动生产服务。

## 许可

MIT License
