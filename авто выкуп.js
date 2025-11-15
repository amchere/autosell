function autosell14() {
  // Получаем текущую дату
  const today = new Date();
  const dayOfMonth = today.getDate(); // День месяца (1-31)

  // Проверяем, выполняется ли функция в нужные дни
  if ((dayOfMonth >= 1 && dayOfMonth <= 3) || (dayOfMonth >= 14 && dayOfMonth <= 17)) {
    var sell14 = dataObjects['result.sell7'].map(Number);
    var STOK = dataObjects["result.items.stocks.stocks.present"].map(Number);
    var htmlOutput = HtmlService.createHtmlOutput('<ul>');

    for (var i = 0; i < IDSKU.length; i++) {
      if (sell14[i] == 0 && STOK[i] > 0) {
        htmlOutput.append('<li><a href="https://www.ozon.ru/product/' + IDSKU[i] + '" target="_blank">Product ' + IDSKU[i] + '</a></li>');
      }
    }

    htmlOutput.append('</ul>');
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Выкупить товар, не продающийся 14 дней!');
  } else {
    // Если день не подходит, выводим сообщение
    SpreadsheetApp.getUi().alert('Функция Выкупить товар, не продающийся 14 дней! доступна только с 1 по 3 и с 14 по 17 число месяца.');
  }
}