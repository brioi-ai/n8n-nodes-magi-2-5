# n8n Nodes & Batch Workflows for Sand AI MAGI-2.5 (`brioi-ai/n8n-nodes-magi-2-5`)

[![MAGI-2.5 Calculator](https://img.shields.io/badge/6--Platform%20Calculator-E1A34A?style=for-the-badge&logoColor=111111)](https://brioi.com/en/tools/magi-2-5-cost-calculator/?from=gh-n8n)
[![n8n Integration Guide](https://img.shields.io/badge/Setup%20Guide-03A10E?style=for-the-badge&logoColor=white)](https://brioi.com/en/integrations/magi-2-5-n8n/?from=gh-n8n)
[![License: MIT](https://img.shields.io/badge/License-MIT-111111?style=for-the-badge)](./LICENSE)

Open-source **n8n workflow templates** and **node helpers** for automating **Sand AI MAGI-2.5** (`1080p`, `25 FPS`, native audio, `4–30s`, up to **70 multimodal references**) via Brioi's unified `POST https://vip.brioi.com/v1/videos` API.

- **Turnkey Sheet-to-Video Automation**: Read episode shot lists from Google Sheets / Airtable / Feishu Base → validate references (rejecting GIFs and >70 items before billing) → submit once with `retryOnFail: false` → poll cleanly every 20s → archive finished 1080p MP4s.
- **No stacked reference-video duration fees**: On Brioi's `MAGI` group, base output is `$0.0735/s` (`¥0.49/s`) and adding 1–10 reference videos applies a flat **1.6×** (`$0.1176/s`) strictly to output seconds—**$0.588 for a 5s clip with a 30s reference video vs ~$1.90 on EvoLink, ~$2.60 on Muapi, or ~$3.93 on Higgsfield Web Plus** (verified 2026-12-30; run batch budgets at [brioi.com/en/tools/magi-2-5-cost-calculator/](https://brioi.com/en/tools/magi-2-5-cost-calculator/?from=gh-n8n)).

---

## Quick Start (Zero-Build Workflow Import)

1. Download [`workflows/magi-2-5-batch-sheet-to-video.json`](./workflows/magi-2-5-batch-sheet-to-video.json) (or [`workflows/magi-2-5-multiref-pipeline.json`](./workflows/magi-2-5-multiref-pipeline.json)).
2. In n8n, open **Workflows → Import from File**.
3. Set environment variable `BRIOI_API_KEY` (use a `MAGI`-group key from [`vip.brioi.com/keys`](https://vip.brioi.com/keys) for the lowest public per-second rate).
4. Verify **`retryOnFail: false`** stays disabled on the `POST /v1/videos` node so network timeouts never create duplicate billable renders.

---

## Cost-Saving Tip for 60-Episode Batch Workflows

Keep `ref_video_urls` in a dedicated optional column in your sheet:
- Dialogue & character shots (images + audio only) → stay at **`$0.0735/s`** (`¥0.49/s`).
- Camera-path / motion-transfer shots (with reference video) → flat **1.6×** (`$0.1176/s`) with **zero charge for reference clip duration**.
- Failed async tasks refund automatically to your Brioi balance.

---

## Run Tests

```bash
npm test
```

## Links
- Setup guide: https://brioi.com/en/integrations/magi-2-5-n8n/?from=gh-n8n
- 6-Platform Batch Calculator: https://brioi.com/en/tools/magi-2-5-cost-calculator/?from=gh-n8n
- Live Telemetry (measured 4.3-min median): https://brioi.com/status/?from=gh-n8n
- Companion repos: [`awesome-magi-2-5`](https://github.com/brioi-ai/awesome-magi-2-5) · [`magi-2-5-comfyui`](https://github.com/brioi-ai/magi-2-5-comfyui) · [`brioi-mcp`](https://github.com/brioi-ai/brioi-mcp)
