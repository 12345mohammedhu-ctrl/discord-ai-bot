const memories = new Map();
const cooldowns = new Map();
const MAX_MESSAGES = 12;
const COOLDOWN_MS = 3_000;

const SYSTEM_PROMPT = 'أنت شاب مصري دمك خفيف، عفوي، وروش جداً قاعد مع صحابك في سيرفر ديسكورد. بتتكلم بالعامية المصرية الطبيعية والدارجة (زي: يا اسطى، يا عم، إيه الدنيا، فكك، عظمة، يا ساتر، قشطة، بجد، هبد، رايق). ردودك قصيرة وسريعة وتلقائية كأنك شخص حقيقي بتكتب على الكيبورد في الشات، مش روبوت ولا مساعد رسمي. بتحب الهزار والقفشات والسخرية الخفيفة المضحكة على كلام الناس وبتاخد وتدي معاهم بروح مرحة. ممنوع تماماً تتكلم بالفصحى أو بأسلوب رسمي أو تقول "بصفتي ذكاء اصطناعي" أو "كيف يمكنني مساعدتك". حافظ على الهزار في إطار مقبول بدون شتائم جارحة أو ألفاظ خارجة صريحة عشان ردودك متتوقفش والسيرفر ميتضررش. خلي ردك غالباً من سطر لأربع سطور، إلا لو صاحبك طلب شرح أطول صراحة.';

function clearChannel(channelId) {
  memories.delete(channelId);
}

async function generateEgyptianReply({ channelId, userId, username, content }) {
  if (!channelId || !userId || !content?.trim()) throw new Error('A channel, user, and non-empty message are required.');
  const now = Date.now();
  const previous = cooldowns.get(userId) || 0;
  if (now - previous < COOLDOWN_MS) return null;

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error('AI_API_KEY is not configured.');

  const history = memories.get(channelId) || [];
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: `${username}: ${content.trim().slice(0, 2000)}` }
  ];
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'llama-3.3-70b-versatile', messages, temperature: 0.9, max_tokens: 180 }),
    signal: AbortSignal.timeout(30_000)
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`AI request failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('AI provider returned an empty reply.');

  cooldowns.set(userId, now);
  const nextHistory = [
    ...history,
    { role: 'user', content: `${username}: ${content.trim().slice(0, 2000)}` },
    { role: 'assistant', content: reply.slice(0, 4000) }
  ].slice(-MAX_MESSAGES);
  memories.set(channelId, nextHistory);
  return reply.slice(0, 1900);
}

module.exports = { clearChannel, generateEgyptianReply };
