import { siteName, siteUrl } from '../data/links.ts'

export type EmailRow = { label: string; value: string; isMain?: boolean }

export type EmailBlock =
    | { kind: 'text'; text: string }
    | { kind: 'rows'; rows: EmailRow[] }
    | { kind: 'quote'; label: string; text: string }
    | { kind: 'link'; label: string; url: string }
    | { kind: 'signature'; name: string }

type Heading = { text: string; isScript?: boolean }

type Layout = { language: string; subject: string; heading: Heading; blocks: EmailBlock[] }

function plainBlock(block: EmailBlock) {
    switch (block.kind) {
        case 'text':
            return block.text
        case 'rows':
            return block.rows.map(({ label, value }) => `${label}: ${value}`).join('\n')
        case 'quote':
            return `${block.label}:\n${block.text.replace(/^/gm, '> ')}`
        case 'link':
            return `${block.label}: ${block.url}`
        case 'signature':
            return `${block.name}\n${siteName}`
    }
}

const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
}

const escaped = (text: string) => text.replace(/[&<>"']/g, (character) => entities[character])

const wrapping = 'white-space: pre-line; overflow-wrap: anywhere; word-break: break-word'

const sans = "Jost, Futura, 'Century Gothic', Roboto, Arial, sans-serif"
const script = `'Snell Roundhand', 'Pinyon Script', ${sans}`

// Sent emails keep loading these files, so their addresses must not change.
const fontFace = (family: string, file: string, characters: string) =>
    `@font-face { font-family: '${family}'; src: url('${siteUrl}/email/${file}.woff2') format('woff2'); font-weight: 100 900; unicode-range: ${characters} }`

const latin = 'U+0000-00FF, U+2000-206F, U+20AC'
const latinExtended = 'U+0100-02FF, U+1E00-1EFF'

const fontFaces = [
    fontFace('Jost', 'jost-latin-wght-normal', latin),
    fontFace('Jost', 'jost-latin-ext-wght-normal', latinExtended),
    fontFace('Pinyon Script', 'pinyon-script-latin-400-normal', latin),
    fontFace('Pinyon Script', 'pinyon-script-latin-ext-400-normal', latinExtended),
].join('\n')

const htmlHeading = ({ text, isScript }: Heading) =>
    `<h1 style="margin: 0 0 16px; font: ${isScript ? `400 34px/1.25 ${script}` : `500 26px/1.25 ${sans}`}">${escaped(text)}</h1>`

const htmlRow = ({ label, value, isMain }: EmailRow) =>
    `<div style="padding: 7px 0; line-height: 1.35">${escaped(label)}<br><strong style="font-weight: 600; ${isMain ? 'font-size: 20px; ' : ''}${wrapping}">${escaped(value)}</strong></div>`

function htmlBlock(block: EmailBlock) {
    switch (block.kind) {
        case 'text':
            return `<p style="margin: 0 0 20px; white-space: pre-line">${escaped(block.text)}</p>`
        case 'rows':
            return `<div style="margin: 0 0 24px; padding: 13px 20px; border-radius: 2px; background: #879ead">${block.rows.map(htmlRow).join('')}</div>`
        case 'quote':
            return `<div style="margin: 0 0 20px">${escaped(block.label)}<blockquote style="margin: 4px 0 0; padding: 0 0 0 12px; border-left: 3px solid #879ead; ${wrapping}">${escaped(block.text)}</blockquote></div>`
        case 'link':
            return `<p style="margin: 0 0 24px"><a href="${escaped(block.url)}" style="display: block; padding: 14px 20px; border-radius: 2px; background: #352820; color: #e5e3da; text-align: center; text-decoration: none">${escaped(block.label)}</a></p>`
        case 'signature':
            return `<p style="margin: 0"><span style="font: 400 30px/1.3 ${script}">${escaped(block.name)}</span><br>${siteName}</p>`
    }
}

export const layOutEmail = ({ language, subject, heading, blocks }: Layout) => ({
    subject,
    text: [heading.text, ...blocks.map(plainBlock)].join('\n\n'),
    html: `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light">
<title>${escaped(subject)}</title>
<style>
${fontFaces}
</style>
</head>
<body style="margin: 0; background: #d2ccc2">
<div style="padding: 20px 12px; background: #d2ccc2; color: #352820; font: 400 16px/1.5 ${sans}">
<div style="max-width: 480px; margin: 0 auto; border-radius: 4px; overflow: hidden; background: #e5e3da">
<div style="padding: 24px; background: #29211c; color: #e5e3da; text-align: center"><img src="${siteUrl}/email/logo.png" alt="${siteName}" width="246" height="72" style="display: inline-block; max-width: 100%; height: auto; vertical-align: top"></div>
<div style="padding: 32px 24px 28px">
${[htmlHeading(heading), ...blocks.map(htmlBlock)].join('\n')}
</div>
</div>
</div>
</body>
</html>`,
})
