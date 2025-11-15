function AdOnn(KAB1,IDSKU1) {
 KABon=KAB1
 IDSKUon=IDSKU1.toString()

var columnIndex = sheetHeaders.indexOf('продвижение') + 1;

  // Находим строку, где IDSKU1 присутствует в массиве IDSKU
  var rowIndex = IDSKU.indexOf(IDSKU1) + onerow+1;

  // Закрашиваем ячейку в этом столбце красным цветом
  sheetOZON.getRange(rowIndex, columnIndex).setBackground('red');
Logger.log("IDSKU1 : " + IDSKU1);
Logger.log("columnIndex : " + columnIndex);
Logger.log("rowIndex : " + rowIndex);


  var tokens = TOKEN(); // Получаем массив токенов
 // Logger.log("KAB : " + KABon);
 //   Logger.log("IDSKUon : " + IDSKUon);

    // Формируем тело запроса
    var data = {
"skus": [
IDSKUon
]
}

    // Заголовки запроса
    var headers = {
      'Authorization': "Bearer " + tokens[KABon],
      "Content-Type": "application/json"
    };

    // Опции запроса
    var options = {
      'method': 'POST',
      'contentType': 'application/json',
      'headers': headers,
      'payload': JSON.stringify(data),
      'muteHttpExceptions': true
    };

    // Отправляем запрос и получаем ответ
    var response = UrlFetchApp.fetch("https://api-performance.ozon.ru:443/api/client/search_promo/product/enable", options);
      Logger.log("response : " + JSON.stringify(response));
      Logger.log("response2 : " + (response));




  
}
