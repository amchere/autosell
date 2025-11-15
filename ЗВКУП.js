function ЗАКУП() {


  var fileName = "ЗАКУП"; // Имя файла
  var files = DriveApp.getFilesByName(fileName); // Ищем файл с именем "ЗАКУП"
  var spreadsheet;

  // Проверяем, существует ли файл с таким именем
  if (files.hasNext()) {
    // Если файл существует, открываем его
    var file = files.next();
    spreadsheet = SpreadsheetApp.openById(file.getId());
  } else {
    // Если файл не существует, создаем новый
    spreadsheet = SpreadsheetApp.create(fileName);
  }

  // Очищаем лист (если данные уже есть)
  var sheet = spreadsheet.getActiveSheet();
  sheet.clear(); // Очищаем весь лист

  // Заголовки столбцов
  var headers = ["Offer ID", "Ссылка на закуп", "Цена в юанях", "Разница"];
  sheet.appendRow(headers);

  // Получаем данные из dataObjects
  var sell90 = dataObjects['result.sell90'];
  var stocksPresent = dataObjects['result.items.stocks.stocks.present'];
  var stocksComing = dataObjects['result.items.stocks.coming'];
  var purchaseLink = dataObjects['ссылка на закуп'];
  var priceYuan = dataObjects['цена юань'];
  var offerId = dataObjects['offer_id'];

  // Проверяем, что массивы имеют одинаковую длину
  if (sell90.length === stocksPresent.length && sell90.length === stocksComing.length && sell90.length === purchaseLink.length && sell90.length === priceYuan.length && sell90.length === offerId.length) {
    // Проходим по каждому элементу массивов
    for (var i = 0; i < sell90.length; i++) {
      // Проверяем условие
      if (sell90[i] > stocksPresent[i] + stocksComing[i]) {
        // Вычисляем разницу
        var difference = sell90[i] - stocksPresent[i] - stocksComing[i];

        // Записываем данные в таблицу
        var rowData = [offerId[i], purchaseLink[i], priceYuan[i], difference];
        sheet.appendRow(rowData);
      }
    }
  } else {
    Logger.log("Ошибка: массивы имеют разную длину");
    return;
  }

  // Получаем URL таблицы
  var spreadsheetUrl = spreadsheet.getUrl();

  // Выводим HTML-интерфейс с ссылкой на таблицу
  var htmlOutput = HtmlService.createHtmlOutput(
    '<html><body>' +
    '<p>Таблица "ЗАКУП" успешно обновлена.</p>' +
    '<p><a href="' + spreadsheetUrl + '" target="_blank">Открыть таблицу</a></p>' +
    '</body></html>'
  )
  .setWidth(400) // Ширина окна
  .setHeight(200); // Высота окна

  // Отображаем интерфейс
  SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Ссылка на таблицу');
}