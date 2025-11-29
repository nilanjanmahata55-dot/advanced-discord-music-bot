const { Manager } = require("erela.js");
let manager;

function init(client, nodeConfig) {
  manager = new Manager({
    nodes: [ nodeConfig ],
    send(id, payload) {
      const guild = client.guilds.cache.get(id);
      if (guild) guild.shard.send(payload);
    },
    autoPlay: true
  });

  client.on("raw", d => manager.updateVoiceState(d));

  manager.on("nodeConnect", node => console.log(`Lavalink node connected: ${node.options.identifier}`));
  manager.on("nodeError", (node, error) => console.error("Node error:", error));

  client.once("ready", () => manager.init(client.user.id));
}

module.exports = { init, get manager() { return manager; } };
