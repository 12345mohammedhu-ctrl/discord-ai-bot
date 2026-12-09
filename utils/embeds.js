const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getSettings } = require('../database/db');

function success(description) { return new EmbedBuilder().setColor(0x43b581).setDescription(description); }
function error(description) { return new EmbedBuilder().setColor(0xed4245).setDescription(description); }
function info(description) { return new EmbedBuilder().setColor(0x5865f2).setDescription(description); }
async function logAction(guild, description) {
  try {
    const channelId = getSettings(guild.id).log_channel_id;
    if (!channelId) return;
    const channel = await guild.channels.fetch(channelId).catch(() => null);
    if (channel?.isTextBased()) await channel.send({ embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(description).setTimestamp()] });
  } catch (err) { console.error('Could not send moderation log:', err.message); }
}
function hasPermission(interaction, permission) {
  return interaction.memberPermissions?.has(permission) ?? false;
}
function requirePermission(interaction, permission, label = 'permission') {
  if (hasPermission(interaction, permission)) return true;
  interaction.reply({ embeds: [error(`You need the **${label}** permission to use this command.`)], ephemeral: true }).catch(() => {});
  return false;
}
function canModerateTarget(interaction, target) {
  if (target.id === interaction.guild.ownerId) return 'The server owner cannot be moderated.';
  if (target.id === interaction.user.id) return 'You cannot moderate yourself.';
  const botMember = interaction.guild.members.me;
  if (botMember && target.roles.highest.position >= botMember.roles.highest.position) return 'My role must be higher than the target member’s role.';
  if (interaction.member?.roles?.highest && target.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) return 'Your highest role must be higher than the target member’s role.';
  return null;
}
module.exports = { EmbedBuilder, PermissionFlagsBits, success, error, info, logAction, requirePermission, canModerateTarget };
