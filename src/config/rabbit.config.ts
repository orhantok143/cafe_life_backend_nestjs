// src/config/rabbit.config.ts
export const rabbitMQConfig = {
  transport: 1, // Transport.RMQ
  options: {
    urls: ['amqp://guest:guest@localhost:5672'],
    queue: 'orders_queue',
    queueOptions: {
      durable: false,
    },
  },
};
