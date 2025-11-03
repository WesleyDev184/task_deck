import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { TerminusModule } from '@nestjs/terminus'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import {
  AUTH_SERVICE_NAME,
  AUTH_SERVICE_QUEUE,
  NOTIFICATIONS_SERVICE_NAME,
  NOTIFICATIONS_SERVICE_QUEUE,
  TASKS_SERVICE_NAME,
  TASKS_SERVICE_QUEUE,
} from '@repo/consts'
import { AuthController } from './modules/auth/auth.controller'
import { HealthController } from './modules/health/health.controller'
import { TasksController } from './modules/tasks/tasks.controller'

@Module({
  imports: [
    TerminusModule,
    ThrottlerModule.forRoot([
      {
        ttl: 1000, // 1 segundo em milissegundos
        limit: 10, // 10 requisições
      },
    ]),
    ClientsModule.register([
      {
        name: AUTH_SERVICE_NAME,
        transport: Transport.RMQ,
        options: {
          urls: [
            process.env.RMQ_SERVICE_URL || 'amqp://guest:guest@localhost:5672',
          ],
          queue: AUTH_SERVICE_QUEUE,
          queueOptions: {
            durable: true,
          },
        },
      },
      {
        name: TASKS_SERVICE_NAME,
        transport: Transport.RMQ,
        options: {
          urls: [
            process.env.RMQ_SERVICE_URL || 'amqp://guest:guest@localhost:5672',
          ],
          queue: TASKS_SERVICE_QUEUE,
          queueOptions: {
            durable: true,
          },
        },
      },
      {
        name: NOTIFICATIONS_SERVICE_NAME,
        transport: Transport.RMQ,
        options: {
          urls: [
            process.env.RMQ_SERVICE_URL || 'amqp://guest:guest@localhost:5672',
          ],
          queue: NOTIFICATIONS_SERVICE_QUEUE,
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [AuthController, TasksController, HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
