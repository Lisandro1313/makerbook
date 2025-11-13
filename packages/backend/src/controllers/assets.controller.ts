import { Response, NextFunction } from 'express'
import { S3 } from 'aws-sdk'
import { query } from '../config/database'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../middleware/auth'
import { v4 as uuidv4 } from 'uuid'

const s3 = new S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
})

export const getAllAssets = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 50
    const offset = (page - 1) * pageSize

    const countResult = await query('SELECT COUNT(*) FROM assets')
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT * FROM assets 
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [pageSize, offset]
    )

    res.json({
      success: true,
      data: {
        items: result.rows.map(formatAsset),
        total,
        page,
        pageSize,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getAssetById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    const result = await query('SELECT * FROM assets WHERE id = $1', [id])

    if (result.rows.length === 0) {
      throw new AppError('Asset no encontrado', 404)
    }

    res.json({
      success: true,
      data: formatAsset(result.rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export const uploadAsset = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new AppError('No se ha proporcionado ningún archivo', 400)
    }

    const file = req.file
    const assetId = uuidv4()
    const key = `assets/${assetId}/${file.originalname}`

    // Upload to S3
    const uploadResult = await s3.upload({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    }).promise()

    // Determine asset type
    let assetType: string
    if (file.mimetype.startsWith('image/')) {
      assetType = '2d'
    } else if (file.mimetype.includes('gltf') || file.mimetype.includes('glb')) {
      assetType = '3d'
    } else if (file.mimetype.startsWith('audio/')) {
      assetType = 'audio'
    } else if (file.mimetype.startsWith('video/')) {
      assetType = 'video'
    } else {
      assetType = '2d' // default
    }

    // Parse metadata if provided
    const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : {}

    // Save to database
    const result = await query(
      `INSERT INTO assets (id, name, type, file_url, preview_url, thumbnail_url, metadata, size_bytes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING *`,
      [
        assetId,
        file.originalname,
        assetType,
        uploadResult.Location,
        uploadResult.Location, // TODO: Generate actual preview
        uploadResult.Location, // TODO: Generate actual thumbnail
        JSON.stringify(metadata),
        file.size,
      ]
    )

    res.status(201).json({
      success: true,
      data: formatAsset(result.rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export const deleteAsset = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    // Get asset info
    const assetResult = await query('SELECT file_url FROM assets WHERE id = $1', [id])

    if (assetResult.rows.length === 0) {
      throw new AppError('Asset no encontrado', 404)
    }

    // Delete from S3
    const fileUrl = assetResult.rows[0].file_url
    const key = fileUrl.split('.amazonaws.com/')[1]

    if (key) {
      await s3.deleteObject({
        Bucket: process.env.AWS_S3_BUCKET!,
        Key: key,
      }).promise()
    }

    // Delete from database
    await query('DELETE FROM assets WHERE id = $1', [id])

    res.json({
      success: true,
      message: 'Asset eliminado correctamente',
    })
  } catch (error) {
    next(error)
  }
}

// Helper function to format asset data
function formatAsset(row: any) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    fileUrl: row.file_url,
    previewUrl: row.preview_url,
    thumbnailUrl: row.thumbnail_url,
    metadata: row.metadata,
    sizeBytes: parseInt(row.size_bytes),
    createdAt: row.created_at,
  }
}
