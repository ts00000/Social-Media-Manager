export async function exportCreativePNG(elementId: string, filename: string): Promise<void> {
  const { default: html2canvas } = await import('html2canvas')

  const element = document.getElementById(elementId)
  if (!element) throw new Error(`Element #${elementId} not found`)

  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: false,
    scale: 2,
    logging: false,
  })

  canvas.toBlob((blob) => {
    if (!blob) throw new Error('Failed to create PNG blob')
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}.png`
    link.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}

export async function exportCreativePDF(elementId: string, filename: string): Promise<void> {
  const { default: html2canvas } = await import('html2canvas')
  const { default: jsPDF } = await import('jspdf')

  const element = document.getElementById(elementId)
  if (!element) throw new Error(`Element #${elementId} not found`)

  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: false,
    scale: 2,
    logging: false,
  })

  const imgData = canvas.toDataURL('image/png')
  const { width, height } = canvas

  // Convert px to mm (96dpi → mm)
  const pxToMm = (px: number) => (px * 25.4) / (96 * 2)
  const widthMm = pxToMm(width)
  const heightMm = pxToMm(height)

  const pdf = new jsPDF({
    orientation: widthMm > heightMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [widthMm, heightMm],
  })

  pdf.addImage(imgData, 'PNG', 0, 0, widthMm, heightMm)
  pdf.save(`${filename}.pdf`)
}
