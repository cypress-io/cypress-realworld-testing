import algoliasearch from "algoliasearch"
import searchIndex from "../public/search-index.json"
require("dotenv").config()

const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.ALGOLIA_ADMIN_KEY
)

const index = client.initIndex("real_world_testing")

index
  .replaceAllObjects(searchIndex, {
    autoGenerateObjectIDIfNotExist: true,
  })
  .catch(({ name, status, message }) => {
    console.error("Couldn't update the Algolia index:", name, status, message)
    process.exit(1)
  })
