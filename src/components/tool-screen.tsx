import Image, { type StaticImageData } from 'next/image'
import type { ToolScreenId } from '@/lib/agent-tool'
import styles from '@/app/[locale]/projects/peron/agent-tool.module.css'
import lessonsCropDark from '../../public/agent-tool/lessons-crop-dark.webp'
import lessonsCropLight from '../../public/agent-tool/lessons-crop-light.webp'
import lessonsDark from '../../public/agent-tool/lessons-dark.webp'
import lessonsLight from '../../public/agent-tool/lessons-light.webp'
import overviewCropDark from '../../public/agent-tool/overview-crop-dark.webp'
import overviewCropLight from '../../public/agent-tool/overview-crop-light.webp'
import overviewDark from '../../public/agent-tool/overview-dark.webp'
import overviewLight from '../../public/agent-tool/overview-light.webp'
import rulesCropDark from '../../public/agent-tool/rules-crop-dark.webp'
import rulesCropLight from '../../public/agent-tool/rules-crop-light.webp'
import rulesDark from '../../public/agent-tool/rules-dark.webp'
import rulesLight from '../../public/agent-tool/rules-light.webp'

type Themes = { light: StaticImageData; dark: StaticImageData }

const shots: Record<ToolScreenId, { full: Themes; crop: Themes }> = {
  overview: {
    full: { light: overviewLight, dark: overviewDark },
    crop: { light: overviewCropLight, dark: overviewCropDark },
  },
  lessons: {
    full: { light: lessonsLight, dark: lessonsDark },
    crop: { light: lessonsCropLight, dark: lessonsCropDark },
  },
  rules: {
    full: { light: rulesLight, dark: rulesDark },
    crop: { light: rulesCropLight, dark: rulesCropDark },
  },
}

/** One framed screenshot. Both themes are in the markup; CSS shows one, so the hidden file is never requested. */
export function ToolScreen({
  screen,
  variant,
  alt,
  sizes,
  className = '',
}: {
  screen: ToolScreenId
  variant: 'full' | 'crop'
  alt: string
  sizes: string
  className?: string
}) {
  const { light, dark } = shots[screen][variant]
  return (
    <span className={`${styles.frame} ${className}`}>
      <Image className={styles.light} src={light} alt={alt} sizes={sizes} />
      <Image className={styles.dark} src={dark} alt={alt} sizes={sizes} />
    </span>
  )
}
