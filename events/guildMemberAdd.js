const { getSettings } = require('../database/db');
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    const settings = getSettings(member.guild.id);
    if (settings.auto_role_id) {
      try {
        const role = await member.guild.roles.fetch(settings.auto_role_id);
        const botMember = member.guild.members.me;
        if (role && botMember?.permissions.has(PermissionFlagsBits.ManageRoles) && role.position < botMember.roles.highest.position) {
          await member.roles.add(role, 'Configured automatic member role');
        }
      } catch (error) { console.error(`Could not assign auto-role in ${member.guild.id}:`, error.message); }
    }
    if (!settings.welcome_channel_id) return;
    try {
      const channel = await member.guild.channels.fetch(settings.welcome_channel_id);
      if (channel?.isTextBased()) await channel.send({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('Welcome!').setDescription(`أهلاً ${member} نورت **${member.guild.name}**!`).setThumbnail(member.user.displayAvatarURL()).setTimestamp()] });
    } catch (error) { console.error(`Could not send welcome message in ${member.guild.id}:`, error.message); }
  }
};
