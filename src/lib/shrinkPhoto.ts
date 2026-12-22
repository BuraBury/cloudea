const longestSide = 1600
const quality = 0.8

// Drawing the photo again also leaves out its hidden details, such as where it was taken.
export async function shrinkPhoto(file: Blob): Promise<Blob> {
    const image = await createImageBitmap(file)
    const scale = Math.min(1, longestSide / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))

    const context = canvas.getContext('2d')!
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (photo) => (photo ? resolve(photo) : reject(new Error('The photo is empty'))),
            'image/jpeg',
            quality,
        )
    })
}
