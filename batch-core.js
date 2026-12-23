(() => {
const months={JAN:1,JANUARI:1,FEB:2,FEBRUARI:2,MAC:3,MAR:3,APR:4,APRIL:4,MEI:5,MAY:5,JUN:6,JUL:7,JULAI:7,OGO:8,OGOS:8,AUG:8,SEP:9,SEPT:9,SEPTEMBER:9,OKT:10,OKTOBER:10,OCT:10,NOV:11,NOVEMBER:11,DIS:12,DISEMBER:12,DEC:12};
const iso=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
function dashboardRange(text,week){const found=[...text.matchAll(/\bWeek\s+(\d+)\s*\(\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*[-–—]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*\)/gi)].filter(m=>+m[1]===week);const ranges=[...new Set(found.map(m=>iso(m[4],m[3],m[2])+'|'+iso(m[7],m[6],m[5])))];if(ranges.length!==1)return null;let [start,end]=ranges[0].split('|');return {start,end};}
function assignment(text){let m=text.match(/\bRPH\s+MINGGU\s+(\d+)\s*\(\s*(\d{1,2})\s+([A-Z]+)\s+(\d{4})\s*[-–—]\s*(\d{1,2})\s+([A-Z]+)\s+(\d{4})\s*\)/i);if(!m)return null;let a=months[m[3].toUpperCase()],b=months[m[6].toUpperCase()];if(!a||!b)return null;return {week:+m[1],start:iso(m[4],a,m[2]),end:iso(m[7],b,m[5])};}
function matches(text,week,range){const a=assignment(text);return !!a&&a.week===week&&a.start===range.start&&a.end===range.end}
function counts(text){let out=[];for(const day of ['Monday','Tuesday','Wednesday','Thursday','Friday']){let m=[...text.matchAll(new RegExp('\\b'+day+'\\s*[·•:]?\\s*(\\d+)\\s*\\/\\s*(\\d+)','gi'))];if(m.length!==1)return null;out.push([+m[0][1],+m[0][2]]);}return {done:out.reduce((s,v)=>s+v[0],0),total:out.reduce((s,v)=>s+v[1],0),complete:out.every(([a,b])=>a===b),days:out};}
globalThis.BatchCore={dashboardRange,assignment,matches,counts};
})();


