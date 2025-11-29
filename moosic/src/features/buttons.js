const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

const IDS = { PLAY_PAUSE: 'btn_playpause', SKIP: 'btn_skip', VOL_UP: 'btn_vol_up', VOL_DOWN: 'btn_vol_down', STOP: 'btn_stop' };
const controlMessages = new Map();

function buildRow(isPlaying) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(IDS.PLAY_PAUSE).setLabel(isPlaying?'Pause':'Play').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(IDS.SKIP).setLabel('Skip').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(IDS.VOL_DOWN).setLabel('- Vol').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(IDS.VOL_UP).setLabel('+ Vol').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(IDS.STOP).setLabel('Stop').setStyle(ButtonStyle.Danger)
  );
}

function attach(client, manager) {
  manager.on('trackStart', async (player, track) => {
    const meta = player.get('metadata') || {};
    const ch = meta.textChannel;
    if (!ch) return;
    const embed = new EmbedBuilder()
      .setTitle(track.title)
      .setURL(track.uri)
      .setDescription(`Requested by ${track.requester?.tag || track.requester?.username || 'unknown'}`)
      .addFields({ name: 'Duration', value: track.duration || 'unknown', inline: true });

    const existing = controlMessages.get(player.guild);
    const row = buildRow(true);
    if (existing && !existing.deleted) {
      try { await existing.edit({ embeds: [embed], components: [row] }); } 
      catch { controlMessages.delete(player.guild); const msg = await ch.send({ embeds: [embed], components: [row] }); controlMessages.set(player.guild, msg); }
    } else {
      const msg = await ch.send({ embeds: [embed], components: [row] });
      controlMessages.set(player.guild, msg);
    }
  });

  client.on('interactionCreate', async (i) => {
    if (!i.isButton()) return;
    const id = i.customId;
    const guildId = i.guildId;
    const player = manager.players.get(guildId);
    if (!player) return i.reply({ content: 'No active player.', ephemeral: true });
    const memberVC = i.member?.voice?.channel;
    if (!memberVC || memberVC.id !== player.voiceChannel) return i.reply({ content: 'You must be in the same VC.', ephemeral: true });
    try {
      if (id===IDS.PLAY_PAUSE){ if(player.playing){player.pause(true); i.reply({content:'Paused', ephemeral:true});} else{player.pause(false); i.reply({content:'Resumed', ephemeral:true});} }
      else if(id===IDS.SKIP){ await player.stop(); i.reply({content:'Skipped', ephemeral:true}); }
      else if(id===IDS.VOL_UP){ player.setVolume(Math.min(100,(player.volume||50)+10)); i.reply({content:`Volume: ${player.volume}%`, ephemeral:true}); }
      else if(id===IDS.VOL_DOWN){ player.setVolume(Math.max(1,(player.volume||50)-10)); i.reply({content:`Volume: ${player.volume}%`, ephemeral:true}); }
      else if(id===IDS.STOP){ player.destroy(); const msg = controlMessages.get(guildId); if(msg){ try{await msg.delete(); } catch{} controlMessages.delete(guildId); } i.reply({content:'Stopped and left VC.', ephemeral:true}); }
    } catch(e){ console.error(e); try{i.reply({content:'Error', ephemeral:true});}catch{} }
  });
}

module.exports = { attach };
