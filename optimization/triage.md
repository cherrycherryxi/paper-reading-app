# Triage

Maintained via reviewed weekly planning; prior local/nightly schedule retired.

Last triaged: 2026-10-23 (historical; no current assignment)

## 2026-12-22 reconciliation

- Verified main and feature/agent at 3ba20f5 before remediation; OPT-183 and OPT-184 are in production (4a34057 for OPT-184).
- OPT-185 is not closed by OPT-184. Other historical items need fresh code evidence before selection.
- Next up: none. Old assignment is cancelled; no unattended implementation until a fresh owner-approved item and least-privilege cloud canary.
- Historical rows below are snapshots, not a current task queue.

## 夜间 triage（2026-10-23，Agent1）

**执行轨与对账证据（仓库内）**
- `git log 0366970..HEAD` 只有 6 条 bookkeeping 提交（最新 `fa0a0b8` 2026-10-23 仅改 `.wolf/`；`30bf408`/`05f6b2f` 只改 `optimization/` 与 `.wolf/`）。
- `git diff --stat 0366970 HEAD -- app.js app_server.py chat.js index.html styles.css tests/` 输出为空 → **自 2026-09-06 合入 OPT-183 后应用代码零变更**。
- **本轮新增 done：0 项**；无新 merged PR 可对账（外层「最近 50 个 feature/agent PR」为空，未调用 `gh`）。
- **prod 缺口仍在**：`origin/main` = `63099ea`（9/05），`git merge-base --is-ancestor 0366970 origin/main` 退出码 1 → OPT-183 **仍未到 prod**；`git diff --stat origin/main origin/feature/agent` 中 `app.js` 仍为 9+/−。按 roadmap §5 规则 8，只记「dev done，prod 未生效」。

**当前 Theme 与 signal**
- roadmap 最后修订仍是 2026-09-28（W40），Theme 4「说了就要算数」窗口 9/14–10/11 **已过期**，W41–W43 无新焦点（本文件不修改 roadmap）。
- `signals.md` 最后一条仍为 **8/30**（北极星 8 / 24 / 30），无新用户侧信号 → Theme 4 验收「连续 2 周零次报成功但结果不符」**仍无法判定**；本轮不臆造 signal，只用 Theme 4 既有主题 + 仓库证据排序。

**未完成项评估（21 项，按夜间边界）**

| id | P/复杂度 | 北极星 / Theme | 判定 |
|----|---------|---------------|------|
| OPT-184 | P2 / S | 中强；Theme 4 真话性 | ✅ **本夜指派**（夜间适配：是） |
| OPT-185 | P2 / S | 中；Theme 4 破坏性操作一致性 | 晨间候选：确认框含「影响面文案」的轻度产品表达 |
| OPT-186 | P1 / M | 强；采集主路径生命周期 | 晨间/owner 白天：M 级，roadmap 已改派 |
| OPT-181 | P1 / S | 强；会话脱同步可信 | 晨间：09-04/09-05 两夜空转、09-06 已升级晨间查因，不第 3 次续指 |
| OPT-182 | P1 / S | 中强；流式阅读体验 | 晨间：涉「上翻 vs 自动跟随」UX 取舍 |
| OPT-177 / OPT-179 / OPT-180 | P1 / M | 强；删除回滚 / 409 真话性 / 整表盲写 | 晨间候选（M 级） |
| OPT-178 | P1 / L | 强；后端并发写架构 | 功能轨（L 级需拆分） |
| OPT-032/035/036/044/046/048/050/051/081/089/124/144 | P3 / S·M | 无当前 Theme / signal 贡献 | 维持 parked（13 项） |
| OPT-117 | P3 / L | 原增长钩子，技术路径已证不可行 | 维持 blocked |

## ⚠️ PO 修正（2026-09-28 周一仪式，人工，非 Agent1 产出）— W40 快照，状态已由上方 10-23 段接续

**本文件已停更 22 天（`Last triaged: 2026-09-06`），下面所有段落都是历史快照，不代表当前状态。** 09-28 实测事实：①**夜间三条轨与晨间轨、轮询器自 2026-09-06 起零产出**——`codex-nightly-triage/-implement/-explore.log`、`codex-paper-morning.log` 最后写入均为 9/06，`codex-paper-implement-poll.log` 停在 9/04，`~/.claude/paper-loop/` 最后一份 review 为 `review-2026-09-06.md`；**当前唯一确认存活的轨是周一 07:00 的 product-owner 本轨**。②**W39（9/21）仪式在 fetch 阶段失败**——`codex-product-owner.log`：`LibreSSL SSL_connect: SSL_ERROR_SYSCALL in connection to github.com:443` + 「失败阶段：fetch feature/agent」，roadmap 未改动一行（与 W36/W37 的摘要校验失败**不是同一原因**）。③**主干 14 天零提交**：`origin/feature/agent` = `05f6b2f`（9/14 07:05，W38 仪式自身那一次提交），W38 之后无任何提交。④**prod 未获交付**：`origin/main` = `63099ea`（9/05 19:16），`git diff origin/main origin/feature/agent` 只剩 `app.js` 一处 7+/2-（OPT-183）。

**条目状态修正（只同步执行轨现实，不改变既有判定依据）：**
- **OPT-183**：dev 已 done（PR #140 / `0366970`），但 **prod 未生效**（`git merge-base --is-ancestor 0366970 main` 为否）。已列为 **2026-W40 事项 2（发版）**；按 roadmap §5 规则 8，「已合入 dev」必须与「prod 生效」分开写。
- **OPT-186**：W38 唯一焦点·事项 1 **未落地**（`app.js:4941-4942` 仍早于 `app.js:4954`；`apiFetch` 无超时），原指派轨（夜间）自 09-06 零产出 → **改派 owner 白天**，列为 **2026-W40 唯一焦点·事项 1**。另修正暴露面：每日高频路径是「快速识别」（照片随 `POST /api/quotes/ocr` 服务端落盘，9/27 prod 实测 22 次/日），本项影响「带照片草稿但未走快速识别」的保存路径（同日 `POST /api/upload-image` 1 次）。
- **OPT-184 / OPT-185**：W38 事项 2 **未落地**（`app.js:697` 仍 `syncState().catch(() => {})`；`app.js:6996` 无确认框、`6999` 无条件播报）。**不 park、不降级**，顺延为 **2026-W41 首位候选**。
- **OPT-181 / OPT-182 / OPT-177 / OPT-178 / OPT-179 / OPT-180**：本周（W40）**一律不指派**——它们全部依赖夜间轨或功能轨，两条轨均在停摆；OPT-178/180（整表盲写族，含 E351 补充的 `/api/chat`、`DELETE /api/chat-history`）**明确留功能轨**，不降级塞给夜间。
- **P3 parked/blocked 13 项**（OPT-032/035/036/044/046/048/050/051/081/089/117/124/144）：维持不变。
- **新增无**：本仪式未提拔新 OPT（夜间/晨间轨停摆期无新增 explore 条目；explore 最后写入为 2026-09-06）。

**恢复前提（交 owner 查证，本文件不臆断根因）：**需确认 ① 夜间 job 自 9/07 起未触发的原因（机器夜间休眠未唤醒 / launchd 未加载 / 模型档位 `deepseek-v4-flash[1m]` 失效）；② W39 的 `github.com:443` TLS 失败是否与代理/网络出口有关（历史先例：Clash 出口节点问题曾致隧道绕路）；③ 产品仪式的摘要长度校验（350-600 字）在 W36/W37 连续两次把整次仪式判失败，阈值与降级策略需一并复核。**在轨道真正产出提交之前，任何指派都不算产能**（roadmap §5 规则 7）。

## ⚠️ PO 修正（2026-09-14 周一仪式，人工，非 Agent1 产出）— 已归档，见上方 09-28 块

**本文件已停更 8 天，其「Next up」段不再代表当前状态。** 事实：`codex-nightly-triage.log` / `-implement.log` / `-explore.log` 最后写入均为 2026-09-06，`codex-paper-morning.log` 停在 9/06 07:13，`codex-weekly-report.log` 停在 8/30；`origin/feature/agent` 今日 07:00 从 GitHub 重新 fetch 后仍为 `e705103`（9/06 07:08），主干 8 天零提交，日志中可见 `[claude-code:unrecognized_model] {"model":"deepseek-v4-flash[1m]"}`。因此下面「指派 OPT-183」「本夜指派」「预算状态 09-06」均为**历史快照**，不是本周待办。

**受此影响的条目状态修正（不改变 backlog/triage 的既有判定依据，只同步执行轨现实）：**
- **OPT-183**：已在 9/06 由 PR #140 / `0366970` 合入，**done**（下方的「本夜指派」段已完成其使命，保留作追溯）。
- **OPT-181 / OPT-182**：triage 于 9/06 已把 OPT-181 升级为「07:00 晨间查因」，但晨间轨自 9/06 起同样停摆，**该升级从未被执行**。二者**本周（2026-W38）不再指派**，维持 triaged，待自动化轨恢复后再评估——在一条空转的轨上继续指派只会重复「指派 ≠ 落盘」（已写入 roadmap §5 规则 7）。
- **OPT-184 / OPT-185**：已由 PO 仪式（9/14）从 `new` 提为 `triaged`，列为 2026-W38 事项 2（见 roadmap §2 短期节）。
- **OPT-177 / OPT-178 / OPT-179 / OPT-180**：判定不变（留功能轨/晨间候选卡），本周不做。
- **P3 parked/blocked 13 项**（OPT-032/035/036/044/046/048/050/051/081/089/117/124/144）：维持不变。新增 OPT-186（P1/M，本周焦点，夜间执行）。

**恢复前提（交晨间轨与 owner 查证，本文件不臆断根因）：**需确认 9/07 起夜间 job 未触发的原因（机器夜间休眠未唤醒 / launchd 未加载 / 模型档位 `deepseek-v4-flash[1m]` 失效）并恢复；同时产品仪式的摘要长度校验（350-600 字）在 W36/W37 连续两次把整次仪式判失败，阈值与降级策略需一并复核。

## Next up（2026-10-23）

**状态：预算 0/8（外层统计最近 7 天 `auto/` PR = 0，证据可用，非 UNKNOWN）；本夜指派 1 项 OPT-184（P2/S）。**

**指派：OPT-184 — 摘抄自定义标签「删除」报成功但落库失败/冲突被吞（P2 / S）**
- **夜间适配：是** —— S 级、验收边界客观（`syncState` reject / `state_conflict` 时删除不得播「已移出」、被删标签不得静默复活）、属明确的正确性/真话性缺口、无需 owner 产品/设计判断；不涉信息架构、导航、主页重构或视觉方案，也不需要在多种体验之间取舍。
- 理由（定向复核当前树）：`saveCustomQuoteTags`（`app.js:692-698`）仍以 `syncState().catch(() => {})`（`app.js:697`）吞掉落库失败；删除 handler（`app.js:6992-6999`）先调 `saveCustomQuoteTags(...)`（`6996`，无 await）再无条件 `showToast('已把「tag」移出推荐…')`（`6999`），无回滚；`tests/frontend/quote-tag-manage.test.js` 只覆盖列表渲染与删除生效，无失败/409 回归。
- 关键文件：`app.js:692-698, 6986-6999, 1240-1249`；`tests/frontend/`（扩展 `quote-tag-manage.test.js` 或新增回归）。
- signal/Theme：Theme 4「说了就要算数」的真话性缺口；**无 8/30 之后的新 signal**，用户侧支撑来自 backlog 已记录的 prod 实测（`customQuoteTags` 25 个、其中 7 个已打到 3 张以上卡片）。northstar：中强（活跃积累面上「删除」的可信度）。
- 范围纪律：只做 OPT-184 的真话性半段；**不并入 OPT-185 的确认框**（含影响面文案，留晨间候选），不顺手重构标签管理 UI。
- 数据安全提示（roadmap §5.2）：本项改 state 写入语义，必须带前端回归测试。

**07:00 晨间候选卡（不在夜间范围）**
- **OPT-185**（P2/S）：删除确认 + 影响面文案——轻度产品表达判断，与 OPT-184 同族但可随后单独收口。
- **OPT-186**（P1/M）：上传生命周期反转——M 级，roadmap 已改派 owner 白天。
- **OPT-181**（P1/S）：401 teardown 正确性清晰，但 09-04/09-05 两夜空转、09-06 已升级晨间查因，本夜不第 3 次续指。
- **OPT-182**（P1/S）：涉「上翻 vs 自动跟随」UX 取舍。
- **OPT-177 / OPT-179 / OPT-180**（M）、**OPT-178**（L）：晨间/功能轨。

**执行轨风险提示**：本项仍投给夜间 implement 轨，而仓库证据显示该轨自 2026-09-06 起零功能提交、近 7 天 `auto/` PR = 0（roadmap §5 规则 7）。若本夜仍无实现 commit，应按「轨未恢复」处理，**不得**把 OPT-184 记为完成或半完成。

**预算**：上限 8，本夜使用 1（OPT-184），剩余 7。未达上限，但未为填满预算追加指派。

### 已归档（2026-09-06 夜间快照，已被 10-23 段取代）

**状态：指派 1 项（OPT-183，夜间 S 适配）。OPT-181 连续多夜空转，按 09-05 注记升级 07:00 晨间查因，本夜不再第 3 次夜间续指。OPT-182（P1/S）涉「上翻 vs 自动跟随」UX 取舍，留 07:00 晨间候选卡。其余 P1 M/L 项与 P3 parked 不变。**

本夜核验所有未完成 backlog 项后，夜间接力项（OPT-181）已连续三夜（09-04/09-05/09-06）无实现 commit——它不再是「可指望今晚落盘的 S 项」而是「需晨间查因的卡壳项」，故按 09-05 注记升级而非续指。未完成项中唯一**新见、S 级、纯正确性、无 owner 产品/设计判断**的合格夜间候选是 **OPT-183**（E340 09-05 提拔，`status: new` 首见），本夜指派它；不为填满预算追加指派其余 M/L 项。

**指派：OPT-183 — addQuote 图片上传失败提示被成功 toast 覆盖，用户对照片未保存毫不知情（P2 / S）**
- **夜间适配：是** —— S 级、验收边界清楚（图片上传失败→最终可见 toast 反映「图没存上、已先存文字」而非单纯「已保存」）、属明确的正确性/真话性缺口、无 owner 产品/设计判断（「先存文字」设计意图已在代码内层 catch 存在，只修 toast 不被覆盖），夜间轨可独立完成。
- 理由（本夜定向复核 `app.js:4951-4970`）：内层 `try/catch` 图片上传失败 `4962 showToast("图片上传失败，先保存文字")`，随后同一流转 `4964 await syncState()` + `4970 showToast(existingId ? "摘抄已更新" : "摘抄卡片已保存")` **无条件覆盖**失败提示；`showToast` 单例替换、`syncState` 通常 <2.2s 生命周期，用户最终只见「摘抄卡片已保存」而新卡 `imageUrl` 恒 `""`（`4928`；编辑分支 `4955-4959` 未执行），照片被静默丢弃、无残留提示。设计意图（catch 内想告知「图没存上、先存文字」）被随后的成功 toast 吞掉，属实现遗漏而非设计取舍；与 OPT-179（409 冲突误报）机制不同（上传失败非冲突），不重复。
- 关键文件：`app.js:4961-4970`；`tests/frontend/`（图片上传失败 toast 回归）。signal/Theme：Theme 3「积累可信」采集主路径（拍照摘抄）上的静默信息失真——照片是本 app 的采集本体，误报成功直接削弱可信度；northstar 中强。
- 验收：前端回归断言图片上传失败时最终可见 toast 含「图片上传失败」语义（或改为「摘抄已保存（图片上传失败，可编辑补图）」），用户可感知照片未存；图片上传成功路径 toast 不受影响。

**OPT-181 升级注记（不再夜间续指）：** 09-04 triage 指派、09-05 triage 续指并立规则「若再空转一夜应升级给 07:00 晨间查因」。截至本夜 git 全量 refs 复核，09-05 夜 implement **仍未产生任何实现 commit**（`git log --all` 自 09-04 无 OPT-181/会话过期/401 改动）。已连空转三夜 → 本夜升级给 07:00 晨间查因（查为何 09-04/09-05 指派未落盘：是 implement 未接单、scope 卡壳还是阻塞待判），**不改** `status` 为 done、**不**本夜第 3 次指派。

**本夜候选取舍（OPT-182，**不**指派）：** P1/S 但涉「上翻 vs 自动跟随」的 UX 取舍边界（09-05 已如此判定），且 OPT-181 空转说明「指派 ≠ 必落盘」；OPT-182 本身正确性判断清晰，但为避免再次出现「指派后空转」与 UX 边界不清，留 07:00 晨间候选卡，紧接 OPT-181 晨间处置后由 owner/晨间轨定夺。

**夜间适配否决（其余未完成项，2026-09-06 复评）：**
- OPT-177（P1/M）：deleteQuote/deleteSession 失败不回滚。M 级，涉删除失败回滚的数据安全语义与联带清理范围 → 留晨间候选卡。
- OPT-178（P1/L）：服务端 OCR 写路径绕过乐观锁整表写 state。L 级，后端并发写架构取舍 → 留功能轨。
- OPT-179（P1/M）：state_conflict 时摘抄/书/记录仍播报成功。M 级，需统一多路调用方（含 E326 scope note 补充的 `saveBookEdit`/`deleteBook`）→ 留晨间候选卡。
- OPT-180（P1/M）：`/api/chat/stream` 长 LLM 流式期间持整份 state 快照、结束后整表盲写回。与 OPT-178 同族，M 级后端并发写架构取舍 → 留功能轨，与 OPT-178 一并收口。
- P3 parked/blocked 13 项（OPT-032/035/036/044/046/048/050/051/081/089/117/124/144）维持不变，见未完成项重评。

**预算状态（2026-09-06）：** 外层一次性统计最近 7 天 `auto/` PR 数为 **1**，上限 **8**，剩余 7 个预算位，未达上限（证据可用，非 UNKNOWN）。本夜指派 OPT-183（1 个 auto PR 预算位，1→2），不调用 `gh` 或 GitHub API。

**本次对账（2026-09-06）：**
- **新增 done 0 项**：上次 triage（09-05）以来 git 全量提交中唯一功能 commit 为 `a8dfc05`「fix(app): 摘抄标签推荐按书过滤 + 新增自定义标签管理删除入口」——rg 定向核对 backlog 无对应 OPT（owner 直接改进，非 OPT，同 `da4bbff` kimi 修复先例），无需对账。窗口内无已合并 feature/agent PR 可对账。
- **新增 backlog 项 1 条（09-05 explore E340 提拔，上次 triage 后到达）**：OPT-183（addQuote 图片上传失败 toast 覆盖）——已纳入本夜判定并**指派**。
- **续查**：OPT-181 09-04/09-05 已指派但无实现 commit（git 全量 refs 复核，09-05 夜仍无）→ 升级 07:00 晨间查因，本夜不续指。
- **当前 Theme 复评（2026-09-06，Theme 3「积累可信」8/10–9/06 期末）**：新见 OPT-183 落在采集主路径静默信息失真（误报「已保存」+ 照片丢失），northstar 中强、与 Theme 3 直接对齐；北极星最近实测 8/30 = 8 / 24 / 30，不改变既有 P1 M/L 取舍。

**未完成项逐项重评（维持 parked/blocked）：** P3/S 为 OPT-032、035、036、044、046、048、050、051、089、124、144；P3/M 为 OPT-081；P3/L blocked 为 OPT-117。以上 13 项均缺当前 Theme / 真实 signal 的合理北极星贡献，维持 parked/blocked，不因预算尚有空间而填充指派。

## Prioritized backlog

| id | title | priority | complexity | status | notes |
|----|-------|----------|------------|--------|-------|
| OPT-175 | 注销账号用原生 `window.prompt` 二次确认，iOS Safari 不支持 → iPhone 上永远无法注销 | **P1** | S | **done** | ✅ PR #138 / `6874095` 已合入 [2026-09-01]；`showConfirmDialog` 加可选 `inputConfig` 文本输入槽，`deleteAccount` 弃用 `window.prompt`，前端回归断言不再用 prompt 且输入值透传 `onConfirm` |
| OPT-176 | 关联目标摘抄检索被单本书挤占，跨书匹配无法浮现 | **P1** | M | **done** | ✅ PR #139 / `633a3a0` 已合入 [2026-09-03]；`filteredQuotes()` 按 `bookId` 分组书间轮流各取一条，命中多书时每本匹配书都会浮现 |
| OPT-177 | deleteQuote/deleteSession 失败不回滚，与 deleteConnection 语义不一致 | **P1** | M | **triaged** | 🔜 晨间候选 [2026-09-01]：M 级且涉删除失败回滚数据安全语义；不合夜间 S 边界，留 07:00 候选卡 |
| OPT-179 | 摘抄/书/记录保存与删除在 state_conflict 时仍播报成功，本地编辑被覆盖且无提示 | **P1** | M | **triaged** | 🔜 晨间候选 [2026-09-02]：M 级，属 Theme 3 误报成功缺口，有 OPT-169 关联先例；不合夜间 S 边界，留 07:00 候选卡 |
| OPT-178 | 服务端 OCR 写路径绕过乐观锁整表写 state，与用户并发编辑静默互踩 | **P1** | L | **triaged** | 🔜 晨间/功能轨 [2026-09-02]：L 级需拆分（局部字段只写 / 冲突让出 / 版本比对），后端并发写架构取舍；不合夜间 S 边界，留功能轨 |
| OPT-180 | 探讨 /api/chat/stream 长 LLM 流式期间持整份 state 快照，结束后无条件整表写回，静默覆盖并发编辑 | **P1** | M | **triaged** | 🆕 [2026-09-04]：E329 提拔 new→triaged。与 OPT-178 同族的另一条整表盲写路径（`app_server.py:6076,6123,6217,986-995`）；M 级后端并发写架构取舍 → 不合夜间 S 边界，留功能轨，与 OPT-178 一并收口 |
| OPT-181 | 会话过期 401 只清 token 不清 UI，真实私有数据停在「已同步」假象上静默脱同步 | **P1** | S | **triaged** | 🔜 曾指派夜间 [09-04→09-05 续指]，09-05 夜仍无实现 commit → **2026-09-06 升级 07:00 晨间查因**，不再夜间第 3 次指派 |
| OPT-182 | chat 流式逐 token 无条件 `scrollToBottom()`，击溃上翻阅读与「回到底部」逃生口 | **P1** | S | **triaged** | 🆕 [2026-09-05]：E336 提拔 new→triaged，S 级候补夜间；涉「上翻 vs 自动跟随」UX 取舍 → 留 07:00 晨间候选卡，不指派 |
| OPT-183 | addQuote 图片上传失败提示被成功 toast 覆盖，用户对照片未保存毫不知情 | P2 | S | **done** | ✅ PR #140 / `0366970` 已合入 [2026-09-06]：引入 `imageUploadFailed` 标志，图片上传失败时最终 toast 改为「…图片上传失败可补图」；前端回归 3 用例全绿。⚠️ **[2026-10-23] prod 未生效**：`origin/main` = `63099ea`，`0366970` 非其祖先（roadmap §5 规则 8） |
| OPT-184 | 摘抄标签「删除」报成功但落库失败/冲突被吞，删除其实没生效 | P2 | S | **triaged** | 👉 **2026-10-23 夜间指派**（夜间适配：是）；当前树 `app.js:697` 仍 `syncState().catch(()=>{})`、`app.js:6999` 无条件播「已移出」，`tests/frontend/` 无失败/409 回归 |
| OPT-185 | 标签「删除」单击即永久移出全局库，无确认/无影响面提示 | P2 | S | **triaged** | 🔜 2026-10-23 晨间候选：含影响面文案的产品表达判断，与 OPT-184 同族但不并入夜间；当前树 `app.js:6992-6999` 仍无 `showConfirmDialog` |
| OPT-186 | addQuote 上传落定前关弹窗 + 销毁照片草稿，挂起/超时无出路 | **P1** | M | **triaged** | 🔜 2026-10-23 晨间/owner 白天：M 级生命周期重构；当前树 `app.js:4941-4942` 仍早于 `4954`，`apiFetch` 仍无超时 |
| OPT-174 | “阅读动力”只统计手工记录，记录页下线后真实阅读会被误报为 0 | **P1** | M | **done** | ✅ PR #137 / `a69a67b` + `37b92d9` 已合入 [2026-08-29]；无 session 分钟时切活跃天数/新增摘抄口径，卡片与分享图同步 |
| OPT-171 | 畸形关联字段可穿过 state 归一化并拖垮整个关联页 | **P1** | S | **done** | ✅ PR #136 / `93ed07b` 已合入 [2026-08-29]；两端清洗、渲染防御与畸形数据回归已落地 |
| OPT-173 | 摘抄页的摘抄与笔记封面差异不够直观 | **P1** | M | **done** | ✅ PR #135 / `fe6173c` 已合入 [2026-08-28]；直白标签、独立版式与源码回归已落地 |
| OPT-172 | 关联摘抄支持跨书多词检索与目标书范围 | **P1** | M | **done** | ✅ `783a4bf` 已落地 [2026-08-26]；多词召回、跨书排序、范围与清除误选测试在树中 |
| OPT-170 | 关联普通保存失败后未回滚本地变更 | **P1** | S | **done** | ✅ `783a4bf` 已落地 [2026-08-26]；增删改普通失败快照回滚测试在树中 |
| OPT-169 | 关联写入遇到状态冲突仍播报保存/删除成功 | **P1** | S | **done** | ✅ PR #134 / `7504173` 已合入 [2026-08-25]；结构化冲突结果与关联增删改 409 回归已落地 |
| OPT-167 | 深度共读结果内部结构未校验，畸形建议会令整次任务失败 | **P1** | S | **done** | ✅ PR #131 / `fa76724` 已合入 [2026-08-24]；畸形建议过滤、warning 与合法建议审批状态回归已落地 |
| OPT-168 | 深度共读跨书切换只更新标题，旧书结果与历史残留在新上下文 | **P1** | S | **done** | ✅ PR #133 / `46ce38b` 已合入 [2026-08-25]；跨上下文清理、revision 隔离与控件复位回归已落地 |
| OPT-166 | 深度共读无效证据被剔除后仍保留失去支撑的研究结论 | **P1** | S | **done** | ✅ PR #130 / `cf1f9b6` 已合入 [2026-08-23]；全部无效时降级，部分有效与原本无证据边界测试已落地 |
| OPT-164 | 深度共读摘抄检索支持所属书名与作者 | **P1** | S | **done** | ✅ PR #129 / `b33d3af` 已合入 [2026-08-22]；书名、作者检索与用户隔离契约测试已落地 |
| OPT-165 | 深度共读关联工具返回两端实体摘要 | **P1** | S | **done** | ✅ PR #132 / `31dee7b` 已合入 [2026-08-24]；两端实体摘要、字段白名单、孤儿关联过滤测试已落地 |
| OPT-162 | 深度共读时间线丢失起止页与已读页数 | **P1** | S | **done** | ✅ PR #128 / `644b5dc` 已合入 [2026-08-21]；真实页码字段与用户隔离契约测试已落地 |
| OPT-163 | 深度共读摘抄丢失“我的理解”且无法按其检索 | **P1** | S | **done** | ✅ PR #127 / `e13f25d` 已合入 [2026-08-21]；Gateway 返回并检索 `reflection`，用户隔离契约测试已落地 |
| OPT-159 | 深度共读启动异常遗留永久 CREATED 任务 | P2 | S | **done** | ✅ PR #124 / `c0e9b2a` 已合入 [2026-08-17]；启动失败写 FAILED + API 回归 |
| OPT-160 | 取消深度共读后 runner 仍执行并可创建隐藏 action | **P1** | M | **done** | ✅ PR #125 / `a086b9e` 已合入 [2026-08-17]；取消中断、事务串行化与竞态测试已落地 |
| OPT-161 | 服务重启后深度共读永久停在 CREATED/RUNNING | **P1** | S | **done** | ✅ PR #126 / `ad85cd5` 已合入 [2026-08-18]；启动恢复、失败事件、幂等与终态保护测试已落地 |
| OPT-151 | 数据备份恢复丢弃长期记忆与自定义摘抄标签 | **P1** | S | **done** | ✅ PR #112 / `2a67328` 已合入 [2026-08-10] |
| OPT-153 | 快速识别误删一行后无法撤销 | **P1** | S | **done** | ✅ PR #113 / `e7e108c`；撤销与全删恢复测试已在树中 |
| OPT-154 | 快速识别核对时双击页面放大 | P2 | S | **done** | ✅ PR #114 / `6ec326b`；局部 manipulation 约束与测试已在树中 |
| OPT-152 | 长期记忆新内容被 8 条上限截断 | **P1** | S | **done** | ✅ PR #116 / `a1d08b0` 已合入 [2026-08-11]；按上下文优先级与更新时间选取，9+ 条回归测试已落地 |
| OPT-155 | Agent 标签确认卡 DOM 注入 | P2 | S | **done** | ✅ PR #117 / `d2e3832` 已合入 [2026-08-11]；tag HTML 转义与恶意标签回归测试已落地 |
| OPT-156 | 忽略 Agent 建议失败仍显示成功 | P2 | S | **done** | ✅ PR #119 / `e14f0ac` 已合入 [2026-08-12]；失败保留确认卡并可重试，前端回归测试通过 |
| OPT-150 | 无 session 时书卡忽略摘抄页码，已有阅读痕迹仍显示 0 页 | P1 | S | **done** | ✅ PR #111 / `8af9b8b` 已合入 [2026-08-09]；显示层回退与边界测试已落地 |
| OPT-148 | 面向用户的显式阅读长期记忆 | P1 | M | **done** | ✅ PR #110 / `f58b01b` 已合入 [2026-08-08]；confirmed memories 可管理并按上下文注入 |
| OPT-149 | 清空探讨失败时本地界面仍被清空 | P2 | S | **done** | ✅ PR #109 / `cb8de66` 已合入 [2026-08-07]；失败保留历史，成功才重置 |
| OPT-145 | 书单约 50 个标签全部塞入无滚动提示的横滑条，筛选入口不可发现 | P1 | M | **done** | ✅ PR #106 / `9977757` 已合入 [2026-08-05]；更多标签可搜索面板与筛选闭环已实现 |
| OPT-146 | 书卡状态/评分/计数/进度/标签信息层级过密 | P3 | M | **done** | ✅ PR #107 / `ce56b70` 已合入 [2026-08-05]；默认精简、详情保留完整信息 |
| OPT-157 | “我的”主页前置长期记忆与快速导入入口 | **P1** | M | **done** | ✅ PR #122 / `3bdf431` 已合入 [2026-08-14]；后续 `35f9e99` 完成主页形态与测试 |
| OPT-158 | 摘抄卡片拍摄原图封面与 owner 偏好冲突 | **P1** | M | **done** | ✅ PR #123 / `be2d512` 已合入 [2026-08-15]；列表轻量封面、详情保留原图，回归测试已在树中 |
| OPT-142 | 关联弹窗 filteredQuotes() 不搜摘抄 tags：按标签找目标摘抄失败 | P3 | S | **done** | ✅ PR #120 / `14a2a1d` 已合入 [2026-08-13]；标签/我的理解检索回归已在树中 |
| OPT-144 | 聊天压缩阈值 10 可能过低 | P3 | S | triaged | parked：缺少上下文遗忘日志或用户反馈 |
| OPT-147 | renderBooks 最终渲染全部书卡，未来规模可能变慢 | P3 | M | **done** | ✅ PR #121 / `778d9fa` 已合入 [2026-08-13]；首屏 24 张 + 加载更多测试已在树中 |
| OPT-124 | _run_gc() 不包含 model_logs 等观测表 | P3 | S | triaged | parked：磁盘卫生，无用户 signal |
| OPT-081 | Organize/Candidates 批量采集路径沉睡 | P3 | M | triaged | parked：无人要求，缺北极星贡献 |
| OPT-050 | deleteQuote() 漏清理 chatHistories/chatContexts | P3 | S | triaged | parked：state hygiene，无 Theme 2 直接贡献 |
| OPT-089 | clearSampleData 不清理 chatHistories/chatContexts | P3 | S | triaged | parked：Theme B0 休眠，无失败 signal |
| OPT-051 | 添加 Web App Manifest | P3 | S | triaged | parked：当前 owner 场景无直接价值 |
| OPT-048 | chatMessages 缺 role=log live region | P3 | S | triaged | parked：无当前 a11y signal |
| OPT-046 | Tab 导航缺 ARIA role/aria-selected | P3 | S | triaged | parked：无当前 a11y signal |
| OPT-036 | summarize_metrics() 全量历史扫描 | P3 | S | triaged | parked：内部运营工具 |
| OPT-035 | TraceManager 时间戳统一 UTC | P3 | S | triaged | parked：内部观测字段 |
| OPT-032 | _run_gc() 缺 WAL checkpoint | P3 | S | triaged | parked：磁盘卫生 |
| OPT-044 | payments 表时间戳 UTC 修复 | P3 | S | triaged | parked：billing 冻结 |
| OPT-117 | 豆瓣 ID 一键生成阅读偏好画像 | P3 | L | blocked | 服务端代抓不可行，等待新证据 |

## Recently reconciled done

**2026-10-23 对账：新增 done 0 项**（`0366970..HEAD` 无应用代码变更，外层最近 50 个 feature/agent PR 为空）；无 merged 项需要从 backlog/triage 同步为 done。

OPT-176（PR #139 / 633a3a0，[2026-09-03]）、OPT-174、OPT-173、OPT-172、OPT-170、OPT-169、OPT-168、OPT-165、OPT-166、OPT-164、OPT-162、OPT-163、OPT-161、OPT-160、OPT-159、OPT-158、OPT-157、OPT-147、OPT-142、OPT-156、OPT-155、OPT-152、OPT-154、OPT-153、OPT-151、OPT-150、OPT-148、OPT-149、OPT-067、OPT-125、OPT-141、OPT-138、OPT-143、OPT-136、OPT-120、OPT-102、OPT-135、OPT-137、OPT-139、OPT-140、OPT-133、OPT-038、OPT-134、OPT-072、OPT-131、OPT-132、OPT-129、OPT-130、OPT-126、OPT-077、OPT-127、OPT-094、OPT-123、OPT-128、OPT-070、OPT-071、OPT-109、OPT-095、OPT-073、OPT-121、OPT-122、OPT-093、OPT-082、OPT-060 已完成。

## Legend

- priority: P0 (do first) / P1 / P2 / P3 (parked — no current northstar contribution)
- complexity: S (small, <1 PR) / M (medium) / L (large, should be split)
- status: new / triaged / in-progress / done / blocked
