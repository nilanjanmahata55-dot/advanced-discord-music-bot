const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current track'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player) return interaction.reply({ content: 'Nothing playing.', ephemeral: true });
    if (interaction.member.voice.channel?.id !== player.voiceChannel) return interaction.reply({ content: 'Join my VC first.', ephemeral: true });

    player.stop();
    return interaction.reply({ content: 'Skipped the current track.' });
  }
};
