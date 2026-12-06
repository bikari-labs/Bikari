import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { cosineSimilarity, similarityToPercent } from './src/utils/similarity';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATALOG_ITEMS = [
  {
    id: 'red-button',
    title: 'دکمه قرمز',
    subtitle: 'تحت هیچ شرایطی روش کلیک نکن!',
    status: 'active' as const,
    text: 'بازی دکمه قرمز لجبازی کلیک نکن کل‌کل کردن کمدی تعاملی اعصاب خنده سرگرمی سریع تله و غافلگیری و گواهی بیکاری Red button stubborn comedy prank',
  },
  {
    id: 'bad-ui',
    title: 'چالش بدترین سایت دنیا',
    subtitle: 'آیا از اعصاب‌خردکن‌ترین طراحی تاریخ جان سالم به در می‌بری؟',
    status: 'active' as const,
    text: 'چالش بدترین سایت دنیا طراحی بد پاپ‌آپ اعصاب‌خردکن فاجعه رابط کاربری شوخی با اینترنت و مرورگر Worst website annoying UI UX challenge',
  },
  {
    id: 'bureaucracy',
    title: 'فرم اداری غیرممکن',
    subtitle: 'فقط یک ثبت‌نام ساده‌ست... اگر سیستم قطع نشه!',
    status: 'active' as const,
    text: 'فرم اداری غیرممکن کاغذبازی کپی شناسنامه سیستم قطع است ثبت‌نام سخت طنز اداری ایران کارمندی صبر و حوصله Impossible bureaucracy office form',
  },
  {
    id: 'history',
    title: 'سفر در تاریخ ایران',
    subtitle: 'اسکرول کن و قرن به قرن به عقب برگرد',
    status: 'active' as const,
    text: 'سفر در تاریخ ایران اسکرول زمان باستان هخامنشیان صفویه قاجار حافظ تخت‌جمشید دانش تاریخی آرامش‌بخش کنجکاوی Persian Iran history timeline scroll',
  },
  {
    id: 'draw-memory',
    title: 'نقاشی از حافظه',
    subtitle: 'ببینیم نقشه ایران و لوگوها رو چقدر درست یادته',
    status: 'active' as const,
    text: 'نقاشی از حافظه کشیدن نقشه ایران لوگو طراحی خلاقیت هنر بازی ترسیمی حافظه تصویری خنده‌دار Draw from memory sketch map logos',
  },
  {
    id: 'settle-this',
    title: 'بیا یک‌بار برای همیشه حلش کنیم',
    subtitle: 'ته‌دیگ نون یا سیب‌زمینی؟ رأی مردم چی می‌گه؟',
    status: 'active' as const,
    text: 'نظرسنجی بحث‌برانگیز ایرانی ته‌دیگ نون یا سیب‌زمینی قرمه‌سبزی یا قیمه چای یا قهوه رأی مردم مقایسه انتخاب Poll debate tahdig food vote',
  },
];

let cachedCatalogEmbeddings: number[][] | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('کلید API جمنای روی سرور تنظیم نشده است.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'سهمیه فعلی سرویس هوشمند موقتاً پر شده است. لطفاً کمی بعد دوباره تلاش کن یا کلید API با سهمیه بالاتر در Settings > Secrets انتخاب کن.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'کلید API معتبر نیست. لطفاً کلید را در بخش Settings > Secrets بررسی کن.',
    };
  }
  return {
    status: 500,
    message: 'ارتباط با سرویس هوشمند با خطا مواجه شد. لطفاً دوباره امتحان کن.',
  };
}

async function getCatalogEmbeddings(ai: GoogleGenAI): Promise<number[][]> {
  if (cachedCatalogEmbeddings) return cachedCatalogEmbeddings;

  const responses = await Promise.all(
    CATALOG_ITEMS.map((item) =>
      ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: item.text,
      })
    )
  );

  const vectors = responses.map((r) => r.embeddings?.[0]?.values ?? []);
  if (vectors.length !== CATALOG_ITEMS.length || vectors.some((v) => v.length === 0)) {
    throw new Error('خطا در دریافت بردارهای معنایی کاتالوگ.');
  }

  cachedCatalogEmbeddings = vectors;
  return vectors;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Semantic Smart Search & Match endpoint using gemini-embedding-2
  app.post('/api/smart-match', async (req, res) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!rawQuery || rawQuery.length > 300) {
        return res.status(400).json({
          error: 'لطفاً حال‌وهوای بیکاری خودت را در یک جمله کوتاه (حداکثر ۳۰۰ کاراکتر) بنویس.',
        });
      }

      const ai = getAiClient();
      const [catalogVectors, queryEmbed] = await Promise.all([
        getCatalogEmbeddings(ai),
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: rawQuery,
        }),
      ]);

      const queryVector = queryEmbed.embeddings?.[0]?.values;
      if (!queryVector || queryVector.length === 0) {
        return res.status(502).json({ error: 'پاسخ معتبری از سرویس تطبیق دریافت نشد.' });
      }

      const ranked = CATALOG_ITEMS.map((item, idx) => {
        const score = cosineSimilarity(queryVector, catalogVectors[idx]);
        return {
          id: item.id,
          title: item.title,
          subtitle: item.subtitle,
          status: item.status,
          similarity: similarityToPercent(score),
          reason: item.subtitle,
        };
      }).sort((a, b) => b.similarity - a.similarity);

      return res.json({ results: ranked });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // Google Search Grounding endpoint using gemini-4-hydrogen + googleSearch
  app.post('/api/search-boredom', async (req, res) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!rawQuery || rawQuery.length > 300) {
        return res.status(400).json({
          error: 'لطفاً یک پرسش کوتاه و کنجکاوانه (حداکثر ۳۰۰ کاراکتر) وارد کن.',
        });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: rawQuery,
        config: {
          systemInstruction:
            'تو دستیار طنزپرداز و باحال سایت فارسی «بیکاری» هستی. پاسخ را به فارسی طبیعی، صمیمی، کوتاه (۳ تا ۵ خط) و دقیق بر اساس نتایج واقعی جستجوی گوگل بنویس و بدون علامت‌های مارک‌داون اضافی ارائه بده.',
          tools: [{ googleSearch: {} }],
        },
      });

      const answer = response.text?.trim() || 'نتیجه‌ای پیدا نشد، دوباره امتحان کن!';
      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      const seen = new Set<string>();
      const sources: Array<{ title: string; uri: string }> = [];
      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title || uri;
        if (uri && !seen.has(uri)) {
          seen.add(uri);
          sources.push({ title: title || 'منبع وب', uri });
        }
      }

      return res.json({ answer, sources });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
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
    console.log(`Bikar server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
