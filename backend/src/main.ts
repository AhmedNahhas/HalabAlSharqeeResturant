import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import cookieParser from 'cookie-parser'
import express from 'express'
import { join } from 'path'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.setGlobalPrefix('api/v1')
  app.use(cookieParser())
  app.enableCors({
    origin: true,
    credentials: true,
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  )

  const config = new DocumentBuilder()
    .setTitle('Lazzeh Restaurant API')
    .setDescription('Backend API for Lazzeh Restaurant QR Ordering System')
    .setVersion('1.0')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api/docs', app, document)

  // Serve the built React SPA + local uploads, with SPA fallback to index.html.
  const expressApp = app.getHttpAdapter().getInstance()
  const distPath = join(__dirname, '..', '..', 'frontend', 'dist')
  const uploadsPath = join(process.cwd(), process.env.UPLOAD_DIR || './uploads')
  expressApp.use('/uploads', express.static(uploadsPath))
  expressApp.use(express.static(distPath))
  expressApp.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(join(distPath, 'index.html'))
    }
    return next()
  })

  const port = Number(process.env.PORT) || 3000
  await app.listen(port, '0.0.0.0')
  // eslint-disable-next-line no-console
  console.log(`Lazzeh backend running on http://0.0.0.0:${port}/api/v1`)
  // eslint-disable-next-line no-console
  console.log(`Swagger docs at http://0.0.0.0:${port}/api/docs`)
}

bootstrap()