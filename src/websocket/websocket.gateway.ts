import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ namespace: '/api', cors: true})
export class WebsocketGateway {
  @WebSocketServer()
  server: Server;

  notify(event: string, payload: any) {
    this.server.emit(event, payload);
  }

}
