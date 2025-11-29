const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set the player volume')
    .addIntegerOption(opt => opt.setName('amount').setDescription('Volume 1-100').setRequired(true)),
  async execute(interaction, { manager }) {
    const vol = interaction.options.getInteger('amount');
    if (vol < 1 || vol > 100) return interaction.reply({ content: 'Volume must be 1-100.', ephemeral: true });

    const player = manager.players.get(interaction.guild.id);
    if (!player) return interaction.reply({ content: 'Nothing playing.', ephemeral: true });

    player.setVolume(vol);
    return interaction.reply({ content: `Volume set to ${vol}%` });
  }
};
