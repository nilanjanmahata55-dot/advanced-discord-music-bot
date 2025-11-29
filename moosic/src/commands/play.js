const { SlashCommandBuilder } = require('discord.js');
const playdl = require('play-dl');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song from YouTube, Spotify, or SoundCloud')
    .addStringOption(opt => opt.setName('query').setDescription('Song name or link').setRequired(true)),
  async execute(interaction, { manager }) {
    const query = interaction.options.getString('query');
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return interaction.reply({ content: 'Join a voice channel first!', ephemeral: true });

    let res;
    if (playdl.yt_validate(query) === 'video') res = await playdl.video_info(query);
    else if (playdl.sp_validate(query) === 'track') res = await playdl.spotify(query);
    else res = await playdl.search(query, { limit: 1 });

    if (!res) return interaction.reply({ content: 'No results found.', ephemeral: true });

    let player = manager.players.get(interaction.guild.id);
    if (!player) {
      player = manager.create({
        guild: interaction.guild.id,
        voiceChannel: voiceChannel.id,
        textChannel: interaction.channel.id,
        selfDeafen: true,
      });
    }

    player.connect();

    const track = { title: res.name || res.video_details.title, uri: res.url, requester: interaction.user, duration: res.durationInSec || 0 };
    player.queue.add(track);
    if (!player.playing && !player.paused && !player.queue.size) player.play();

    return interaction.reply({ content: `Added **${track.title}** to the queue!` });
  }
};
