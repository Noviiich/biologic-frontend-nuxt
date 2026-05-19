// utils/reports/downloadStickers.ts

import type ExcelJS from 'exceljs'

import createExcel from './createExcel'
import downloadXLSX from './downloadXLSX'
import {
  changeMargins,
  changeFitToWidth,
} from './changePrintOptions'
import { stickerMargins } from './printMargins'

type StickerValue = string | number | boolean | null | undefined
export type StickerData = StickerValue[][]

type BorderSide = 'top' | 'bottom' | 'left' | 'right'

const cellParameters = {
  height: 14.25,
  width: {
    1: 20.25 + 1.7,
    2: 24.75 + 1.7,
    3: 1.75 + 1.7,
  } as Record<number, number>,
}

const borderDoubleStyle: Partial<ExcelJS.Border> = {
  style: 'double',
  color: { argb: '000000' },
}

/**
 * Добавляет двойную границу к существующей ячейке для конкретной стороны.
 */
function appendDoubleBorder(
  cell: ExcelJS.Cell,
  borderSide: BorderSide,
): void {
  cell.border = {
    ...cell.border,
    [borderSide]: borderDoubleStyle,
  }
}

/**
 * Создает отчет с парами стикеров.
 */
async function createStickers(
  dataSticker: StickerData,
  numPairs = 2,
): Promise<ExcelJS.Workbook> {
  const { workbook, sheet } = await createExcel()

  const numRows = dataSticker[0]?.length ?? 0
  const numColumns = 2

  let startRow = 1

  const columnSeparatorIndex = numColumns + 1

  sheet.getColumn(columnSeparatorIndex).width =
    cellParameters.width[columnSeparatorIndex]

  changeMargins(sheet, stickerMargins)
  changeFitToWidth(sheet, true)

  for (let pair = 1; pair <= numPairs; pair++) {
    let currentRow = 1

    for (let row = startRow; row < startRow + numRows; row++) {
      const firstRow = currentRow === 1
      const endRow = currentRow === numRows

      for (let column = 1; column <= numColumns; column++) {
        const firstColumn = column === 1
        const endColumn = column === 2

        const secondColumnIndex = column + numColumns + 1

        sheet.getRow(row).height = cellParameters.height
        sheet.getColumn(column).width = cellParameters.width[column]
        sheet.getColumn(secondColumnIndex).width = cellParameters.width[column]

        const firstCell = sheet.getCell(row, column)
        const secondCell = sheet.getCell(row, secondColumnIndex)

        for (const cell of [firstCell, secondCell]) {
          cell.value = dataSticker[column - 1]?.[currentRow - 1] ?? '—'

          cell.style = {
            font: {
              name: 'Arial',
              size: 11,
            },
            alignment: {
              horizontal: 'left',
              vertical: 'top',
              wrapText: true,
            },
            border: {
              top: {
                style: 'thin',
                color: { argb: '000000' },
              },
              bottom: {
                style: 'thin',
                color: { argb: '000000' },
              },
              left: {
                style: 'thin',
                color: { argb: '000000' },
              },
              right: {
                style: 'thin',
                color: { argb: '000000' },
              },
            },
          }
        }

        if (firstRow || endRow) {
          firstCell.font = {
            ...firstCell.font,
            bold: true,
          }

          secondCell.font = {
            ...secondCell.font,
            bold: true,
          }
        }

        if (firstRow) {
          appendDoubleBorder(firstCell, 'top')
          appendDoubleBorder(secondCell, 'top')
        } else if (endRow) {
          appendDoubleBorder(firstCell, 'bottom')
          appendDoubleBorder(secondCell, 'bottom')
        } else if (firstColumn) {
          appendDoubleBorder(firstCell, 'left')
          appendDoubleBorder(secondCell, 'left')
        } else if (endColumn) {
          appendDoubleBorder(firstCell, 'right')
          appendDoubleBorder(secondCell, 'right')
        }
      }

      currentRow += 1
    }

    startRow += numRows + 1
  }

  return workbook
}

export async function downloadStickers(
  title: string,
  dataSticker: StickerData,
): Promise<void> {
  const workbook = await createStickers(dataSticker)
  await downloadXLSX(title, workbook)
}