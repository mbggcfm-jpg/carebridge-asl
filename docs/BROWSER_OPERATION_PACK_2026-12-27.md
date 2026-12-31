# IRIS 5 浏览器操作包（2026-12-27，本地已干完，只剩浏览器三步）

作品 CareBridge ASL。截止 2026-12-31 23:59 美东 = 2027-01-01 12:59 北京时间。
提交后不可改、不可重交。三链接（托管/视频/仓库）齐了才提交。收益至今 0 美元。
密钥铁律：只在本地 .env / 页面 Settings；不写仓库、不发明文聊天、不设公开托管、不截图露出。

## 本地已完成（2026-12-27 实测，勿重做）
- 五端点真形状已摸清并改代码（server.js 翻译层 + public/app.js）：
  - 翻译 POST /v1/sign/translations {model:iris.5.glance, input:{data,mime_type}} → 202 轮询 → text/segments
  - 头像 POST /v1/sign/generations {model:slg.3.md, input:{text}} → 202 轮询 → 视频地址 output.url
  - 转写 POST /v1/audio/transcriptions {model:asr.1, input:{data,mime_type}} → 202 轮询 → text
  - 语音 POST /v1/audio/speech {model:tts.1, input:文本} → 200 MP3 二进制
  - 实时 POST /v1/realtime/client_secrets {session:{slr:{model}}} → 201 client_secret.value + ice_servers；
    浏览器再 POST /v1/realtime/calls（Bearer 临时密钥，application/sdp，SDP offer）
- 本地代理五路实测全通（头像 completed 有 output.url、语音 MP3、实时铸密钥、转写出字、翻译 completed）。
- 测试 node tests/test.js 15 项全过。提交文案字数合规（264/976/716/896），产品反馈已据实填。
- 演示素材齐：docs/DEMO_SCRIPT.md（2:30 目标）、docs/demo-assets/ 旁白音频 voiceover-en.mp3
  （真语音端点生成，78.6 秒）、字幕 SRT/VTT、标题/结尾卡、合成脚本 make-demo-video.sh。
- 托管配置齐：render.yaml（新加坡、免费、健康检查 /api/health、不设密钥）+ Procfile。

## 浏览器第 1 步：推公开仓库（拿 REPO_URL）
1. 谷歌保存账号直接登 GitHub（不发添加密码卡；仅手机「是我本人」需用户点）。
2. 新建公开仓库 carebridge-asl，推本目录全部文件（含 docs/demo-assets/voiceover-en.mp3）。
3. 推前确认：无 .env（.gitignore 已含 .env、node_modules/），全文搜不到密钥。
4. 回填 docs/SUBMISSION_PACK.md 两处 REPO_URL。

## 浏览器第 2 步：托管（拿 HOSTED_URL，只跑演示模式）
1. Render 连上一步仓库部署，render.yaml 自动生效；不设 SIGN_SPEAK_API_KEY。
2. Render 若弹绑卡（含临时授权）立即停、报用户，改 Railway（Procfile 已备）或其它免绑卡托管，不擅自绑卡。
3. 上线后无痕窗口打开 HOSTED_URL，点 Guided demo (90s) 全流程跑完，与 docs/screenshot.png 对照；
   健康检查 HOSTED_URL/api/health 应回 ok:true、demo:true。
4. 评审期保持在线至 2027-01-05；回填 HOSTED_URL，提交说明注明免费档首访冷启动约一分钟。

## 浏览器第 3 步：录演示视频（拿 VIDEO_URL，≤3:00 目标 2:30）
1. 1080p 录屏打开 HOSTED_URL，点 Guided demo (90s) 跑完整就诊场景（诚实露 Demo mode 标识）。
2. 可选插入约 5 秒真实模式画面：本地带密钥开页面、Settings 粘密钥、打一句 staff 文本出真头像视频
   （密钥不入镜、不截图露出）。
3. 本地合成：docs/demo-assets/make-demo-video.sh screen.mp4 docs/demo-assets/voiceover-en.mp3 final.mp4
   （烧字幕、强制 1080p、超 3:00 自动报错；旁白 78.6 秒，成片以录屏时长为准、须 ≤180 秒）。
4. 上传 YouTube/Vimeo 公开或不公开列出，标题
   CareBridge ASL — two-way clinic communication with Sign-Speak IRIS 5，简介放 HOSTED_URL。
5. 无痕窗口验证可播、时长合规；回填 VIDEO_URL。

## 浏览器第 4 步：填表提交（最后一步，提交即定稿）
1. 打开 https://www.sign-speak.com/hackathon 提交表单，逐项粘贴 docs/SUBMISSION_PACK.md；
   邮箱用报名同一谷歌邮箱，国家 Singapore。
2. 提交前逐个点开 HOSTED_URL / VIDEO_URL / REPO_URL 验证可达；全文搜占位符
   （HOSTED_URL/VIDEO_URL/REPO_URL/方括号待填）为零再点提交。
3. 保存成功页截图；留意报名邮箱（约 2027-01-05 通知潜在获奖者，获奖表格 1 个工作日内回；
   领奖需税务表与电汇，届时再问用户）。

## 确切卡点（任一出现立即报，转做其它可推进项）
绑卡/身份/手机号要求、托管要绑卡、视频上传失败、三链接任一无痕不可达。
未提交前不声称已提交；收益 0 如实报。
