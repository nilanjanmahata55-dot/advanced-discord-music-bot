const { SlashCommandBuilder } = require('discord.js');
const { load247, save247 } = require('../events/playerEvents');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('247')
    .setDescription('Toggle 24/7 mode')
    .addStringOption(opt => opt.setName('mode').setDescription('on/off').setRequired(true)),
  async execute(interaction) {
    const mode = interaction.options.getString('mode').toLowerCase();
    if (!['on','off'].includes(mode)) return interaction.reply({ content: 'Mode must be on or off.', ephemeral: true });

    const settings = load247();
    if (mode==='on') settings[interaction.guild.id] = true;
    else delete settings[interaction.guild.id];

    save247(settings);
    return interaction.reply({ content: `24/7 mode ${mode}` });
  }
};
