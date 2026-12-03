import { useEffect } from 'react'

const DEFAULT_DESCRIPTION =
  'Free course materials shared by students across Canada, plus interactive learning modules: notes, past exams, study guides and hands-on lessons for high school, college and university.'

function setDescription(text: string) {
  let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = 'description'
    document.head.appendChild(tag)
  }
  tag.content = text
}

export function usePageTitle(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | NorthShelf` : 'NorthShelf'
    setDescription(description ?? DEFAULT_DESCRIPTION)
  }, [title, description])
}
