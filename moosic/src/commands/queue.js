const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('queue').setDescription('View the current queue'),
  async execute(interaction, { manager }) {
    const player = manager.players.get(interaction.guild.id);
    if (!player || !player.queue.size) return interaction.reply({ content: 'Queue is empty.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle('Current Queue')
      .setDescription(player.queue.map((t, i) => `${i + 1}. **${t.title}**`).join('\n'))
      .setFooter({ text: `Total tracks: ${player.queue.size}` });

    return interaction.reply({ embeds: [embed] });
  }
};
