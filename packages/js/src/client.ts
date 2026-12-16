import {
  camelCase,
  findOperation,
  operations,
  providerSlugs,
  type Operation
} from './catalog.js'
import { VoxpondError } from './errors.js'
import type {
  Item,
  ListResource,
  PaginateOptions,
  Params,
  Provider,
  ProviderClients,
  RequestOptions,
  Resource,
  Result
} from './types.js'

export const VERSION = '0.1.0'
export const DEFAULT_BASE_URL = 'https://voxpond.com'

export type QueryValue = string | number | boolean | null | undefined

export type VoxpondOptions = {
  // API token from the Voxpond dashboard.
  token: string
  baseUrl?: string
  // Each request has a 30 second deadline on the API, so keep this above 30 s.
  // Default 65000.
  timeoutMs?: number
  // Retries for 429 (after Retry-After) and 5xx responses. Default 2.
  maxRetries?: number
  fetch?: typeof fetch
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort)
      resolve()
    }, ms)
    const abort = () => {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    signal?.addEventListener('abort', abort, { once: true })
  })

// 429 waits for Retry-After. 5xx waits 2 s, then 4 s. Other errors are final.
function retryDelay(error: VoxpondError, attempt: number) {
  if (error.status === 429) return (error.retryAfter ?? 1) * 1000
  if (error.status >= 500) return 2000 * 2 ** attempt
  return null
}

function nextQuery(
  operation: Operation,
  query: Record<string, QueryValue>,
  data: Record<string, unknown>
): Record<string, QueryValue> | null {
  if (operation.paging === 'page')
    return data.hasMore === true
      ? { ...query, page: Number(query.page ?? 1) + 1 }
      : null
  if (operation.paging === 'cursor')
    return typeof data.nextCursor === 'string' && data.nextCursor
      ? { ...query, cursor: data.nextCursor }
      : null
  return null
}

export interface Voxpond extends ProviderClients {}

// Client for the Voxpond API. Provider methods such as client.shopee.reviews()
// return one native page per call; paginate() follows the pages for you.
export class Voxpond {
  readonly #token: string
  readonly #baseUrl: string
  readonly #timeoutMs: number
  readonly #maxRetries: number
  readonly #fetch: typeof fetch

  constructor(options: VoxpondOptions) {
    const token = options.token?.trim()
    if (!token)
      throw new TypeError(
        'Pass your API token as { token }. Create one at https://voxpond.com/dashboard.'
      )
    this.#token = token
    this.#baseUrl = options.baseUrl ?? DEFAULT_BASE_URL
    this.#timeoutMs = options.timeoutMs ?? 65_000
    this.#maxRetries = options.maxRetries ?? 2
    this.#fetch = options.fetch ?? globalThis.fetch.bind(globalThis)

    for (const provider of providerSlugs) {
      const methods = Object.fromEntries(
        operations
          .filter((operation) => operation.provider === provider)
          .map((operation) => [
            operation.resource,
            (params: Record<string, QueryValue>, options?: RequestOptions) =>
              this.call(provider, operation.resource, params, options)
          ])
      )
      Object.defineProperty(this, camelCase(provider), {
        value: Object.freeze(methods),
        enumerable: true
      })
    }
  }

  // One request to /api/<resource>/<provider>, typed by endpoint.
  get<V extends Provider, R extends Resource<V>>(
    provider: V,
    resource: R,
    params: Params<V, R>,
    options?: RequestOptions
  ): Promise<Result<V, R>> {
    return this.call(
      provider,
      resource,
      params as Record<string, QueryValue>,
      options
    ) as Promise<Result<V, R>>
  }

  // Untyped form of get(), for provider and resource names known only at run
  // time. Null and undefined parameters are left out.
  async call(
    provider: string,
    resource: string,
    params: Record<string, QueryValue>,
    options: RequestOptions = {}
  ): Promise<unknown> {
    const url = new URL(`/api/${resource}/${provider}`, this.#baseUrl)
    for (const [name, value] of Object.entries(params))
      if (value !== undefined && value !== null)
        url.searchParams.set(name, String(value))

    for (let attempt = 0; ; attempt++) {
      const timeout = AbortSignal.timeout(this.#timeoutMs)
      let response: Response
      try {
        response = await this.#fetch(url, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${this.#token}`,
            'User-Agent': `voxpond-js/${VERSION}`
          },
          signal: options.signal
            ? AbortSignal.any([options.signal, timeout])
            : timeout
        })
      } catch (cause) {
        if (options.signal?.aborted) throw cause
        // Not retried: the API may have answered and used a credit.
        throw new VoxpondError({
          status: 0,
          type: 'ConnectionError',
          message: `No response from ${url.origin}: ${String(cause)}`,
          cause
        })
      }
      if (response.ok) return response.json()

      const error = await VoxpondError.fromResponse(response)
      const delay = retryDelay(error, attempt)
      if (delay === null || attempt >= this.#maxRetries) throw error
      await sleep(delay, options.signal)
    }
  }

  // Yields every review, comment, or post across pages, from the page or
  // cursor in params. Each page is one request and one credit, so stop early
  // with break or maxPages when you have enough. Items already seen in this
  // run are skipped, by id.
  async *paginate<V extends Provider, R extends ListResource<V>>(
    provider: V,
    resource: R,
    params: Params<V, R>,
    options: PaginateOptions = {}
  ): AsyncGenerator<Item<V, R>, void, undefined> {
    const operation = findOperation(provider, resource)
    if (!operation?.listKey)
      throw new TypeError(`${provider} ${resource} is not a list endpoint.`)
    const seen = new Set<string>()
    let query: Record<string, QueryValue> | null = {
      ...(params as Record<string, QueryValue>)
    }
    for (let pages = 1; query; pages++) {
      const data = (await this.call(provider, resource, query, options)) as
        Record<string, unknown>
      const items = (data[operation.listKey] ?? []) as Item<V, R>[]
      for (const item of items) {
        const id = (item as { id?: unknown }).id
        if (typeof id === 'string') {
          if (seen.has(id)) continue
          seen.add(id)
        }
        yield item
      }
      query = nextQuery(operation, query, data)
      if (options.maxPages !== undefined && pages >= options.maxPages) return
      if (query) await sleep(options.delayMs ?? 1000, options.signal)
    }
  }
}
