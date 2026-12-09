const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setSetting } = require('../database/db');
const { success } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('ai-toggle').setDescription('Enable or disable AI chat in this server').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addBooleanOption(o => o.setName('enabled').setDescription('Whether AI chat is enabled').setRequired(true)),
  async execute(interaction) {
    const enabled = interaction.options.getBoolean('enabled');
    setSetting(interaction.guildId, 'ai_enabled', enabled ? 1 : 0);
    await interaction.reply({ embeds: [success(`AI chat is now **${enabled ? 'enabled' : 'disabled'}** in this server.`)], ephemeral: true });
  }
};
