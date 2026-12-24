// The party server of Snowsurfer. Players normally talk straight from browser to browser; this is for those whose networks keep them apart.
// It tells everybody in a party who else is there, and passes on what one player says to those it is meant for. It keeps nothing.
//   in:  {"t": ["id", …], "d": {…}}   say this to these players
//   out: {"i": "id"} is there, {"i": "id", "d": {…}} says this, {"i": "id", "x": 1} is gone
import http from 'node:http';
import {WebSocketServer} from 'ws';

const PORT = process.env.PORT || 10000, MOST = 16, // players in a party
  EVERYWHERE = 400, BIG = 2048, OFTEN = 60, // lines in all, bytes in a message, messages a second
  from = new Set((process.env.ORIGINS || 'https://snowsurfer.onrender.com,https://playsnowsurfer.github.io').split(',')),
  parties = new Map; // code -> Map(id -> line)

const server = http.createServer((q, r) => { // being asked for anything wakes it up
  r.writeHead(200, {'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store'});
  r.end('Snowsurfer party server');
});
const lines = new WebSocketServer({noServer: true, maxPayload: BIG, perMessageDeflate: false});

server.on('upgrade', (q, socket, head) => {
  socket.on('error', () => {});
  const no = why => { socket.write(`HTTP/1.1 ${why}\r\nconnection: close\r\n\r\n`); socket.destroy() },
    url = new URL(q.url, 'http://x'), code = url.pathname.match(/^\/party\/([BCDFGHJKLMNPQRSTVWXZ]{4})$/)?.[1], me = url.searchParams.get('me') ?? '';
  if (!from.has(q.headers.origin)) return no('403 Forbidden');
  if (!code || !/^[\w-]{8,40}$/.test(me)) return no('400 Bad Request');
  if (lines.clients.size >= EVERYWHERE) return no('503 Service Unavailable');
  lines.handleUpgrade(q, socket, head, ws => enter(ws, code, me));
});

function enter(ws, code, me) {
  const party = parties.get(code) ?? new Map, tell = (to, m) => to.readyState === 1 && to.bufferedAmount < 1e5 && to.send(JSON.stringify(m)),
    before = party.get(me);
  if (!before && party.size >= MOST) return ws.close(4001, 'full');
  parties.set(code, party); party.set(me, ws); before?.close(4002, 'again');
  for (const [id, line] of party) if (id !== me) { tell(ws, {i: id}); before || tell(line, {i: me}) }
  let left = OFTEN, since = Date.now();
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true });
  ws.on('error', () => {});
  ws.on('message', (data, binary) => {
    ws.alive = true;
    const now = Date.now(); if (now - since > 1000) since = now, left = OFTEN;
    if (binary || left-- <= 0) return;
    let m; try { m = JSON.parse(data) } catch { return }
    if (!Array.isArray(m?.t) || !m.d || typeof m.d !== 'object' || Array.isArray(m.d)) return;
    for (const id of new Set(m.t.slice(0, MOST))) if (id !== me && party.has(id)) tell(party.get(id), {i: me, d: m.d});
  });
  ws.on('close', () => {
    if (party.get(me) !== ws) return; // there is a newer line of the same player
    party.delete(me);
    for (const line of party.values()) tell(line, {i: me, x: 1});
    if (!party.size && parties.get(code) === party) parties.delete(code);
  });
}

setInterval(() => { // who does not answer for half a minute is gone
  for (const ws of lines.clients) { if (!ws.alive) ws.terminate(); else { ws.alive = false; ws.ping() } }
}, 15000);
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { for (const ws of lines.clients) ws.close(1001); server.close(); setTimeout(() => process.exit(0), 500) });
server.listen(PORT, () => console.log('party server on port', PORT));
