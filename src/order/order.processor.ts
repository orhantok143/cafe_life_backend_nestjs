// order.processor.ts
import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { WebsocketGateway } from 'src/websocket/websocket.gateway';

@Processor('orders') // Bu kuyruk ismi 'orders' olmalı
export class OrderProcessor {
  constructor(
    private readonly orderService: OrderService,
    private readonly websocketGateway: WebsocketGateway,
  ) {}

  @Process('order-job') // Yukarıda eklediğimiz iş ismiyle aynı olmalı
  async handleOrder(
    job: Job<{
      dto: CreateOrderDto;
      params: { businessId: string; tableId: string };
    }>,
  ) {
    try {
      const { dto, params } = job.data;
      const order = await this.orderService.createOrder(dto, params);
      // ✅ Sipariş socket ile yayınlanıyor
      this.websocketGateway.notify('new-order', {
        tableId: params.tableId,
        order: order,
      });
      return order;
    } catch (err) {
      throw new Error(err)
    }
  }
}
