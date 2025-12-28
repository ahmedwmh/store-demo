'use client'

type HeadingProps = {
  className?: string
  textAlignClassName?: string
  tag?: string
  title?: React.ReactNode
  text?: React.ReactNode
  children?: React.ReactNode
}

export function Heading({
  className,
  textAlignClassName,
  tag,
  title,
  text,
  children,
}: HeadingProps) {
  return (
    <div
      className={`max-w-[50rem] mx-auto mb-12 ${
        textAlignClassName || "md:text-center"
      } lg:mb-20 ${className || ""}`}
    >
      {tag && (
        <div className="tagline mb-4 md:justify-center">{tag}</div>
      )}
      {title && <h2 className="h2">{title}</h2>}
      {text && <p className="body-2 mt-4 text-n-4">{text}</p>}
      {children}
    </div>
  )
}

