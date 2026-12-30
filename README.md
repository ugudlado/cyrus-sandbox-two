# cyrus-sandbox-two

Second throwaway app that self-hosted Cyrus may change during multi-repo testing (PLAN.md A24 in ugudlado/kittu). Run `npm test`.

## Endpoints

All responses are JSON.

- `GET /` answers `{"name":"cyrus-sandbox-two"}`.
- `GET /hello?name=Ada` answers `{"hello":"Ada"}`. The name is trimmed first.
  - Missing, empty or whitespace-only name: `400` `{"error":"name is required"}`.
  - More than 100 characters (Unicode code points): `400` `{"error":"name too long (max 100)"}`.
- `GET /health` answers `{"status":"ok"}`.
- Anything else answers `404` `{"error":"not found"}`.

## Examples

```sh
$ curl -i http://localhost:3000/
HTTP/1.1 200 OK
content-type: application/json

{"name":"cyrus-sandbox-two"}

$ curl -i "http://localhost:3000/hello?name=Ada"
HTTP/1.1 200 OK
content-type: application/json

{"hello":"Ada"}

$ curl -i http://localhost:3000/health
HTTP/1.1 200 OK
content-type: application/json

{"status":"ok"}
```

A missing name:

```sh
$ curl -i http://localhost:3000/hello
HTTP/1.1 400 Bad Request
content-type: application/json

{"error":"name is required"}
```
