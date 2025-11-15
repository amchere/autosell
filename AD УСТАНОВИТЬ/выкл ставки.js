function setDRR() {

var columnIndex = sheetHeaders.indexOf('продвижение') + 1;
  var startRow = 1 + onerow;
  var endRow = lastRowOZON;
  Logger.log("sheetHeaders : " + sheetHeaders);
Logger.log("columnIndex : " + columnIndex);
Logger.log("startRow : " + startRow);
Logger.log("endRow : " + endRow);

  // Закрашиваем ячейки зеленым цветом
  sheetOZON.getRange(startRow, columnIndex, endRow - startRow + 1).setBackground('green');








  var recommendedBids = dataObjects['recommendedBids'].map(Number);
  var uniqueKAB = [...new Set(KAB)]; // Получаем уникальные значения KAB
  var tokens = TOKEN(); // Получаем массив токенов
  Logger.log("TOKEN : " + JSON.stringify(tokens));

  for (var i = 0; i < uniqueKAB.length; i++) {
    var bidsArray = []; // Массив для хранения объектов с bid и sku
    var accessTokenValue = tokens[i];
    // Проходим по всему массиву KAB
    for (var j = 0; j < IDSKU.length; j++) {
      // Если KAB[j] равно uniqueKAB[i], создаем объект bid и добавляем его в массив
      if (KAB[j] === uniqueKAB[i]) {

var bidValue = recommendedBids[j] >= 10.5 ? recommendedBids[j] : 10.5;

////////экспмремент 11,06   *2
bidValue =bidValue;// * 2;
  

        var bidObject = {
          "bid": bidValue, // или другое значение bid, если оно доступно
          "sku": IDSKU[j].toString()
        };
        bidsArray.push(bidObject);
      }
    }
 Logger.log("bidsArray : " + JSON.stringify(bidsArray));
    // Формируем тело запроса
    var data = {
      "bids": bidsArray
    };

    // Заголовки запроса
    var headers = {
      'Authorization': "Bearer " + accessTokenValue,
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
    var response = UrlFetchApp.fetch("https://api-performance.ozon.ru:443/api/client/campaign/search_promo/v2/bids/set", options);
      Logger.log("response : " + JSON.stringify(response));
      Logger.log("response2 : " + (response));
      //Logger.log("accessTokenValue : " + (accessTokenValue));

// Формируем массив SKU из bidsArray для отключения продуктов
    var skusToDisable = bidsArray.map(function(bidObject) {
      return bidObject.sku;
    });

    // Формируем тело запроса для отключения продуктов
    var disableData = {
      "skus": skusToDisable
    };

    // Опции запроса для отключения продуктов
    var disableOptions = {
      'method': 'POST',
      'contentType': 'application/json',
      'headers': headers,
      'payload': JSON.stringify(disableData),
      'muteHttpExceptions': true
    };

    // Отправляем запрос на отключение продуктов и получаем ответ
    var responseDisable = UrlFetchApp.fetch("https://api-performance.ozon.ru:443/api/client/search_promo/product/disable", disableOptions);
    Logger.log("responseDisable : " + JSON.stringify(responseDisable));






  }
}
