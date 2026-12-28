import Image, { ImageProps } from "next/image"
import ModeImage from "../ModeImage"

// Icons whose outlines vanish on the dark page have a -dark version.
const HAS_DARK_VERSION = ["testing-foundations"]

type Props = Omit<ImageProps, "src"> & { course: string; alt: string }

export default function CourseIcon({ course, alt, ...props }: Props) {
  const src = `/images/home/course-icons/${course}.svg`
  return HAS_DARK_VERSION.includes(course) ? (
    <ModeImage
      src={src}
      darkSrc={`/images/home/course-icons/${course}-dark.svg`}
      alt={alt}
      {...props}
    />
  ) : (
    <Image src={src} alt={alt} {...props} />
  )
}
