const { addXp, getSettings } = require('../database/db');
const { generateEgyptianReply } = require('../ai/egyptianChat');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    if (!message.guild || message.author.bot) return;
    const content = message.content?.trim();
    if (!content) return;

    const prefix = process.env.BOT_PREFIX || '!';
    const isPrefix = content.startsWith(prefix);
    if (isPrefix) {
      const [name] = content.slice(prefix.length).trim().split(/\s+/);
      if (name?.toLowerCase() === 'ping') return message.reply('Pong! 🏓');
      if (name?.toLowerCase() === 'help') return message.reply(`Use slash commands for bot features. Prefix: \`${prefix}\` (quick commands: \`${prefix}ping\`, \`${prefix}help\`).`);
    }

    const amount = Math.floor(Math.random() * 11) + 15;
    const xpResult = addXp(message.guildId, message.author.id, amount);
    if (xpResult.awarded && xpResult.level > xpResult.previousLevel) {
      await message.channel.send({ embeds: [new EmbedBuilder().setColor(0x43b581).setDescription(`🎉 ${message.author} reached **level ${xpResult.level}**!`)] }).catch(err => console.error('Level-up announcement failed:', err.message));
    }

    const settings = getSettings(message.guildId);
    const mentioned = message.mentions.users.has(message.client.user.id);
    let repliedToBot = false;
    if (message.reference?.messageId) {
      const referenced = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      repliedToBot = referenced?.author?.id === message.client.user.id;
    }
    const inAiChannel = settings.ai_enabled && settings.ai_channel_id === message.channelId;
    if (isPrefix || !(mentioned || repliedToBot || inAiChannel)) return;

    let prompt = content.replace(new RegExp(`<@!?${message.client.user.id}>`, 'g'), '').trim();
    if (!prompt && repliedToBot) prompt = content;
    if (!prompt) prompt = 'ابدأ كلام خفيف كده.';
    try {
      await message.channel.sendTyping();
      const reply = await generateEgyptianReply({ channelId: message.channelId, userId: message.author.id, username: message.member?.displayName || message.author.username, content: prompt });
      if (reply) await message.reply({ content: reply, allowedMentions: { repliedUser: false } });
    } catch (error) {
      console.error('Egyptian AI response failed:', error.message);
      if (error.message.includes('AI_API_KEY')) await message.reply({ content: 'الـ AI مش متظبط لسه يا جماعة، راجعوا إعدادات الـ API.', allowedMentions: { repliedUser: false } }).catch(() => {});
    }
  }
};
