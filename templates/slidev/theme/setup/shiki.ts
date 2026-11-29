import { defineShikiSetup } from '@slidev/types'

// Code in Ink and greys only; the stock themes colour keywords blue and purple. Values from tokens/omics.css.
const omics = {
  name: 'omics-os',
  type: 'light',
  colors: { 'editor.background': '#F2F2F2', 'editor.foreground': '#121212' },
  tokenColors: [
    { settings: { foreground: '#121212' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#8C8C8C' } },
    { scope: ['string', 'constant', 'constant.numeric', 'constant.language'], settings: { foreground: '#404040' } },
    { scope: ['keyword', 'storage', 'entity.name.function', 'support.function'], settings: { foreground: '#121212', fontStyle: 'bold' } },
    { scope: ['punctuation', 'keyword.operator', 'variable.parameter'], settings: { foreground: '#636363' } },
  ],
}

export default defineShikiSetup(() => ({ themes: { light: omics, dark: omics } }))
