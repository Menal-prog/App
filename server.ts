import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  COMPLAINT_CATEGORIES,
  INITIAL_COMPLAINTS,
  INITIAL_QUERIES,
  PRODUCTS,
  QUERY_TOPICS,
  SIZING_GUIDE,
  STORE_POLICIES,
} from './src/data/storeData.ts';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  DashboardPayload,
  QueryTopic,
  SupportQueryRecord,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// In-memory operational store initialized with realistic sample data
const complaintsStore: Complaint[] = [...INITIAL_COMPLAINTS];
const queriesStore: SupportQueryRecord[] = [...INITIAL_QUERIES];

function buildSystemInstruction(productContext?: string): string {
  const catalogSummary = PRODUCTS.map(
    (p) =>
      `- ${p.name} (SKU: ${p.sku}, Category: ${p.category}, Price: $${p.price}, Color: ${p.color}, Sizes: ${p.sizes.join(', ')}): ${p.description} Material: ${p.material}. Fit: ${p.fitNotes} Care: ${p.careInstructions}`
  ).join('\n');

  const sizingText = SIZING_GUIDE.map(
    (row) =>
      `- Size ${row.size}: Chest ${row.chest}, Waist ${row.waist}, Hip ${row.hip}, Denim ${row.denim}`
  ).join('\n');

  return `You are the official StyleNest Customer Support Assistant, a knowledgeable, warm, and concise luxury-contemporary apparel concierge.

Your job is to accurately assist StyleNest customers with:
1. Product details, materials, colors, pricing, care instructions, and availability.
2. Sizing and fit guidance using the official StyleNest Size Chart and item fit notes.
3. Delivery timelines, shipping fees, cut-off times, and international shipping.
4. Returns, refunds, and instant size exchanges.
5. Guiding customers to the Complaints page if they want to file a formal ticket for a damaged item, wrong parcel, or delivery delay.

OFFICIAL STYLENEST PRODUCT CATALOGUE (12 Items):
${catalogSummary}

OFFICIAL STYLENEST SIZE CHART:
${sizingText}

DELIVERY POLICY:
- Standard Shipping: ${STORE_POLICIES.delivery.standard}
- Express Shipping: ${STORE_POLICIES.delivery.express}
- International Shipping: ${STORE_POLICIES.delivery.international}
- Processing Cut-Off: ${STORE_POLICIES.delivery.processing}

RETURNS & EXCHANGES POLICY:
- Return Window: ${STORE_POLICIES.returns.window}
- Return Shipping Cost: ${STORE_POLICIES.returns.cost}
- Refund Timing: ${STORE_POLICIES.returns.refundTiming}
- Instant Exchanges: ${STORE_POLICIES.exchanges.instant}
- Exceptions: ${STORE_POLICIES.exchanges.exceptions}

${productContext ? `ACTIVE PRODUCT CONTEXT: The customer is currently asking specifically about "${productContext}". Prioritize details relevant to this garment if applicable.\n` : ''}
Guidelines:
- Keep answers well-structured, direct, and easy to scan (use short paragraphs or clean bullet points when listing measurements/options).
- Never invent products, prices, or policies outside the information above. If asked about an unavailable item or unsupported request, clearly state what StyleNest offers instead.
- If a customer reports a damaged item, missing parcel, or wants to file a formal complaint, express empathy, summarize next steps, and let them know they can submit a formal ticket directly in the StyleNest "Complaints" section for priority tracking.`;
}

function classifyQueryTopic(text: string): QueryTopic {
  const lower = text.toLowerCase();
  if (/(size|sizing|fit|chest|waist|hip|tall|inch|cm|small|medium|large|measurement)/.test(lower)) {
    return 'Sizing & Fit';
  }
  if (/(deliver|shipping|ship|express|arrive|arrival|track|dispatch|international|days)/.test(lower)) {
    return 'Delivery';
  }
  if (/(return|exchange|refund|swap|label|send back|damaged|defective|wrong)/.test(lower)) {
    return 'Returns & Exchanges';
  }
  if (
    /(coat|sweater|blazer|denim|jeans|dress|shirt|cardigan|trousers|tee|tote|wool|linen|silk|cashmere|price|material|wash|care)/.test(
      lower
    )
  ) {
    return 'Product Info';
  }
  return 'Order & General';
}

function buildDashboardPayload(): DashboardPayload {
  const totalComplaints = complaintsStore.length;
  const openComplaints = complaintsStore.filter((c) => c.status === 'Open').length;
  const inReviewComplaints = complaintsStore.filter((c) => c.status === 'In Review').length;
  const resolvedComplaints = complaintsStore.filter((c) => c.status === 'Resolved').length;
  const resolutionRate =
    totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

  const categoryBreakdown = COMPLAINT_CATEGORIES.map((category) => {
    const count = complaintsStore.filter((c) => c.category === category).length;
    const percentage = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
    return { category, count, percentage };
  });

  const totalQueries = queriesStore.length;
  const queryTopicBreakdown = QUERY_TOPICS.map((topic) => {
    const count = queriesStore.filter((q) => q.topic === topic).length;
    const percentage = totalQueries > 0 ? Math.round((count / totalQueries) * 100) : 0;
    return { topic, count, percentage };
  });

  const sortedComplaints = [...complaintsStore].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const sortedQueries = [...queriesStore].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return {
    summary: {
      totalQueries,
      totalComplaints,
      openComplaints,
      inReviewComplaints,
      resolvedComplaints,
      resolutionRate,
    },
    categoryBreakdown,
    queryTopicBreakdown,
    complaints: sortedComplaints,
    recentQueries: sortedQueries,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(ai) });
  });

  const handleDownloadZip = (_req: express.Request, res: express.Response) => {
    const zipPath = path.resolve(__dirname, 'exports', 'stylenest-website.zip');
    if (!fs.existsSync(zipPath)) {
      return res.status(404).json({ error: 'Website archive not generated yet.' });
    }
    res.download(zipPath, 'stylenest-website.zip');
  };

  app.get('/api/download-zip', handleDownloadZip);
  app.get('/stylenest-website.zip', handleDownloadZip);

  app.get('/api/dashboard', (_req, res) => {
    res.json(buildDashboardPayload());
  });

  app.get('/api/complaints', (_req, res) => {
    const sorted = [...complaintsStore].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ complaints: sorted });
  });

  app.post('/api/complaints', (req, res) => {
    const {
      customerName,
      customerEmail,
      orderNumber,
      productName,
      category,
      priority,
      description,
    } = req.body ?? {};

    if (!customerName || !customerEmail || !category || !description) {
      return res.status(400).json({
        error: 'Please provide your name, email, complaint category, and description.',
      });
    }

    const validCategory: ComplaintCategory = COMPLAINT_CATEGORIES.includes(category)
      ? category
      : 'Other';
    const validPriority: ComplaintPriority = ['Low', 'Medium', 'High'].includes(priority)
      ? priority
      : 'Medium';

    const nextNum = 1041 + complaintsStore.length;
    const newComplaint: Complaint = {
      id: `CMP-${nextNum}`,
      customerName: String(customerName).trim(),
      customerEmail: String(customerEmail).trim(),
      orderNumber: orderNumber ? String(orderNumber).trim().toUpperCase() : 'N/A',
      productName: productName ? String(productName).trim() : 'General Order',
      category: validCategory,
      priority: validPriority,
      description: String(description).trim(),
      status: 'Open',
      createdAt: new Date().toISOString(),
    };

    complaintsStore.unshift(newComplaint);
    return res.status(201).json({ complaint: newComplaint });
  });

  app.patch('/api/complaints/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    const validStatuses: ComplaintStatus[] = ['Open', 'In Review', 'Resolved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const target = complaintsStore.find((c) => c.id === id);
    if (!target) {
      return res.status(404).json({ error: `Complaint ${id} not found.` });
    }

    target.status = status;
    return res.json({ complaint: target });
  });

  app.post('/api/chat', async (req, res) => {
    const { message, history, productContext } = req.body ?? {};
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';

    if (!trimmedMessage) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    if (!ai) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please verify GEMINI_API_KEY in Settings > Secrets.',
      });
    }

    const topic = classifyQueryTopic(trimmedMessage);
    const queryRecord: SupportQueryRecord = {
      id: `QRY-${901 + queriesStore.length}`,
      question: trimmedMessage,
      topic,
      timestamp: new Date().toISOString(),
      answeredBy: 'Gemini Assistant',
      productContext: typeof productContext === 'string' && productContext ? productContext : undefined,
    };

    try {
      const priorMessages = Array.isArray(history)
        ? history
            .filter(
              (item): item is { role: 'user' | 'assistant'; content: string } =>
                item &&
                (item.role === 'user' || item.role === 'assistant') &&
                typeof item.content === 'string' &&
                item.content.trim().length > 0
            )
            .slice(-10)
        : [];

      const contents = [
        ...priorMessages.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        })),
        {
          role: 'user',
          parts: [{ text: trimmedMessage }],
        },
      ];

      const callGeminiWithRetry = async (attempt = 0) => {
        try {
          return await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction: buildSystemInstruction(
                typeof productContext === 'string' ? productContext : undefined
              ),
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : '';
          const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
          if (isTransient && attempt < 2) {
            const delayMs = attempt === 0 ? 800 : 1600;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            return callGeminiWithRetry(attempt + 1);
          }
          throw err;
        }
      };

      const response = await callGeminiWithRetry();

      const replyText =
        response.text?.trim() ||
        'I apologize, I could not generate a complete response right now. Please try rephrasing your question.';

      queriesStore.unshift(queryRecord);

      return res.json({
        reply: replyText,
        topic,
        queryRecord,
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unexpected error communicating with Gemini.';
      console.error('Gemini API error:', errorMessage);
      return res.status(502).json({
        error: `Support assistant encountered an error: ${errorMessage}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
    console.log(`StyleNest server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
