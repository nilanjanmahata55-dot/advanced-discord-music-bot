const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('np').setDescription('Now playing track'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player || !player.queue.current) return interaction.reply({ content: 'Nothing playing.', ephemeral: true });

    const track = player.queue.current;
    const embed = new EmbedBuilder()
      .setTitle('Now Playing')
      .setDescription(`**${track.title}**`)
      .addFields({ name: 'Requested by', value: track.requester.tag || track.requester.username });

    return interaction.reply({ embeds: [embed] });
  }
};
