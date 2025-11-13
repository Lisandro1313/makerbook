import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { AppError } from './errorHandler'

interface JwtPayload {
  userId: string
  email: string
  role: string
}

export interface AuthRequest extends Request {
  user?: JwtPayload
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Token de autenticación no proporcionado', 401)
    }

    const token = authHeader.substring(7)
    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new AppError('JWT secret no configurado', 500)
    }

    const decoded = jwt.verify(token, secret) as JwtPayload
    req.user = decoded

    next()
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      next(new AppError('Token inválido', 401))
    } else if (error.name === 'TokenExpiredError') {
      next(new AppError('Token expirado', 401))
    } else {
      next(error)
    }
  }
}

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Usuario no autenticado', 401))
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('No tienes permisos para realizar esta acción', 403)
      )
    }

    next()
  }
}
