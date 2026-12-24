import { readFileSync } from "fs"
import { createServer } from "http"

const page = readFileSync(new URL("./index.html", import.meta.url), "utf8")

const endpoints = {
  "GET /users": {
    status: 200,
    body: {
      results: ["Ana", "Ben", "Cam", "Dee", "Eli", "Fay"].map((name) => ({
        name,
      })),
    },
  },
  "POST /users": { status: 201, body: { name: "Bob" } },
  "POST /login": { status: 200, body: { username: "jdoe" } },
  "GET /transactions/public": {
    status: 200,
    body: { results: [{ id: 1 }, { id: 2 }, { id: 3 }] },
  },
  "POST /bankaccounts": {
    status: 200,
    body: { data: { listBankAccount: [{ id: 1 }], total: 1 } },
  },
  "POST /graphql": { status: 200, body: { data: {} } },
}

export const startApp = () =>
  new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      const { pathname } = new URL(req.url, "http://localhost")
      const endpoint = endpoints[`${req.method} ${pathname}`]

      if (endpoint) {
        res.writeHead(endpoint.status, {
          "Content-Type": "application/json",
          // Fixed, so a test can tell when an intercept has replaced it.
          Date: "Thu, 01 Jan 2026 00:00:00 GMT",
        })
        res.end(JSON.stringify(endpoint.body))
      } else if (req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html" })
        res.end(page)
      } else {
        res.writeHead(404).end()
      }
    })

    server.on("error", reject)
    server.listen(0, () => {
      resolve(`http://localhost:${server.address().port}`)
    })
  })
