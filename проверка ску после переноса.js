function checkProductMatches() {
  var offerIds = dataObjects['offer_id'];
  const productColumn = sheetHeaders.indexOf("product_id") + 1;
  const kabColumn = sheetHeaders.indexOf("KAB") + 1; // Колонка для записи KAB

  let lastId = "";
  let apiProducts = [];
  let processedCount = 0; // Счетчик обработанных записей

  // Получаем все продукты из API
  do {
    const payload = {
      "filter": {"visibility": "ALL"},
      "last_id": lastId,
      "limit": 1000
    };
    
    const options = {
      "method": "POST",
      "headers": {
        "Content-Type": "application/json",
        "Client-Id": Clientid[0][0],
        "Api-Key": Apikey[0][0]
      },
      "payload": JSON.stringify(payload),
      'muteHttpExceptions': true
    };
    
    const response = UrlFetchApp.fetch("https://api-seller.ozon.ru/v3/product/list", options);
    const responseData = JSON.parse(response.getContentText());
    apiProducts = apiProducts.concat(responseData.result.items);
    lastId = responseData.result.last_id || "";
  } while(lastId);

  // Создаем карту соответствия offer_id -> product_id
  const offerProductMap = {};
  apiProducts.forEach(item => {
    offerProductMap[item.offer_id] = item.product_id;
  });

  // Записываем данные в таблицу
  offerIds.forEach((offerId, index) => {
    const rowNumber = index + onerow+1;
    const newProductId = offerProductMap[offerId];
    
    if(newProductId) {
      // Записываем product_id
      sheetOZON.getRange(rowNumber, productColumn).setValue(newProductId);
      // Записываем 0 в столбец KAB
      sheetOZON.getRange(rowNumber, kabColumn).setValue(0);
      processedCount++;
    }
  });

  // Формируем сообщение
  let logMessage = `Обновление завершено\\nОбработано записей: ${processedCount}`;
  
  Logger.log(logMessage.replace(/\\n/g, "\n"));
  Browser.msgBox(logMessage.replace(/\\n/g, "\n"), Browser.Buttons.OK);
}