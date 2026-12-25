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
  "POST /users": { status: 201, body: {} },
  "GET /transactions/public": {
    status: 200,
    body: {
      results: [
        { id: 1, description: "Dinner" },
        { id: 2, description: "Groceries" },
        { id: 3, description: "Rent" },
      ],
    },
  },
  "POST /graphql": { status: 200, body: { data: {} } },
}

export const startApp = () =>
  new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      const { pathname } = new URL(req.url, "http://localhost")
      const endpoint = endpoints[`${req.method} ${pathname}`]

      if (endpoint) {
        res.writeHead(endpoint.status, { "Content-Type": "application/json" })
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
