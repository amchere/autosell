function RequestDRR() {
  try {
    // Получаем уникальные значения KAB
    var uniqueKAB = [...new Set(KAB)];
    
    // Получаем массив токенов
    var tokens = TOKEN();
    
    // Логируем токены
    Logger.log("TOKENS: " + JSON.stringify(tokens));
    
    var allResponses = [];
    
    // Цикл по уникальным KAB
    for (var i = 0; i < uniqueKAB.length; i++) {
      var IDValuesForKAB = []; // Массив для хранения IDValues для данного uniqueKAB
      
      // Токен для текущего KAB
      var accessTokenValue = tokens[i % tokens.length]; // Используем токен по модулю длины массива токенов

      // Проходим по всему массиву KAB
      for (var j = 0; j < IDSKU.length; j++) {
        // Если KAB[j] равно uniqueKAB[i], добавляем соответствующий IDValues в массив
        if (KAB[j] === uniqueKAB[i]) {
          IDValuesForKAB.push(IDSKU[j].toString());
        }
      }

      // Формируем тело запроса
      var data = {
        "sku": IDValuesForKAB
      };

      // Заголовки запроса
      var headers = {
        'Authorization': "Bearer " + accessTokenValue,
        "Content-Type": "application/json",
        "Accept": "application/json" // Добавили Accept header согласно документации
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
      var response = UrlFetchApp.fetch("https://api-performance.ozon.ru/api/client/search_promo/bids/recommendation", options); // Исправлен URL согласно рекомендации Ozon

      // Добавляем ответ в allResponses
      allResponses.push(JSON.parse(response.getContentText()));
    }

    // Объединяем все recommendedBids в один объект
    let combinedBids = {};
    allResponses.forEach(item => {
      let bids = item["recommendedBids"];
      for (let key in bids) {
        combinedBids[key] = bids[key];
      }
    });

    // Преобразуем данные для записи в sheetOZON
    let transformedData = Object.keys(combinedBids).map(function(key) {
      return {
        "id": Number(key),
        "recommendedBids": Number(combinedBids[key])
      };
    });
    
    // Логируем преобразованные данные
    Logger.log("Transformed Data: " + JSON.stringify(transformedData));

    // Записываем данные в sheetOZON
    writeToSheetLITEsku(transformedData);
    setDRR();
  } catch (error) {
    Logger.log("Error: " + error.message);
  }
}























function RequestDRR11111() {//////////Иногда не работает изза озона !!!
  var uniqueKAB = [...new Set(KAB)]; // Получаем уникальные значения KAB
  var tokens = TOKEN(); // Получаем массив токенов
   Logger.log("TOKEN : " + JSON.stringify(tokens));
  var allResponses = [];
  for (var i = 0; i < uniqueKAB.length; i++) {
    var IDValuesForKAB = []; // Массив для хранения IDValues для данного uniqueKAB
    var accessTokenValue = tokens[i];
    // Проходим по всему массиву KAB
    for (var j = 0; j < IDSKU.length; j++) {
      // Если KAB[j] равно uniqueKAB[i], добавляем соответствующий IDValues в массив
      if (KAB[j] === uniqueKAB[i]) {
        IDValuesForKAB.push(IDSKU[j].toString());
      }
    }

    // Формируем тело запроса
    var data = {
      "sku": IDValuesForKAB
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
    var response = UrlFetchApp.fetch("https://api-performance.ozon.ru:443/api/client/search_promo/bids/recommendation", options);

    // Добавляем ответ в allResponses
    allResponses.push(JSON.parse(response.getContentText()));
  }

  // Объединяем все recommendedBids в один объект
  let combinedBids = {};
  allResponses.forEach(item => {
    let bids = item["recommendedBids"];
    for (let key in bids) {
      combinedBids[key] = bids[key];
    }
  });

  // Преобразуем данные для записи в sheetOZON
  let transformedData = Object.keys(combinedBids).map(function(key) {
    return {
      "id": Number(key),
      "recommendedBids": Number(combinedBids[key])
    };
  });
   Logger.log("transformedData: " + JSON.stringify(transformedData)); 
  // Записываем данные в sheetOZON
  writeToSheetLITEsku(transformedData);
  setDRR()
}
