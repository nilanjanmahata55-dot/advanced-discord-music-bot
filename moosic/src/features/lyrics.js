const fetch = require('node-fetch');
const cheerio = require('cheerio');
const GENIUS = process.env.GENIUS_API_TOKEN||'';

async function searchGenius(q){
  if(!GENIUS) throw new Error('GENIUS_API_TOKEN not set');
  const url = `https://api.genius.com/search?q=${encodeURIComponent(q)}`;
  const res = await fetch(url,{headers:{Authorization:`Bearer ${GENIUS}`}});
  const json = await res.json();
  return json.response.hits||[];
}

async function getLyricsFromPath(pathUrl){
  const page = await fetch(`https://genius.com${pathUrl}`);
  const html = await page.text();
  const $ = cheerio.load(html);
  const parts = [];
  $('[data-lyrics-container="true"]').each((i,el)=>{const t=$(el).text().trim(); if(t) parts.push(t);});
  return parts.join('\n\n').trim()||null;
}

async function findLyrics(query){
  const hits = await searchGenius(query);
  if(!hits.length) return null;
  const best = hits[0].result;
  const lyrics = await getLyricsFromPath(best.path).catch(()=>null);
  return { title: best.full_title||best.title, url:`https://genius.com${best.path}`, lyrics };
}

module.exports = { findLyrics };
