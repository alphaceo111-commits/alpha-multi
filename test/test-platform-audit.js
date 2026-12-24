const fs=require('fs'),assert=require('assert');
const shell=fs.readFileSync('src/shell.js','utf8');
const city=fs.readFileSync('src/city.js','utf8');
const clubs=fs.readFileSync('test/testclubs.js','utf8');
const begin=shell.indexOf('const INFO={'),end=shell.indexOf('};',begin);
assert(begin>=0&&end>begin,'player-facing game registry exists');
const registry=shell.slice(begin,end),games=[];let pos=0;
while((pos=registry.indexOf(':[',pos))>=0){let a=pos-1;while(a>=0&&/[a-z0-9_]/i.test(registry[a]))a--;const game=registry.slice(a+1,pos);if(game)games.push(game);pos+=2;}
assert(games.length>=15,'expected at least 15 registered games');
for(const game of games){assert(city.includes("'"+game+"'"),game+' remains wired into Alpha City');assert(clubs.includes("'"+game+"'"),game+' has in-building integration coverage');}
assert(city.includes('function launchClubGame'),'in-building game launcher exists');
assert(city.includes('function closeClubGame'),'in-building return and cleanup path exists');
console.log('Platform inventory audit: PASS ('+games.length+' registered games covered)');
