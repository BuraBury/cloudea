// The other parts of an error can repeat what a client wrote.
function errorCause(error: unknown): string {
    const { code, name } = Object(error)
    // The code of a timeout is a number that says less than its name.
    return typeof code === 'string' && code ? code : name
}

export const logError = (message: string, error: unknown) =>
    console.error(message, errorCause(error))
