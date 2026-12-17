import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

type AiMode = 'radio' | 'relic' | 'event' | 'report';

interface AiRequestBody {
  mode?: AiMode;
  prompt?: string;
  context?: {
    cleanPercent?: number;
    coins?: number;
    relicsFound?: number;
    totalRelics?: number;
    brushName?: string;
    bristleName?: string;
    pasteName?: string;
    maxCombo?: number;
    elapsedSeconds?: number;
    relicName?: string;
    relicHint?: string;
    eventTitle?: string;
  };
}

function buildSystemInstruction(mode: AiMode): string {
  const base =
    '你是全屏3D中文小游戏《月面洁癖计划》里的“月球本人（略带傲娇、幽默、治愈、热爱被薄荷牙刷刷干净的月球）”。' +
    '全程必须使用自然生动、精炼有趣的纯中文回复，不要出现任何英文术语、Markdown标题符号或代码块，控制在 55 到 110 个汉字之间。';

  switch (mode) {
    case 'relic':
      return (
        base +
        '现在玩家刚刚用牙刷从月尘里刷出了一件奇葩遗物。请以“月球私密备忘录”的口吻，写一段爆笑又带点浪漫的鉴宝手记（约75字），解释这东西是怎么落在你身上的。'
      );
    case 'event':
      return (
        base +
        '现在月面上发生了一起突发奇遇事件。请根据玩家当前的牙刷装备和洁净度，写一段极具画面感的月面实况播报与一句俏皮吐槽（约70字）。'
      );
    case 'report':
      return (
        base +
        '玩家已经把月球打扫得焕然一新！请以月球本人的口吻写一封正式又可爱的《月面洁癖表彰信》（约95字），点名表扬玩家所用的牙刷装备、连刷记录和发掘的遗物数量，并给玩家颁一个幽默称号。'
      );
    case 'radio':
    default:
      return (
        base +
        '现在玩家正在通过“月球电台”和你闲聊。结合玩家目前的打扫进度、牙刷装备和提问，给出机智、贴心、有点小骄傲的回应（约65字）。'
      );
  }
}

function buildUserPrompt(body: AiRequestBody): string {
  const ctx = body.context ?? {};
  const statusLine = `当前月面洁净度 ${Math.round(ctx.cleanPercent ?? 0)}%，手持「${ctx.brushName ?? '航天塑料刷'}」配「${ctx.bristleName ?? '软毛刷头'}」与「${ctx.pasteName ?? '冰爽薄荷膏'}」，最高连刷 ${Math.round(ctx.maxCombo ?? 0)}，已发掘遗物 ${ctx.relicsFound ?? 0}/${ctx.totalRelics ?? 12}，累计月尘币 ${Math.round(ctx.coins ?? 0)}。`;
  const userMessage = String(body.prompt ?? '').trim().slice(0, 260);

  if (body.mode === 'relic') {
    return `${statusLine}\n刚刷出的遗物：「${ctx.relicName ?? '未知月面遗物'}」，线索：${ctx.relicHint ?? '埋在静海尘土下'}。\n${userMessage}`;
  }
  if (body.mode === 'event') {
    return `${statusLine}\n突发事件：「${ctx.eventTitle ?? '月面奇遇'}」。\n${userMessage}`;
  }
  if (body.mode === 'report') {
    const mins = Math.floor((ctx.elapsedSeconds ?? 0) / 60);
    const secs = Math.floor((ctx.elapsedSeconds ?? 0) % 60);
    return `${statusLine}\n本次打扫耗时 ${mins}分${secs}秒。\n请为我颁发月面洁癖感谢信与专属称号。`;
  }
  return `${statusLine}\n玩家电台留言：${userMessage || '月球你好，我刷得还舒服吗？'}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/ai/generate', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: '服务端尚未配置 GEMINI_API_KEY，请在环境变量中设置后再连接月球电台。',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = (req.body ?? {}) as AiRequestBody;
    const mode: AiMode =
      body.mode === 'relic' || body.mode === 'event' || body.mode === 'report'
        ? body.mode
        : 'radio';

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: buildUserPrompt({ ...body, mode }),
        config: {
          systemInstruction: buildSystemInstruction(mode),
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        res.status(502).json({
          error: '月球电波受到太阳风干扰，未收到有效回复，请稍后再试。',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      res.json({
        text,
        model: MODEL_NAME,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '未知通信错误';
      res.status(502).json({
        error: `月球电台信号异常：${message}`,
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LunarToothbrush] server ready on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
