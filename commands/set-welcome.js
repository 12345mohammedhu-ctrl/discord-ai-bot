const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setSetting } = require('../database/db');
const { success, error } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('set-welcome').setDescription('Configure the welcome message channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addChannelOption(o => o.setName('channel').setDescription('Text channel for welcomes').setRequired(true)),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    if (!channel.isTextBased()) return interaction.reply({ embeds: [error('Choose a text channel.')], ephemeral: true });
    setSetting(interaction.guildId, 'welcome_channel_id', channel.id);
    await interaction.reply({ embeds: [success(`Welcome messages will be sent in ${channel}.`)], ephemeral: true });
  }
};
