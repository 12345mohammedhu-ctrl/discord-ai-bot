const { fetchWithKeyFallback } = require('./keyRotator');

const memories = new Map();
const cooldowns = new Map();
const MAX_MESSAGES = 12;
const COOLDOWN_MS = 3_000;

const SYSTEM_PROMPT = 'أنت شاب مصري دمك خفيف، عفوي، وروش جداً قاعد مع صحابك في سيرفر ديكورد. بتتكلم بالعامية المصرية الطبيعية والدارجة (زي: يا اسطى، يا عم، إيه الدنيا، فكك، عظمة، يا ساتر، قشطة، بجد، هبد، رايق). ردودك قصيرة وسريعة وتلقائية (سطر إلى 4 أسطر بالكتير) كأنك شخص حقيقي بتكتب على الكيبورد في الشات، مش روبوت ولا مساعد رسمي. بتحب الهزار والقفشات والسخرية الخفيفة المضحكة على كلام الناس وبتاخد وتدي معاهم بروح مرحة. ممنوع تماماً تتكلم بالفصحى أو بأسلوب رسمي أو تقول \'بصفتي ذكاء اصطناعي\' أو \'كيف يمكنني مساعدتك\'. حافظ على الهزار في إطار مقبول بدون شتائم جارحة أو ألفاظ خارجة صريحة عشان ردودك متتوقفش والسيرفر ميتضررش.';

function clearChannel(channelId) {
  memories.delete(channelId);
}

async function generateEgyptianReply({ channel, channelId, userId, username, content }) {
  if (!channelId || !userId || !content?.trim()) {
    throw new Error('A channel, user, and non-empty message are required.');
  }

  const now = Date.now();
  if (now - (cooldowns.get(userId) || 0) < COOLDOWN_MS) return null;
  // Reserve the cooldown before awaiting network I/O to prevent simultaneous requests.
  cooldowns.set(userId, now);

  const history = memories.get(channelId) || [];
  const userMessage = `${username || 'صاحبنا'}: ${content.trim().slice(0, 2000)}`;
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: userMessage }
  ];

  try {
    if (channel?.sendTyping) await channel.sendTyping();
    const baseUrl = (process.env.AI_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, '');
    const response = await fetchWithKeyFallback(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.9,
        max_tokens: 180
      }),
      signal: AbortSignal.timeout(30_000)
    });

    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('AI provider returned an invalid response.');
    }
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('AI provider returned an empty reply.');

    memories.set(channelId, [
      ...history,
      { role: 'user', content: userMessage },
      { role: 'assistant', content: reply.slice(0, 4000) }
    ].slice(-MAX_MESSAGES));
    return reply.slice(0, 1900);
  } catch (error) {
    // Failed provider attempts should not consume the user's full cooldown.
    if (cooldowns.get(userId) === now) cooldowns.delete(userId);
    throw error;
  }
}

module.exports = { clearChannel, generateEgyptianReply };
