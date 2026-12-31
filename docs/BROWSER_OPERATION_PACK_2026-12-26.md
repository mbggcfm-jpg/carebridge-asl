# IRIS 5 浏览器操作包（2026-12-26，英文例外已批）

作品 CareBridge ASL。截止 2026-12-31 23:59 美东 = 2027-01-01 12:59 北京时间。
提交后不可改、不可重交。三链接（托管/视频/仓库）齐 + 五端点实测过，才提交。
本包供父级浏览器任务逐项执行；每步完成回证据（截图/链接/脱敏响应），卡住即报、不原地等。
密钥铁律：只进本地环境变量或页面 Settings 粘贴；不写仓库、不发明文聊天、不设公开托管、不截图露出。

## 0. 登录方式（死规矩）
- 谷歌保存账号直接登：报名同一谷歌邮箱 mbggcfm@gmail.com + 已保存密码直接登录。
- 不发添加密码卡、不问用户账号密码。仅手机点「是我本人」验证才需要用户本人点。
- 国家口径 Singapore（报名已填，提交表保持一致）。

## 1. 激活 100 美元额度取密钥（约 5 分钟）
1. 打开 https://client.sign-speak.com ，谷歌登录（见第 0 节）。
2. 接受 API 条款；确认余额显示 100 美元免费额度（官方邮件：登录接受条款后自动到账），截图留证（不露密钥）。
3. 创建/复制 API 密钥，交本地环境变量 SIGN_SPEAK_API_KEY 使用（不经聊天明文）。
4. 停报条件：要求绑卡 / 填身份 / 手机号 / 额度未到账——立即停，报确切页面文字，不擅自填。

## 2. 五端点实测（本地带密钥，逐个留脱敏响应）
本地：SIGN_SPEAK_API_KEY=<密钥> node server.js（http://localhost:4173），或直调 https://api.sign-speak.com/v1 。
逐个验证请求/响应字段与代码归一化（text/translation/segments、video_url/url）是否一致：
- POST /v1/sign/translations — IRIS 5 手语翻译，模型 iris.5.glance，短手语视频；202 后轮询任务。
- POST /v1/realtime/calls — 实时会话，确认会话创建字段。
- POST /v1/sign/generations — 文本生成手语头像视频，确认视频地址字段；202 后轮询。
- POST /v1/audio/transcriptions — 语音转文本，短音频。
- POST /v1/audio/speech — 文本转语音；顺手用 docs/demo-assets/voiceover-en.txt 生成英文旁白音频。
字段不符：先改 server.js / public/app.js，重跑 node tests/test.js（须 8/8），再继续。
录约 5 秒真实 IRIS 5 识别画面，留作演示视频插入片段。据实填 SUBMISSION_PACK 产品反馈三栏，勿编造。

## 3. 推公开仓库（拿 REPO_URL）
- 建公开仓库（或私有共享评委），推本目录全部文件（含 docs/demo-assets/）。
- 推前核：无密钥、.gitignore 含 .env 与 node_modules/（本地已核）。
- 回填 docs/SUBMISSION_PACK.md 两处 REPO_URL 占位。

## 4. 托管（拿 HOSTED_URL，只跑演示模式）
- 首选 Render：连仓库部署，render.yaml 已备（新加坡区、免费档、健康检查 /api/health、node server.js）。
  Render 若弹绑卡（含 1 美元临时授权）立即停、报用户，改 Railway（Procfile 已备、新加坡区、读 PORT）或其它免绑卡节点托管；不擅自绑卡。
- 公开托管不设 SIGN_SPEAK_API_KEY（防额度被刷）；评委可在 Settings 粘自己密钥切真实模式。
- 上线后无痕窗口全流程点 Guided demo (90s)，与 docs/screenshot.png 对照；免费档冷启动在提交说明注明首访约等一分钟。
- 评审期保持在线至 2027-01-05。回填 HOSTED_URL。

## 5. 录演示视频（拿 VIDEO_URL，≤3:00 目标 2:30）
- 素材已备：docs/demo-assets/（voiceover-en.txt、captions-en.srt/vtt、title/end 卡、make-demo-video.sh）。
  placeholder-demo.mp4 只是管线证明，不是提交视频。
- 1080p 录屏点 Guided demo (90s) 跑完整场景；英文旁白（优先第 2 步 speech 端点生成）+ 烧录字幕；
  诚实露演示模式标识；插入约 5 秒真实识别画面；结尾卡换上真实 HOSTED_URL。
- 本地合成：docs/demo-assets/make-demo-video.sh screen.mp4 voiceover.wav final.mp4（超 3:00 自动报错）。
- 上传 YouTube/Vimeo 公开或不公开列出；标题 CareBridge ASL — two-way clinic communication with Sign-Speak IRIS 5；
  简介放托管链接。无痕窗口验证可播、时长合规。回填 VIDEO_URL。

## 6. 填表提交（最后一步，提交即定稿）
1. 打开 https://www.sign-speak.com/hackathon 提交表单，逐项粘贴 docs/SUBMISSION_PACK.md 字段；
   姓名邮箱用报名同一邮箱，国家 Singapore。字数上限字段本地已核 ≤1000（976/716/916/410，短描述 264）。
2. 提交前逐个点开 HOSTED_URL / VIDEO_URL / REPO_URL 验证可达；产品反馈已按实测填。
3. 确认无占位符残留（搜 HOSTED_URL/VIDEO_URL/REPO_URL/方括号待填）再点提交。
4. 保存成功页截图；留意报名邮箱（约 2027-01-05 通知潜在获奖者，获奖表格 1 个工作日内回，
   领奖需税务表与电汇——届时再问用户，报名/提交阶段免费免身份）。

## 确切卡点（任一出现立即报，转做其它可推进项）
绑卡/身份/手机号要求、额度未到账、五端点字段对不上且改不动、托管要绑卡、
视频上传失败、三链接任一无痕不可达。未提交前不声称已提交。
