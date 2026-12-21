const url = /((?:https:\/\/|mailto:)\S*[^\s.,])/

export default function TextWithLinks({ text }: { text: string }) {
    return text.split(url).map((part, index) =>
        url.test(part) ? (
            <a key={index} href={part} className="text-link">
                {part.replace('mailto:', '')}
            </a>
        ) : (
            part
        ),
    )
}
