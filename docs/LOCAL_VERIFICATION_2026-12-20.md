# 本地核查 2026-12-20

- `node tests/test.js`：ALL TESTS PASSED (8 checks, demo mode, no API calls)，exit 0。
- 本地启动：`GET /api/health` 返回 ok=true、demo=true、五端点与四模型齐；`GET /` 200。
- 提交文案字数：What problem 976、Which parts 716、How integrated 916、Technical verification 410，均 ≤1000。
- 密钥扫描：无硬编码 key/Bearer 模式；`.gitignore` 含 `.env`、`node_modules/`。
- 托管配置：`render.yaml`（Singapore、free、healthCheck /api/health、start node server.js、不设密钥）+ `Procfile`（Railway 备选）齐。
- 演示脚本：`docs/DEMO_SCRIPT.md` 目标 2:30、上限 3:00，含诚实露 demo 标识与约 5 秒真实识别插入点。
- 仍缺三链接：HOSTED_URL、VIDEO_URL、REPO_URL（均在 docs/SUBMISSION_PACK.md 为占位符）。
- 未验证：真实 IRIS 5 五端点字段（须激活 $100 额度取 key 后实测）、Product feedback（须实测后据实填）。
- README Live mode 截断行已于本次修复（环境变量说明补全，未写入任何密钥）。
