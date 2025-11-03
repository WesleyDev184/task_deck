import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import 'dotenv/config'

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { CustomLoggerService } from '@repo/logger'
import { apiReference } from '@scalar/nestjs-api-reference'
import { AppModule } from './app.module'
import { ExceptionInterceptor } from './shared/interceptors/exception.interceptor'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new CustomLoggerService(),
  })

  const logger = new Logger()

  // Configurar CORS baseado no ambiente
  const isDevelopment =
    process.env.NODE_ENV === 'development' || !process.env.NODE_ENV

  if (isDevelopment) {
    // Em desenvolvimento, permitir todas as origens
    app.enableCors({
      origin: true, // Permite todas as origens em desenvolvimento
      credentials: true,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      exposedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    })
    logger.log('CORS habilitado para todas as origens (modo desenvolvimento)')
  } else {
    // Em produção, usar lista de origens permitidas
    const corsOrigins = process.env.ALLOWED_ORIGINS?.split(',') || []

    const corsOptions = {
      origin: (
        origin: string | undefined,
        callback: (err: Error | null, allow?: boolean) => void,
      ) => {
        // Permitir requisições sem origin (Postman, curl, etc)
        if (!origin) {
          callback(null, true)
          return
        }

        if (corsOrigins.includes(origin)) {
          callback(null, true)
        } else {
          logger.warn(`CORS - Origem bloqueada: ${origin}`)
          callback(new Error('Not allowed by CORS'))
        }
      },
      credentials: true,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      exposedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    }

    app.enableCors(corsOptions)
    logger.log(
      `CORS habilitado para origens específicas: ${corsOrigins.join(', ')}`,
    )
  }

  const config = new DocumentBuilder()
    .setTitle('Fullstack Challenge API')
    .setDescription('The Fullstack Challenge API description')
    .setVersion('1.0')
    .build()
  const documentFactory = () => SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('openapi', app, documentFactory)
  app.use(
    '/docs',
    apiReference({
      content: documentFactory,
      theme: 'deepSpace',
    }),
  )

  app.useGlobalPipes(new ValidationPipe())
  app.useGlobalFilters(new ExceptionInterceptor())
  app.setGlobalPrefix('api')

  const port = process.env.PORT ?? 3000
  await app.listen(port)
  logger.log(`API is running on http://localhost:${port}`)
}

void bootstrap()
