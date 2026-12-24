# Fengzi 课堂和作文 · 轻量在线版

当前版本请先阅读 [图解课堂与逐页审核](图解课堂.md)。历史版本的课堂调用次数、输出上限和回退方式以新文档为准。
- [fengzi5422/AI_course_openmaic_lite](https://github.com/fengzi5422/AI_course_openmaic_lite/tree/092ad6bc39b1131b569cacd4f94ebd7e9eea3c58)，核验版本 092ad6bc39b1131b569cacd4f94ebd7e9eea3c58
- [fengzi5422/ai_score](https://github.com/fengzi5422/ai_score/tree/a3cf3d02e7f577b2d385602711a86d658614800c)，核验版本 a3cf3d02e7f577b2d385602711a86d658614800c

课堂复用原项目的课程数据结构、归一化、布局和 HTML 导出，作文复用原项目提示词及输入校验。针对 2 核、1.7 GiB 的共享主机，改用同一受限 Python 服务及两套独立浏览器界面，隔离知源数据库和账号。

## 2026-12-21 发布

从 [互动课堂](http://123.57.92.56:8000/classroom/) 输入主题、对象和目标，生成课件，逐页查看和朗读，作答测验后下载 HTML。从 [作文评分](http://123.57.92.56:8000/essay/) 输入题目和 50 至 4000 字正文，查看四维 60 分制报告、纠错和改写建议，下载 TXT。朗读取决于设备的语音能力。在线版不包含原工程的完整编辑器、文件导入和账号历史功能。

两条路径使用相同的 sensenova-6.8-flash-lite 模型和知源的调用凭证副本。浏览器到网关目前为 HTTP，请仅用非敏感的教学材料。服务通过 HTTPS 将输入发给模型，不在应用保存课文、作文或模型答复。日志记录类别、序号、状态和耗时。用户需自行保存下载结果。

## 本机运行

- 宿主机需具备现有代理及其共享套接字目录、已缓存的 Compose 所列镜像和 projects-preview 的 Python 3.11 依赖。操作前检查 UID/GID、容器镜像和本机路径。只有首次安装才用下面第一段。私有配置源为知源的环境文件，安装脚本仅复制三个模型字段，目录已存在会拒绝覆盖。
- 不发布新端口。网关仅开放两套页面、静态脚本及样式和生成接口。不要把私有运行目录放入站点或 Git。轮换模型密钥时同步更新 private/model.json 的 key，保留 0600 权限。每次调用重新读取。

```bash
cd /home/zz/cs/Fengzi-cloud/study
npm ci
npm run build
python3 ops/provision.py
base="$HOME/.local/share/fengzi-study"
cp -R dist/. "$base/app/dist/"
docker compose -f "$base/compose.yaml" up -d --wait study
python3 ops/gateway.py add
```

日常操作在同一目录执行。仅在维护本服务时启停 study。单工作进程、并发 1、CPU 上限 0.35 核，内存上限 128 MiB。每个 IP 十分钟最多 6 次，重启清空该窗口。两个功能每日共 60 次上游请求，失败也消耗额度。北京时间 08:00 计数跨日，state/usage.json 持久化。生成时限 85 秒。容器日志滚动保留两份，每份最多 3 MiB。上游账号总配额仍与其他应用共用。

```bash
base="$HOME/.local/share/fengzi-study"
docker compose -f "$base/compose.yaml" ps
docker compose -f "$base/compose.yaml" logs --tail 20 study
curl --unix-socket "$HOME/projects/zhiyuan/shared/study/api.sock" http://localhost/health
docker exec -i fengzi-study-study-1 python -c 'import sys,unittest;exec(sys.stdin.read());unittest.main(verbosity=2)' < tests/test_app.py
```

## 验收与回退

4 个后端用例通过。套接字实测生成树影估高课堂及作文评语。公网地址经 Chromium 提交二进制换算主题和《雨停之后》，两个请求均返回 200。测验、HTML 与 TXT 下载以及 1366 和 375 像素布局均通过。证据保存在 ../evidence/study/live 及同级日志。需再次验收时准备 Chromium、puppeteer-core 和 @fontsource-variable/noto-sans-sc，再设置 TEST_TOOLS 和 CHROME_BIN，运行 node ops/experience.mjs http://123.57.92.56:8000/ /tmp/study-check。每次会调用两次付费模型。

仅回退在线学习时，先将作品集切回隐藏两项入口的版本，再卸载学习路由和停止该服务。网关脚本先校验候选配置，备份至 ~/backups/fengzi-study，保留绑定挂载 inode 并平滑重载，入口回归失败自动恢复。勿重启知源或关闭共享代理。

```bash
cd /home/zz/cs/Fengzi-cloud/source
python3 ops/release.py 20261221-93f434c
cd ../study
python3 ops/gateway.py remove
docker compose -f ~/.local/share/fengzi-study/compose.yaml stop study
```

恢复时运行 docker compose -f ~/.local/share/fengzi-study/compose.yaml up -d --wait study，随后 python3 ops/gateway.py add，最后从作品集 source 目录运行 python3 ops/release.py 并传入最新已验收的版本目录名。

## 学习空间升级 · 2026-12-21

入口为 [学习空间](http://123.57.92.56:8000/study/)，两个原链接保持可用。课堂按一条主问题生成七个教学环节，另有封面、独立练习和答案，共十页。四套模板由 Canvas 绘制，文字与插图分层，支持在线放大演示、可编辑 HTML 和 PPTX 下载。PPTX 每页都带备注，导出依赖在本机浏览器按需加载。示范课和高中作文可以免费查看，点击提交才调用模型。评分按换行定位原句，找不到的批注隐藏，段落改写从原文读取对应段落。四项分数由服务端相加，满分 60 分，仅供练习。

旧版生成时限、格式及测试脚本由本节替代。生成仍是一次调用，输出上限 3500 tokens，服务端时限 135 秒，网关读取时限 145 秒。保留原有配额和资源限制。升级前在 study 运行 npm ci 和 npm run build。已有服务使用 python3 ops/release.py install 版本备份名 保存原应用并更新单个学习容器。首轮从 ce9949c 升级另执行 python3 ops/gateway.py upgrade，按旧版路由整段精确匹配，后续仅更改应用时无需更新代理。仅回退本轮时先恢复网站目录，执行 python3 ops/gateway.py revert，再执行 python3 ops/release.py restore beforeStudio。新装直接走 provision.py 和 gateway.py add。原版程序和部署凭据分离，备份不含私有模型配置。

验证使用 ops/studio.mjs 取代 ops/experience.mjs。测试前设置 TEST_TOOLS 和 CHROME_BIN，参数依次为站点根地址和新建的输出目录。默认检查静态课例、四套模板、答题、两个导出和高中作文。LIVE=1 会消耗两次模型调用并保存合成练习结果。六项后端测试与 1440、375 像素预览通过，逐页验证 PPTX 可编辑文字、插图关系和备注节点。

复测发现模型可能混淆正确选项编号与解析。生成接口现要求输出答案文本和干扰项，服务端打乱选项并按答案内容定位。引入环节以预测问题开场，避免提前公布计算结果。校订本页可更改标题、要点、备注、题目与答案，更新后可重新下载文件。编辑内容不存服务器。评分输出可兼容分段点评与字符串形式段号，仍核对分数范围和原文位置。应用日志仅显示异常类别和程序行号。初次评分失败的原始响应未留存，无法确定当时具体哪个字段偏离格式。修订后公开样文取得 50/60，四条评分依据、两处批注与第五段原文核验通过。分数仅供参考。

### 在线验收与复核

在浏览器测试参数前设置 PUBLISH=1，会覆盖作品集分类、中心路由、四风格下载、网页版校订、测验改答和导出检查。另设 LIVE=1 可验证一次新推理。浏览器测试都使用全新的空输出目录。使用 python-pptx 1.0.2 运行 python3 ops/verify_pptx.py 输出目录，可独立读回逐页备注、编辑文字并在内存中保存和重新打开。不要把本地测试依赖装入学习服务容器。

2026-12-21 复核结果见 ../evidence/learning。公开学习服务采用 39693e1 的代码。课堂平均分重算为 76 和 66，迁移题总命中率为 55% 和 50%，另一道测验为 62 降到 61。四套教学样例、校订验证件和实时生成件均通过十页结构、备注和编辑重开测试。浏览器在服务器端运行，未在微软桌面 PowerPoint 或手机真机逐页测试。新生成内容仍需教学者自行核查。测试包含少量未通过的早期版本记录，交付使用 exports、check2/essay.json 及最新发布页面。
