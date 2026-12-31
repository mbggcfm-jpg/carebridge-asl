# 父级浏览器确切步骤（IRIS 5，2026-12-20 整理）

前提：已报名（国家 Singapore）；额度按报名邮箱首次登录 API 门户发放，用同一谷歌邮箱 mbggcfm@gmail.com + 已保存谷歌密码直接登录，不问用户账号；手机点「是我本人」才需要用户。

## 1. 激活 $100 额度 + 取 key（约 5 分钟）
1. 打开 https://client.sign-speak.com ，用报名同一邮箱登录（谷歌登录优先）。
2. 接受 Sign-Speak API 条款；确认余额显示 $100 免费额度（或 100 分钟口径，以页面为准，截图留证）。
3. 在门户创建/复制 API key。key 只进本地环境变量 SIGN_SPEAK_API_KEY 或页面 Settings 粘贴；不写进仓库、不发聊天明文、不设到公开托管。
4. 若页面要求绑卡/填身份/手机号：停下报用户（规则说免费、无需绑卡，出现即异常）。

## 2. 实测五端点（key 到手后本地跑，逐个留响应截图/JSON）
本地：SIGN_SPEAK_API_KEY=<key> node server.js → http://localhost:4173
- POST /v1/sign/translations（iris.5.glance，短手语视频）
- POST /v1/realtime/calls（实时会话）
- POST /v1/sign/generations（文本→手语头像视频）
- POST /v1/audio/transcriptions（语音→文本）
- POST /v1/audio/speech（文本→语音）
核对真实请求/响应字段与代码归一化（text/translation/segments、video_url/url）是否一致；不一致先改 server.js/public/app.js 并重跑 node tests/test.js，再录视频。录约 5 秒真实 IRIS 5 识别画面插入演示视频。

## 3. 托管（推荐方案 A：公开 demo 模式，不设密钥）
- Render：New Web Service → 连仓库或上传本目录 → 已备 render.yaml（新加坡区、free、healthCheck /api/health、start: node server.js）；Railway 同理（Procfile 已备，区域选新加坡，读 PORT）。
- 不设 SIGN_SPEAK_API_KEY（防额度被刷）；评委可在 Settings 粘自己的 key 切 live。
- 上线后无痕窗口点 Guided demo (90s) 全流程，确认与 docs/screenshot.png 一致；评审期保持在线至 2027-01-05。免费档冷启动在提交说明注明首访约等一分钟。
- 拿到 HOSTED_URL 回填 docs/SUBMISSION_PACK.md。

## 4. 仓库 + 视频
- 推公开仓库（或私有共享评委）：确认无 key、.env 已在 .gitignore；填 REPO_URL。
- 按 docs/DEMO_SCRIPT.md 录 ≤3:00（目标 2:30）1080p，英文旁白+烧录字幕，诚实露 demo 标识+5 秒真实识别；上传 YouTube/Vimeo 公开或 unlisted，无痕验证可播；填 VIDEO_URL。

## 5. 提交（最后一步，提交后不可改）
- https://www.sign-speak.com/hackathon 表单，逐项粘贴 docs/SUBMISSION_PACK.md 字段（国家 Singapore 与报名一致）。
- 提交前逐项点开 HOSTED_URL / VIDEO_URL / REPO_URL 验证；Product feedback 按真实实测填，勿编造。
- 提交后保存成功页截图；留意报名邮箱（约 2027-01-05 通知潜在获奖者，获奖表格 1 个工作日内回，领奖需 W-8BEN+电汇）。
