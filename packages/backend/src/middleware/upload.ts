import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { AppError } from './errorHandler'

const storage = multer.memoryStorage()

const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || [
    'image/png',
    'image/jpeg',
    'model/gltf-binary',
    'model/gltf+json',
    'audio/mpeg',
    'audio/wav',
  ]

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(
      new AppError(
        `Tipo de archivo no permitido: ${file.mimetype}`,
        400
      ),
      false
    )
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600'), // 100MB default
  },
})
