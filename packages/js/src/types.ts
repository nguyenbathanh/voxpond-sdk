import type { components, paths } from './types.gen.js'

type ApiPath = Extract<keyof paths, `/api/${string}/${string}`>
type ProviderOf<P> = P extends `/api/${string}/${infer V}` ? V : never
type ResourceOf<P> = P extends `/api/${infer R}/${string}` ? R : never
type PathOf<V extends string, R extends string> = Extract<
  ApiPath,
  `/api/${R}/${V}`
>
type Get<V extends string, R extends string> = paths[PathOf<V, R>]['get']

// Provider slug, such as "shopee" or "google-play".
export type Provider = ProviderOf<ApiPath>

// Resources a provider supports, such as "reviews" or "details".
export type Resource<V extends Provider> = ResourceOf<
  Extract<ApiPath, `/api/${string}/${V}`>
>

// Query parameters of one endpoint.
export type Params<V extends Provider, R extends Resource<V>> = NonNullable<
  Get<V, R>['parameters']['query']
>

// Response body of one endpoint.
export type Result<
  V extends Provider,
  R extends Resource<V>
> = Get<V, R>['responses'][200]['content']['application/json']

export type ListResource<V extends Provider> = Extract<
  Resource<V>,
  'reviews' | 'comments' | 'posts'
>

// One review, comment, or post of a list endpoint.
export type Item<V extends Provider, R extends ListResource<V>> =
  Result<V, R> extends Record<R, readonly (infer I)[]> ? I : never

export type Schemas = components['schemas']

export type RequestOptions = {
  // Cancels the request and any retry wait.
  signal?: AbortSignal
}

export type PaginateOptions = RequestOptions & {
  // Stops after this many pages. Each page is one request and one credit.
  maxPages?: number
  // Wait between pages in milliseconds. The API allows 1 request per second
  // per provider. Default 1000.
  delayMs?: number
}

type CamelCase<S extends string> = S extends `${infer H}-${infer T}`
  ? `${H}${Capitalize<CamelCase<T>>}`
  : S

export type ProviderClient<V extends Provider> = {
  readonly [R in Resource<V>]: (
    params: Params<V, R>,
    options?: RequestOptions
  ) => Promise<Result<V, R>>
}

// client.shopee.reviews(...), client.googlePlay.details(...), and so on.
export type ProviderClients = {
  readonly [V in Provider as CamelCase<V>]: ProviderClient<V>
}
