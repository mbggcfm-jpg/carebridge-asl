# CareBridge ASL — 提交包（2026-12-19 核对官方规则后整理）

官方页：https://www.sign-speak.com/hackathon
官方规则：https://www.sign-speak.com/hackathon/rules
截止：2026-12-31 23:59 ET（美东）= 2027-01-01 12:59 Asia/Shanghai / Asia/Singapore。主办方时钟为准。
评审：2027-01-01 至 2027-01-05；结果约 2027-01-06 CES 宣布。
奖金：$5,000 / $1,500 / $1,000，共 $7,500。
资格：18+；排除巴西、克里米亚、古巴、伊朗、朝鲜、俄罗斯居民。新加坡不在排除名单。报名国家按用户指示填 Singapore。
提交后不可编辑、不可重交（规则 §5），只能在主办方允许时修坏链/删不当内容。

## 表单字段（逐项可粘贴；带字数上限的已控制在 1000 字符内）

### Your name / Email / Team name / Collaborators
- 姓名、邮箱：用报名时同一邮箱（额度按报名邮箱首次登录 API 门户发放）。
- Team name：可留空（单人）或填团队名；Collaborators 留空或逐行姓名+邮箱。

### Project name
CareBridge ASL

### Short description
Two-way clinic-counter communication: a Deaf patient signs and staff hear it; staff speak and the patient sees a signing avatar with captions — with emergency phrases, offline allergy/symptom cards, and a teach-back check so "understood" is confirmed, not assumed.

### What problem does it solve, and who is it for? (≤1000)
Deaf and hard-of-hearing patients face check-in, triage and discharge before an interpreter arrives: passed notes, lip-reading guesses, relatives pressed into interpreting. The details that get lost — allergies, pain level, medication instructions — are the ones that cause harm. CareBridge ASL covers those minutes at the clinic counter. The patient signs to the camera; staff see large captions and hear the translation spoken aloud, with interim captions streaming while they sign. Staff speak or type; the patient sees a signing avatar with captions that are always on. A safety layer surrounds that core: one-tap emergency phrases spoken aloud and shown full-screen, offline symptom/allergy cards (no network, no API cost), a 0-10 pain scale, and a teach-back check that records whether the patient actually confirmed understanding. The visit ends with a printable on-device summary, and the transcript is wiped. It supports — never replaces — qualified ASL interpreters.

### Which parts are new? (≤1000)
Everything is new, built during the Submission Period for this hackathon: the two-way clinic workflow (patient signs to captions+voice, staff speak/type to signing avatar+captions), the Sign-Speak API integration across all five endpoints with selectable IRIS 5 models and background-job polling, the safety layer (one-tap emergency phrases, offline symptom/allergy cards, 0-10 pain scale, teach-back confirmation log), the printable on-device visit summary with end-of-visit wipe, the accessibility set (always-on captions, aria-live, large-text/high-contrast, no-camera fallback), and the one-click 90-second guided demo plus a full no-key demo mode so judges can try the complete flow without spending API credit.

### Working prototype
[HOSTED_URL — 托管后填；须免费、评审期至 2027-01-05 保持可用]
Try it: open the link, click "Guided demo (90s)" for the full visit scenario, or use the phrase cards / pain scale / teach-back directly. No install. Local alternative: node server.js, then http://localhost:4173 (Node 18+, zero dependencies).

### Demo video
[VIDEO_URL — ≤3 分钟，YouTube/Vimeo 公开或不公开列出，英文或 ASL，无未授权第三方版权素材]

### How is Sign-Speak's technology integrated? (≤1000)
All calls go through a small zero-dependency Node proxy so the API key never ships in page code; it comes from a server environment variable or is pasted in Settings and never stored. POST /v1/sign/translations turns the recorded signing clip into text with IRIS 5 (glimpse/glance/view/gaze selectable, glance default; base64 input, 202 job polled to completion). POST /v1/realtime/client_secrets mints a short-lived secret and the browser opens WebRTC to POST /v1/realtime/calls (SDP offer) for interim captions. POST /v1/sign/generations (slg.3.md, input:{text}) renders staff text as a signing avatar video (output.url). POST /v1/audio/transcriptions (asr.1) turns staff speech into captions; POST /v1/audio/speech (tts.1) speaks the translation aloud as MP3 (browser TTS fallback). All five shapes verified live 2026-12-27. Without a key the identical flow runs in demo mode at zero API cost.

### Technical verification (≤1000)
[REPO_URL — 公开仓库或共享给评委的私有仓库；仓库内无密钥，.env 已忽略]
The repository contains the full app (public/ UI, server.js proxy), README with run steps, and tests (node tests/test.js — 15 checks, demo mode + upstream shape mapping, no API calls). The hosted demo above is the same build. API usage on the registered account (IRIS 5 translations, realtime, avatar generations, transcription, speech) can be checked against the integration described here.

### Code repository link
[REPO_URL]

### Product feedback（2026-12-27 实测后据实填）
- How easy: Easy once the shapes are known — validation errors name the exact expected fields, which fixed our first guesses (text -> input:{text}, avatar video at output.url) in minutes.
- What worked well: Avatar generation and transcription jobs completed in seconds; speech returns MP3 synchronously; one job-polling pattern covers translations, generations and transcriptions; realtime client secrets keep the server key out of the browser.
- What should we improve: Realtime needs two steps (mint client secret, then SDP offer) that are easy to miss from the endpoint list alone; a clip with no signer fails as generic processing_failed after ~50s instead of a fast no-signer signal; a very short avatar clip translated back to empty text with no hint why.

## 演示视频（脚本见 docs/DEMO_SCRIPT.md，目标 2:30，上限 3:00）
- 录制：1080p 录屏，点击 Guided demo (90s) 跑完整就诊场景，英文旁白+烧录字幕。
- 必须诚实露出 demo 模式标识；额度激活后插入约 5 秒真实 IRIS 5 识别画面，证明真接 API。
- 标题建议：CareBridge ASL — two-way clinic communication with Sign-Speak IRIS 5
- 简介放托管链接+一句话 pitch；结尾卡：项目名+试用链接。
- 上传 YouTube/Vimeo 公开或 unlisted，提交前用无痕窗口验证可播。

## 托管方案（评审至 2027-01-05 必须可用）
现状：零依赖 Node 服务，读 PORT 环境变量（server.js:10），start 命令 node server.js，272KB，无需构建。任何 Node 托管可直接跑。
- 首选：Render / Railway / Fly.io / Koyeb 等 Node 托管，部署本目录，健康检查 /api/health。
- 不选纯静态托管（GitHub Pages 等）：前端调 /api/* 代理，静态托管会断。
- 密钥风险（重要）：若把 SIGN_SPEAK_API_KEY 设在公开托管上，任何人都能经代理烧 $100 额度（现无鉴权/限流）。二选一：
  A) 公开托管只跑 demo 模式（不设密钥），真实 API 靠视频实测片段+仓库+账号用量记录证明；评委可在 Settings 粘自己的 key 切 live。
  B) 托管带密钥，但上线前加每 IP 限流+每日上限+仅允许白名单模型，并盯额度余额。
  推荐 A，零风险且流程完整；若担心"必须用 API"观感，选 B 并先加限流。
- 冷启动风险：免费档休眠后首访慢，提交说明里写明"首次打开可能需等约一分钟"或选不休眠档。
- 上线后：无痕窗口全流程点一遍 Guided demo，确认截图 docs/screenshot.png 与线上一致。

## 提交前卡点清单（需浏览器/账号操作，本包未执行）
1. [浏览器] 在 https://www.sign-speak.com/hackathon 注册：姓名+邮箱+国家 Singapore，接受官方规则。（若已报名，核对邮箱一致）
2. [浏览器] 用同一邮箱登录 https://client.sign-speak.com 激活 $100 额度，接受 API 条款，取 API key（勿写入仓库/聊天明文留存）。
3. [实测] 用 key 逐个验证五端点请求/响应字段（现代码按 docs.sign-speak.com 推测并做多形状归一化，未经真实 API 验证）；字段不符先改代码再录视频。
4. [托管] 按上方案部署，拿到 HOSTED_URL 并无痕验证。
5. [仓库] 推公开/共享仓库，确认无密钥，填 REPO_URL。
6. [视频] 按脚本录制上传，填 VIDEO_URL 并无痕验证可播、时长 ≤3:00。
7. [浏览器] 填表提交（字段见上）；提交即定稿，提交前逐项核对链接；保存成功页截图。
8. 评审期保持托管在线至 2027-01-05；留意报名邮箱（约 2027-01-05 通知潜在获奖者，获奖表格须 1 个工作日内回，领奖需 W-8BEN 等税务表、电汇）。
