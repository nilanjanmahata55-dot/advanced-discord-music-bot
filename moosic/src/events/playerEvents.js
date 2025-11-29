const fs = require('fs');
const path = require('path');
const file = path.join(__dirname,'../../data/247.json');

function load247(){ if(!fs.existsSync(file)) return {}; try{ return JSON.parse(fs.readFileSync(file,'utf8')); } catch{return {};}}
function save247(obj){ fs.mkdirSync(path.dirname(file),{recursive:true}); fs.writeFileSync(file,JSON.stringify(obj,null,2)); }

function attach(manager){
  manager.on('trackStart',(player,track)=>{
    const meta = player.get('metadata')||{};
    const ch = meta.textChannel;
    if(ch) ch.send(`▶ Now playing: **${track.title}**`);
  });

  manager.on('playerEnd',async(player,track)=>{
    try{
      if(player.queue && player.queue.length>0) return;
      const settings = load247();
      if(!settings[player.guild]){ try{player.destroy();}catch{} return; }
      const textCh = (player.get('metadata')||{}).textChannel;
      if(textCh) textCh.send('Queue ended — 24/7 mode active.');
      const silentPath = path.join(process.cwd(),'silence.mp3');
      await manager.search(silentPath, player.guild).then(res=>{
        if(res&&res.tracks&&res.tracks.length){
          player.queue.add(res.tracks[0]);
          if(!player.playing&&!player.paused) player.play();
        }
      }).catch(e=>console.error(e));
    }catch(e){ console.error(e); }
  });
}

module.exports = { attach, load247, save247 };
