const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getSettings, setSetting } = require('../database/db');
const { success, error } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('set-aichannel').setDescription('Set the channel where Egyptian AI chat is active').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addChannelOption(o => o.setName('channel').setDescription('AI chat channel').setRequired(true)),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    if (!channel.isTextBased()) return interaction.reply({ embeds: [error('Choose a text channel.')], ephemeral: true });
    setSetting(interaction.guildId, 'ai_channel_id', channel.id);
    await interaction.reply({ embeds: [success(`AI chat is now active in ${channel}.`)], ephemeral: true });
  }
};
