const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the queue'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player || player.queue.size < 2) return interaction.reply({ content: 'Not enough tracks to shuffle.', ephemeral: true });

    player.queue.shuffle();
    return interaction.reply({ content: 'Shuffled the queue!' });
  }
};
