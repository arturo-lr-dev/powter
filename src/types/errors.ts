export interface AppError {
  code: string
  message: string
  details?: unknown
}

export class TauriError extends Error {
  code: string
  details?: unknown

  constructor(error: AppError) {
    super(error.message)
    this.name = 'TauriError'
    this.code = error.code
    this.details = error.details
  }
}
