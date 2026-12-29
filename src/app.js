import http from "node:http";

const MAX_NAME = 100;

function json(res, status, body) {
	res.writeHead(status, { "content-type": "application/json" });
	res.end(JSON.stringify(body));
}

export function handle(req, res) {
	let url;
	try {
		// Prefix, not base: "//x" must stay a path (404), not become a host.
		url = new URL("http://localhost" + req.url);
	} catch {
		json(res, 400, { error: "bad request" });
		return;
	}
	if (req.method === "GET") {
		if (url.pathname === "/") {
			json(res, 200, { name: "cyrus-sandbox-two" });
			return;
		}
		if (url.pathname === "/health") {
			json(res, 200, { status: "ok" });
			return;
		}
		if (url.pathname === "/hello") {
			const name = (url.searchParams.get("name") ?? "").trim();
			if (name === "") {
				json(res, 400, { error: "name is required" });
			} else if ([...name].length > MAX_NAME) {
				json(res, 400, { error: `name too long (max ${MAX_NAME})` });
			} else {
				json(res, 200, { hello: name });
			}
			return;
		}
	}
	json(res, 404, { error: "not found" });
}

export function createServer() {
	return http.createServer(handle);
}
