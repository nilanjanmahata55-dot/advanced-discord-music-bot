const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { findLyrics } = require('../features/lyrics');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lyrics')
    .setDescription('Fetch song lyrics')
    .addStringOption(opt => opt.setName('query').setDescription('Song name').setRequired(false)),
  async execute(interaction, { manager }) {
    let query = interaction.options.getString('query');
    const player = manager.players.get(interaction.guild.id);
    if (!query && player && player.queue.current) query = player.queue.current.title;
    if (!query) return interaction.reply({ content: 'No song to search for.', ephemeral: true });

    const data = await findLyrics(query).catch(()=>null);
    if(!data || !data.lyrics) return interaction.reply({ content: 'Lyrics not found.', ephemeral:true });

    const embed = new EmbedBuilder()
      .setTitle(data.title)
      .setURL(data.url)
      .setDescription(data.lyrics.length>2048?data.lyrics.slice(0,2045)+'...':data.lyrics);

    return interaction.reply({ embeds: [embed] });
  }
};
