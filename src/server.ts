import { Server } from 'http';
import app from './app';
import seedSuperAdmin from './app/DB';
import config from './config';
import { updateUserAge } from './app/utils/updateAge';
import cron from 'node-cron'
import { initSocket } from './socket';
const port = config.port || 5000;

async function main() {
  const server: Server = app.listen(port, async() => {
    console.log(`✅ Server (with Socket.IO) running at http://localhost:${port}`);
     await seedSuperAdmin();
    cron.schedule('* * * * *', async () => {
      console.log("Running updateUserAge function...");
      await updateUserAge();
  });

    // Initialize socket.io
    initSocket(server);
  });
  const exitHandler = () => {
    if (server) {
      server.close(() => {
        console.info('Server closed!');
      });
    }
    process.exit(1);
  };

  process.on('uncaughtException', error => {
    console.log(error);
    exitHandler();
  });

  process.on('unhandledRejection', error => {
    console.log(error);
    exitHandler();
  });
}

main();

