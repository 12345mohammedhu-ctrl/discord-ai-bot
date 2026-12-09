const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setSetting } = require('../database/db');
const { success, PermissionFlagsBits: P } = require('../utils/embeds');
const chat = require('../ai/egyptianChat');
module.exports = {
  data: new SlashCommandBuilder().setName('reset-ai').setDescription('Clear the AI conversation memory for this channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    chat.clearChannel(interaction.channelId);
    await interaction.reply({ embeds: [success('Conversation memory for this channel has been cleared.')], ephemeral: true });
  }
};
