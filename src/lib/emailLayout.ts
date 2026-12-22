export type EmailBlock =
    | { kind: 'text'; text: string }
    | { kind: 'rows'; rows: { label: string; value: string }[] }
    | { kind: 'quote'; label: string; text: string }
    | { kind: 'link'; label: string; url: string }

type Layout = { language: string; subject: string; blocks: EmailBlock[] }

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

const labelled = (label: string, value: string) =>
    `<div style="margin: 0 0 12px">${escaped(label)}<br><strong style="${wrapping}">${escaped(value)}</strong></div>`

function htmlBlock(block: EmailBlock) {
    switch (block.kind) {
        case 'text':
            return `<p style="margin: 0 0 20px; white-space: pre-line">${escaped(block.text)}</p>`
        case 'rows':
            return `<div style="margin: 0 0 20px">${block.rows
                .map(({ label, value }) => labelled(label, value))
                .join('')}</div>`
        case 'quote':
            return `<div style="margin: 0 0 20px">${escaped(block.label)}<blockquote style="margin: 4px 0 0; padding: 0 0 0 12px; border-left: 3px solid #879ead; ${wrapping}">${escaped(block.text)}</blockquote></div>`
        case 'link':
            return `<p style="margin: 0 0 20px"><a href="${escaped(block.url)}" style="display: inline-block; padding: 12px 20px; border-radius: 24px; background: #352820; color: #ffffff; text-decoration: none">${escaped(block.label)}</a></p>`
    }
}

export const layOutEmail = ({ language, subject, blocks }: Layout) => ({
    subject,
    text: blocks.map(plainBlock).join('\n\n'),
    html: `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${escaped(subject)}</title>
</head>
<body style="margin: 0; padding: 20px; background: #ffffff; color: #352820; font: 16px/1.5 sans-serif">
<div style="max-width: 480px; margin: 0 auto">
${blocks.map(htmlBlock).join('\n')}
</div>
</body>
</html>`,
})
