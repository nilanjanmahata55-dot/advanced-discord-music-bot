const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('leave').setDescription('Leave voice channel'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player) return interaction.reply({ content: 'Not in a voice channel.', ephemeral: true });

    player.destroy();
    return interaction.reply({ content: 'Left the voice channel.' });
  }
};
