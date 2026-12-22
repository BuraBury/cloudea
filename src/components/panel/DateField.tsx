import TextField from '../TextField.tsx'

type Props = { label: string; value: string; min: string; onChange: (date: string) => void }

export default function DateField({ onChange, ...input }: Props) {
    return (
        <TextField
            {...input}
            type="date"
            required
            onChange={(event) => onChange(event.target.value)}
        />
    )
}
