import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IndexGroup, Interior, PageTitle } from '@/components/interior-frame'
import { isLocale, type Locale } from '@/i18n/config'
import { getDictionary, type Dictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import styles from '../interior.module.css'

type Category = keyof Dictionary['bookshelf']['categories']

type Book = {
  title: string
  author: string
  category: Category
  note?: Record<Locale, string>
}

const books: Book[] = [
  {
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    category: 'Finance',
    note: {
      en: 'Where it all started. Changed how I think about money and assets.',
      tr: 'Her şey burada başladı. Para ve varlıklar hakkındaki düşüncemi değiştirdi.',
    },
  },
  {
    title: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    category: 'Finance',
    note: {
      en: 'The classic on value investing. Slow to read, worth it.',
      tr: 'Değer yatırımının klasiği. Yavaş okunuyor ama değiyor.',
    },
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    note: {
      en: 'Money is more about behavior than math.',
      tr: 'Para, matematikten çok davranışla ilgili.',
    },
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Engineering',
    note: {
      en: 'The best technical book I’ve read.',
      tr: 'Okuduğum en iyi teknik kitap.',
    },
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Engineering',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self',
    note: {
      en: 'I keep going back to it.',
      tr: 'Tekrar tekrar dönüyorum.',
    },
  },
]

const categories = [...new Set(books.map((b) => b.category))]

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).bookshelf
  return pageMetadata(locale, '/bookshelf', { title, description })
}

export default async function BookshelfPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).bookshelf

  return (
    <Interior template="bookshelf">
      <header className={styles.header}>
        <PageTitle>{t.title}</PageTitle>
        <p className={styles.lede}>{t.intro}</p>
      </header>

      {categories.map((category) => (
        <IndexGroup key={category} label={t.categories[category]}>
          {books
            .filter((book) => book.category === category)
            .map((book) => (
              <article key={book.title} className={styles.book}>
                <div className={styles.bookHead}>
                  <h3>{book.title}</h3>
                  <p className={styles.author}>{book.author}</p>
                </div>
                {book.note ? <p className={styles.note}>{book.note[locale]}</p> : null}
              </article>
            ))}
        </IndexGroup>
      ))}
    </Interior>
  )
}
