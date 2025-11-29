const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('pause').setDescription('Pause the current track'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player || player.paused) return interaction.reply({ content: 'Nothing playing or already paused.', ephemeral: true });
    if (interaction.member.voice.channel?.id !== player.voiceChannel) return interaction.reply({ content: 'Join my VC first.', ephemeral: true });

    player.pause(true);
    return interaction.reply({ content: 'Paused the player.' });
  }
};
