export const useMonthName = () => {
  const months = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь'
  ]

  const getMonthName = (month: number | string | null | undefined) => {
    const monthNumber = Number(month)

    if (!monthNumber || monthNumber < 1 || monthNumber > 12) {
      return ''
    }

    return months[monthNumber - 1]
  }

  return {
    getMonthName
  }
}