import Head from "next/head"
import { SitePage } from "../utils/sitePages"
import { markdownPath, pageUrl } from "../utils/siteUrl"

const SOCIAL_IMAGE = pageUrl("/images/social/twitter-card.jpg")

export default function PageMeta({ path, title, description }: SitePage) {
  const url = pageUrl(path)

  return (
    <Head>
      <title>{`${title} | Cypress Testing Tools`}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link
        rel="alternate"
        type="text/markdown"
        href={pageUrl(markdownPath(path))}
      />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Real World Testing with Cypress" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={SOCIAL_IMAGE} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={SOCIAL_IMAGE} />
    </Head>
  )
}
