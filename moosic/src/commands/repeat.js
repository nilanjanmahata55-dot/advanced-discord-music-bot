const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('repeat')
    .setDescription('Set repeat mode')
    .addStringOption(opt => opt.setName('mode').setDescription('off, track, queue').setRequired(true)),
  async execute(interaction, { manager }) {
    const mode = interaction.options.getString('mode').toLowerCase();
    if (!['off','track','queue'].includes(mode)) return interaction.reply({ content: 'Mode must be off, track, or queue.', ephemeral: true });

    const player = manager.players.get(interaction.guild.id);
    if (!player) return interaction.reply({ content: 'Nothing playing.', ephemeral: true });

    player.setTrackRepeat(mode==='track');
    player.setQueueRepeat(mode==='queue');

    return interaction.reply({ content: `Repeat mode set to ${mode}` });
  }
};
