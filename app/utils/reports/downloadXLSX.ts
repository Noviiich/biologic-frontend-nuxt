import type ExcelJS from 'exceljs'

/**
 * Скачивает Excel-файл с указанным названием.
 * @param title Название файла.
 * @param workbook Книга Excel.
 */
export default async function downloadXLSX(
  title: string,
  workbook: ExcelJS.Workbook,
): Promise<void> {
  try {
    const buffer = await workbook.xlsx.writeBuffer()

    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${title}.xlsx`
    link.click()

    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Ошибка при создании файла:', error)
    alert('Ошибка при создании файла')
  }
}