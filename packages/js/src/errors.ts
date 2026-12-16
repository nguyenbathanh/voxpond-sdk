type ErrorBody = {
  error?: {
    type?: unknown
    message?: unknown
    details?: unknown
  }
}

export type VoxpondErrorInit = {
  status: number
  type: string
  message: string
  details?: Record<string, string[]>
  retryAfter?: number | null
  cause?: unknown
}

// An API error, such as InvalidRequest, NotFound, or RateLimitExceeded, or a
// ConnectionError when no response arrived. Failed requests use no credits,
// but a request whose response was lost may have used one.
export class VoxpondError extends Error {
  readonly status: number
  readonly type: string
  readonly details: Record<string, string[]> | undefined
  // Seconds to wait before retrying, from the Retry-After header.
  readonly retryAfter: number | null

  constructor(init: VoxpondErrorInit) {
    super(init.message, { cause: init.cause })
    this.name = 'VoxpondError'
    this.status = init.status
    this.type = init.type
    this.details = init.details
    this.retryAfter = init.retryAfter ?? null
  }

  static async fromResponse(response: Response) {
    const text = await response.text()
    let body: ErrorBody = {}
    try {
      body = JSON.parse(text) as ErrorBody
    } catch {
      // Not a Voxpond error body, for example from a proxy.
    }
    const error = body.error ?? {}
    const retryAfter = response.headers.get('Retry-After')
    const seconds = retryAfter === null ? NaN : Number(retryAfter)
    return new VoxpondError({
      status: response.status,
      type: typeof error.type === 'string' ? error.type : 'HttpError',
      message:
        typeof error.message === 'string'
          ? error.message
          : `HTTP ${response.status}: ${text.slice(0, 200)}`,
      details:
        error.details && typeof error.details === 'object'
          ? (error.details as Record<string, string[]>)
          : undefined,
      retryAfter: Number.isFinite(seconds) && seconds >= 0 ? seconds : null
    })
  }
}
