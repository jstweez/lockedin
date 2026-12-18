import { Link, type LinkProps } from 'react-router'
import { cva, cx } from 'styled-system/css'

const link = cva({
  base: {
    display: 'inline-block',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), color .2s, opacity .2s',
    _active: { transform: 'scale(.96)' },
    _focusVisible: { outline: '2px solid token(colors.accentLight)', outlineOffset: '3px', borderRadius: '4px' },
  },
  variants: {
    tone: {
      // Stands out from the gray text around it, such as "Create an account".
      strong: { color: 'white', fontWeight: 600, _hover: { opacity: 0.8 } },
      // A quiet way out, such as "I already have an account".
      quiet: { color: 'subtle', _hover: { color: 'soft' } },
    },
  },
  defaultVariants: { tone: 'strong' },
})

/** A link in a line of text. */
export function TextLink({ tone, className, ...props }: LinkProps & { tone?: 'strong' | 'quiet' }) {
  return <Link className={cx(link({ tone }), className)} {...props} />
}
