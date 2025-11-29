require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const play = require('play-dl');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages],
  partials: [Partials.Channel]
});

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'src', 'commands');
for (const f of fs.readdirSync(commandsPath).filter(x => x.endsWith('.js'))) {
  const cmd = require(path.join(commandsPath, f));
  client.commands.set(cmd.data.name, cmd);
}

// play-dl spotify credentials
(async () => {
  if (process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET) {
    await play.setToken({
      spotify: { client_id: process.env.SPOTIFY_CLIENT_ID, client_secret: process.env.SPOTIFY_CLIENT_SECRET }
    });
    console.log('Spotify configured.');
  }
})();

// Lavalink manager
const lavalink = require('./src/features/lavalink');
lavalink.init(client, {
  host: process.env.LAVALINK_HOST,
  port: Number(process.env.LAVALINK_PORT),
  password: process.env.LAVALINK_PASSWORD
});

// Buttons UI
const buttons = require('./src/features/buttons');
buttons.attach(client, lavalink.manager);

// Player events & 24/7
const playerEvents = require('./src/events/playerEvents');
playerEvents.attach(lavalink.manager);

client.once('ready', () => console.log(`Logged in as ${client.user.tag}`));

client.on('interactionCreate', async interaction => {
  if (!interaction.isCommand()) return;
  const cmd = client.commands.get(interaction.commandName);
  if (!cmd) return;
  try {
    await cmd.execute(interaction, { client, manager: lavalink.manager });
  } catch (e) {
    console.error(e);
    if (interaction.replied || interaction.deferred) interaction.followUp({ content: 'Error executing command.', ephemeral: true });
    else interaction.reply({ content: 'Error executing command.', ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);
