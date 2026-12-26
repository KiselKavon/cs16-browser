import { WebSocketServer } from 'ws';
import { createServer } from 'http';

const PORT = 3001;

const server = createServer();

const wss = new WebSocketServer({
  server,
  path: '/ws'
});

const rooms = new Map();

function send(ws, data) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function getRoomList() {
  return [...rooms.entries()].map(([id, room]) => ({
    id,
    name: room.name,
    players: room.clients.size,
    maxPlayers: room.maxPlayers
  }));
}

function broadcastRoom(room, data) {
  for (const client of room.clients) {
    send(client, data);
  }
}

function broadcastRooms() {
  const data = {
    type: 'rooms',
    rooms: getRoomList()
  };

  for (const client of wss.clients) {
    send(client, data);
  }
}

function removeClient(ws) {
  if (!ws.roomId) return;

  const room = rooms.get(ws.roomId);
  if (!room) {
    ws.roomId = null;
    return;
  }

  room.clients.delete(ws);
  ws.roomId = null;

  if (room.clients.size === 0) {
    rooms.delete(room.id);
  } else {
    broadcastRoom(room, {
      type: 'players',
      players: [...room.clients].map(client => client.playerName)
    });
  }

  broadcastRooms();
}

wss.on('connection', ws => {
  ws.playerName = 'Игрок';
  ws.roomId = null;

  send(ws, {
    type: 'connected',
    message: 'Подключение установлено'
  });

  ws.on('message', raw => {
    let data;

    try {
      data = JSON.parse(raw.toString());
    } catch {
      send(ws, {
        type: 'error',
        message: 'Некорректный формат данных'
      });
      return;
    }

    if (data.type === 'createRoom') {
      removeClient(ws);

      const roomId = Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase();

      const room = {
        id: roomId,
        name: String(data.name || 'Новая комната').slice(0, 30),
        maxPlayers: Math.min(
          8,
          Math.max(2, Number(data.maxPlayers) || 8)
        ),
        clients: new Set()
      };

      rooms.set(roomId, room);

      ws.roomId = roomId;
      ws.playerName = String(data.playerName || 'Игрок').slice(0, 20);

      room.clients.add(ws);

      send(ws, {
        type: 'joined',
        roomId,
        roomName: room.name,
        players: [ws.playerName]
      });

      broadcastRooms();
      return;
    }

    if (data.type === 'joinRoom') {
      const roomId = String(data.roomId || '').toUpperCase();
      const room = rooms.get(roomId);

      if (!room) {
        send(ws, {
          type: 'error',
          message: 'Комната не найдена'
        });
        return;
      }

      if (room.clients.size >= room.maxPlayers) {
        send(ws, {
          type: 'error',
          message: 'Комната заполнена'
        });
        return;
      }

      removeClient(ws);

      ws.roomId = roomId;
      ws.playerName = String(data.playerName || 'Игрок').slice(0, 20);

      room.clients.add(ws);

      const players = [...room.clients].map(
        client => client.playerName
      );

      broadcastRoom(room, {
        type: 'players',
        players
      });

      send(ws, {
        type: 'joined',
        roomId,
        roomName: room.name,
        players
      });

      broadcastRooms();
      return;
    }

    if (data.type === 'leaveRoom') {
      removeClient(ws);
      send(ws, { type: 'left' });
      return;
    }

    if (data.type === 'getRooms') {
      send(ws, {
        type: 'rooms',
        rooms: getRoomList()
      });
    }
  });

  ws.on('close', () => {
    removeClient(ws);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Browser Arena server: http://localhost:${PORT}`);
});