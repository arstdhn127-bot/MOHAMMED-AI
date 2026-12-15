import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8" };
const MAX_BODY = 32 * 1024;

function send(res, status, data, type="application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type":type, "X-Content-Type-Options":"nosniff", "Referrer-Policy":"strict-origin-when-cross-origin" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw new Error("الرسالة أكبر من الحد المسموح.");
  }
  return JSON.parse(raw || "{}");
}
async function handleChat(req, res) {
  let body;
  try { body = await readBody(req); } catch (error) { return send(res, 400, { error:error.message || "بيانات غير صالحة." }); }
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length || messages.length > 20 || messages.some(m => !["user","assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 6000)) {
    return send(res, 400, { error:"صيغة المحادثة غير صحيحة أو طويلة جدًا." });
  }
  const base = process.env.AI_BASE_URL;
  const key = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!base || !key || !model) return send(res, 503, { error:"المساعد الذكي لم يتم ربطه بمزوّد نموذج بعد. لم يتم إرسال رسالتك لأي خدمة." });
  let endpoint;
  try { endpoint = new URL("/chat/completions", base.endsWith("/") ? base : base + "/"); }
  catch { return send(res, 500, { error:"إعداد عنوان مزوّد الذكاء الاصطناعي غير صحيح." }); }
  try {
    const upstream = await fetch(endpoint, {
      method:"POST",
      headers:{ "Authorization":`Bearer ${key}`, "Content-Type":"application/json" },
      body:JSON.stringify({ model, messages, temperature:0.7, max_tokens:1200 }),
      signal:AbortSignal.timeout(45000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return send(res, 502, { error:"مزوّد الذكاء الاصطناعي لم يقبل الطلب. راجع إعدادات الخادم." });
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return send(res, 502, { error:"وصل رد غير متوقع من مزوّد النموذج." });
    return send(res, 200, { reply });
  } catch {
    return send(res, 504, { error:"تعذر الاتصال بمزوّد النموذج حاليًا." });
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") return handleChat(req, res);
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error:"الطريقة غير مدعومة." });
  const requested = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const allowed = new Set(["/index.html","/styles.css","/app.js"]);
  if (!allowed.has(requested)) return send(res, 404, { error:"الصفحة غير موجودة." });
  try {
    const content = await readFile(path.join(ROOT, requested.slice(1)));
    res.writeHead(200, { "Content-Type":MIME[path.extname(requested)], "X-Content-Type-Options":"nosniff" });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch { send(res, 404, { error:"تعذر تحميل الملف." }); }
});
server.listen(PORT, () => console.log(`MOHAMMED AI server listening on ${PORT}`));