import http from 'http';
import app from './app';
import { config } from './config/env';
import { initSocketServer } from './realtime/socket';

const httpServer = http.createServer(app);
initSocketServer(httpServer);

httpServer.listen(config.port, () => {
  console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
});
