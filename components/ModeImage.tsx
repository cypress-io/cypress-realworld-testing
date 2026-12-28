import Image, { ImageProps } from "next/image"

type Props = ImageProps & { src: string; darkSrc: string; alt: string }

// Both images are in the page, and CSS shows the one for the mode, so the
// first paint already has the right one.
export default function ModeImage({ src, darkSrc, alt, ...props }: Props) {
  return (
    <>
      <span className="flex dark:hidden">
        <Image src={src} alt={alt} {...props} />
      </span>
      <span className="hidden dark:flex">
        <Image src={darkSrc} alt={alt} {...props} />
      </span>
    </>
  )
}
