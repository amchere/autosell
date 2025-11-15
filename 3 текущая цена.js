function TEKPrice() {
  reFRESHdata();
  var url = 'https://api-seller.ozon.ru/v5/product/info/prices';

  for (var A = 0; A < lastRowApikey - 2; A++) {
    var headers = {
      'Content-Type': 'application/json',
      'Client-Id': Clientid[A][0],
      'Api-Key': Apikey[A][0]
    };
    Logger.log('Clientid[A][0]: ' + A);

    var data = {
      "filter": {
        "offer_id": [],
        "product_id": [],
        "visibility": "ALL"
      },
      "last_id": "",
      "limit": 1000
    };

    var options = {
      'method': 'post',
      'headers': headers,
      'payload': JSON.stringify(data),
      'muteHttpExceptions': true // Добавлено для обработки ошибок HTTP
    };

    // Прямой вызов URL
    var response = UrlFetchApp.fetch(url, options);
    var responseText = response.getContentText();
    Logger.log('Response: ' + responseText);

    // Парсинг ответа
    var parsedResponse = JSON.parse(responseText);

    // Обернем ответ сервера в объект с ключом "result"
    var wrappedResponse = { result: parsedResponse };

    // Проверка наличия данных
    if (wrappedResponse.result && wrappedResponse.result.items) {
      var items = wrappedResponse.result.items;
      Logger.log('Items found: ' + items.length);

      // Фильтрация items по IDValues
      var filteredItems = items.filter(item => IDValues.includes(item.product_id));
      Logger.log('Filtered items: ' + filteredItems.length);

      // Формирование выходных данных
      var allOutputArrays = findKeysAndFormArrays(wrappedResponse);
      Logger.log('allOutputArrays: ' + JSON.stringify(allOutputArrays));
      Logger.log('allOutputArrays length: ' + allOutputArrays.length);

      // Запись данных в таблицу
      writeToSheet(allOutputArrays);
    } else {
      Logger.log('No items found in the response or response is invalid.');
      Logger.log('Parsed response: ' + JSON.stringify(wrappedResponse));
    }
  }
}