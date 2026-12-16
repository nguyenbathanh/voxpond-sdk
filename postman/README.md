# Postman collection

`voxpond.postman_collection.json` holds every Voxpond API endpoint, one folder per platform, with example responses. It is generated from [`../openapi/openapi.json`](../openapi/openapi.json).

1. In Postman, choose Import and select `voxpond.postman_collection.json`.
2. Open the collection's Variables tab and set `bearerToken` to your API token from the [Voxpond dashboard](https://voxpond.com/dashboard). `baseUrl` is `https://voxpond.com`.
3. Pick a request, set `id` to an ID or URL, and send it.

Each successful request uses one credit. See the [API docs](https://voxpond.com/docs) for accepted `id` forms and paging.
