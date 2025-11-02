import { Injectable, NotFoundException } from '@nestjs/common';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { TableService } from 'src/table/table.service';
import { UpdateOrderDto } from './dto/update-order.dto';
import { WebsocketGateway } from 'src/websocket/websocket.gateway';
import { InjectRepository } from '@nestjs/typeorm';
import { MenuItemService } from 'src/menu-item/menu-item.service';
import { UserService } from 'src/user/user.service';
import { OrderItem } from './entities/orderItem.entity';
import { TableStatus } from 'src/table/entities/tableStatus.enum';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { QueueEvents } from 'bullmq';

@Injectable()
export class OrderService {
   private orderQueueEvents: QueueEvents;
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly menuitemService: MenuItemService,
    private readonly businessService: BusinessService,
    private readonly gateway: WebsocketGateway,
    private readonly userService: UserService,
    private readonly tableService: TableService,

    @InjectQueue('orders') private orderQueue: Queue
  ) {
    this.orderQueueEvents = new QueueEvents('orders');
  }

  async createOrder(
    createOrderDto: CreateOrderDto,
    params: { businessId: string; tableId: string },
  ): Promise<Order> {
    const { businessId, tableId } = params;
    const { userId, orderitems } = createOrderDto;

    console.log(createOrderDto,params);
    
    const business = await this.businessService.findOneBusiness(businessId);
    const user = await this.userService.findUser(userId);
    let table = business.tables.find((table) => table.tableId === tableId);

    if (!table) {
      throw new NotFoundException('Masa bulunamadı');
    }
    if (table.status === TableStatus.AVAILABLE) {
      table.status = TableStatus.OCCUPIED;
      await this.tableService.saveTable({businessId,tableId},table)
    } else {
      table.status = TableStatus.OCCUPIED;
    }

    let savedOrderItems: OrderItem[] = [];
    for (const orderitem of orderitems) {
      let menuitem = await this.menuitemService.findOneMenuItem({
        businessId,
        menuitemId: orderitem.menuitemId,
      });

      const price =
        menuitem.price > 0 ? menuitem.price : menuitem.product.price;
      const discountPrice =
        menuitem.discountPrice > 0
          ? menuitem.discountPrice
          : menuitem.product.discountPrice;
      const orderItem = this.orderItemRepository.create({
        menuitem,
        quantity: orderitem.quantity,
        unitPrice: discountPrice ? discountPrice : price,
      });

      const saveOrderItem = await this.orderItemRepository.save(orderItem);
      savedOrderItems.push(saveOrderItem);
    }

    const totalAmount = savedOrderItems.reduce(
      (sum, orderitem) => sum + orderitem.unitPrice * orderitem.quantity,
      0,
    );

    const newOrder = this.orderRepository.create({
      items: savedOrderItems,
      userId: userId,
      table: table,
      totalAmount,
      businessId,
      tableId,
      user,
    });

    const savedOrder = await this.orderRepository.save(newOrder);

    table.orders?.push(savedOrder);
    const currentAmount = Number(table.totalAmount);
    const incomingAmount = Number(totalAmount || 0);

    const updatedAmount = Number((currentAmount + incomingAmount).toFixed(2));



    console.log("currentAmount::",currentAmount);
    console.log("incomingAmount::",incomingAmount);
    console.log("updatedAmount::",updatedAmount);

    

    table.totalAmount = updatedAmount;

    await this.tableService.saveTable({ businessId, tableId }, table);
    return savedOrder;
  }

  async findAllOrder(businessId: string): Promise<Order[]> {
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }
    return await this.orderRepository.find({
      where: { businessId },
      relations: ['user', 'business', 'table'],
    });
  }

   async findTableOrders(params:{businessId: string,tableId:string}): Promise<Order[]> {
    const {businessId,tableId}=params
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }
    return await this.orderRepository.find({
      where: { businessId,tableId },
      relations:["items.menuitem.product"]
    });
  }

  async findOneOrder(params: {
    businessId: string;
    orderId: string;
  }): Promise<Order> {
    const { businessId, orderId } = params;

    // İşletme kontrolü
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    // Sipariş kontrolü
    const order = await this.orderRepository.findOne({
      where: { orderId: orderId, businessId }, // businessId eklenmesi daha güvenli
      relations: ['user', 'table'], // ilişkiler isteniyorsa
    });

    if (!order) {
      throw new NotFoundException('Sipariş bulunamadı');
    }

    return order;
  }

  async updateOrder(
    params: { businessId: string; orderId: string },
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    const { businessId, orderId } = params;

    // İşletme kontrolü
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    // Sipariş kontrolü
    const order = await this.orderRepository.findOne({
      where: { orderId: orderId }, // businessId eklenmesi daha güvenli
    });

    if (!order) {
      throw new NotFoundException('Sipariş bulunamadı');
    }

    Object.assign(order, updateOrderDto);

    this.gateway.notify('updatedOrder', order);

    return order;
  }

  async removeOrder(params: {
    businessId: string;
    orderId: string;
  }): Promise<Order> {
    const { businessId, orderId } = params;

    // İşletme kontrolü
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    // Sipariş kontrolü
    const order = await this.orderRepository.findOne({
      where: { orderId: orderId }, // businessId eklenmesi daha güvenli
    });

    if (!order) {
      throw new NotFoundException('Sipariş bulunamadı');
    }

    await this.orderRepository.delete({ orderId: orderId });

    this.gateway.notify('deletedOrder', order);

    return order;
  }

 async queueOrder(dto: CreateOrderDto, params: { businessId: string; tableId: string }) {
    const job = await this.orderQueue.add('order-job', { dto, params });

    const result = await job.finished();

    return result; // 🎯 order.processor.ts dosyasından return edilen veri
  }
}
