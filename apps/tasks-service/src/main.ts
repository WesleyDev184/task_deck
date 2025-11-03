import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'
import { TASKS_SERVICE_QUEUE } from '@repo/consts'
import { CustomLoggerService } from '@repo/logger'
import 'dotenv/config'
import { AppModule } from './app.module'

async function bootstrap() {
  const logger = new Logger()
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RMQ_SERVICE_URL || 'amqp://admin:admin@localhost:5672'],
        queue: TASKS_SERVICE_QUEUE,
        queueOptions: {
          durable: true,
        },
      },
      logger: new CustomLoggerService(),
    },
  )
  await app.listen()
  logger.log(`Tasks Service is running on RMQ`)
}

void bootstrap()
