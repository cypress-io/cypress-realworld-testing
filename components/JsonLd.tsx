type Props = {
  data: Record<string, unknown>
}

// Render this in the page body. next/head puts its children ahead of the scripts
// in _document.js, and Osano has to be the first script on the page.
export default function JsonLd({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Keeps a "</script>" in the data from closing this tag.
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
