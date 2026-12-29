import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/app.js";

let server;
let base;
before(async () => {
	server = createServer();
	await new Promise((r) => server.listen(0, r));
	base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("GET / returns the app name", async () => {
	const res = await fetch(`${base}/`);
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { name: "cyrus-sandbox-two" });
});

test("unknown path returns 404", async () => {
	const res = await fetch(`${base}/nope`);
	assert.equal(res.status, 404);
});

async function get(path) {
	const res = await fetch(`${base}${path}`);
	return { res, body: await res.json() };
}

test("GET /?x=1 still returns the app name", async () => {
	const { res, body } = await get("/?x=1");
	assert.equal(res.status, 200);
	assert.deepEqual(body, { name: "cyrus-sandbox-two" });
});

test("GET /hello greets the name", async () => {
	const { res, body } = await get("/hello?name=Ada");
	assert.equal(res.status, 200);
	assert.equal(res.headers.get("content-type"), "application/json");
	assert.deepEqual(body, { hello: "Ada" });
});

test("GET /hello trims the name", async () => {
	const { res, body } = await get("/hello?name=%20Ada%20");
	assert.equal(res.status, 200);
	assert.deepEqual(body, { hello: "Ada" });
});

test("GET /hello accepts a non-ASCII name", async () => {
	const { res, body } = await get("/hello?name=%C3%A9");
	assert.equal(res.status, 200);
	assert.deepEqual(body, { hello: "é" });
});

for (const [label, path] of [
	["missing", "/hello"],
	["blank", "/hello?name="],
	["whitespace-only", "/hello?name=%20%20"],
]) {
	test(`GET /hello with ${label} name returns 400`, async () => {
		const { res, body } = await get(path);
		assert.equal(res.status, 400);
		assert.deepEqual(body, { error: "name is required" });
	});
}

test("GET /hello accepts 100 characters and rejects 101", async () => {
	const ok = await get(`/hello?name=${"a".repeat(100)}`);
	assert.equal(ok.res.status, 200);
	assert.deepEqual(ok.body, { hello: "a".repeat(100) });
	const long = await get(`/hello?name=${"a".repeat(101)}`);
	assert.equal(long.res.status, 400);
	assert.deepEqual(long.body, { error: "name too long (max 100)" });
});

test("GET /hello counts code points, not UTF-16 units", async () => {
	const name = "😀".repeat(100);
	const ok = await get(`/hello?name=${encodeURIComponent(name)}`);
	assert.equal(ok.res.status, 200);
	assert.deepEqual(ok.body, { hello: name });
	const long = await get(`/hello?name=${encodeURIComponent(name + "😀")}`);
	assert.equal(long.res.status, 400);
});

test("GET /health returns ok, with or without a query", async () => {
	for (const path of ["/health", "/health?x=1"]) {
		const { res, body } = await get(path);
		assert.equal(res.status, 200);
		assert.equal(res.headers.get("content-type"), "application/json");
		assert.deepEqual(body, { status: "ok" });
	}
});

test("POST /hello and //hello return 404", async () => {
	const post = await fetch(`${base}/hello?name=Ada`, { method: "POST" });
	assert.equal(post.status, 404);
	const { res } = await get("//hello?name=Ada");
	assert.equal(res.status, 404);
});
