function AKZIAoff(KABValue, IDSKUValue) {
 // Logger.log("AKZIAoff - KABValue: " + typeof KABValue);
 // Logger.log("AKZIAoff - IDSKUValue: " + typeof IDSKUValue);

////////////           // добавил переменные для отладки 26,01, работает надо просто майн заного запускать
//var KABValue=0
//varIDSKUValue=1179579923

  var participatingActionIds = [];
  var url = 'https://api-seller.ozon.ru/v1/actions';

  // Проверка значений Clientid и Apikey
 // Logger.log("AKZIAoff - Clientid[KABValue]: " + Clientid[KABValue]);
 // Logger.log("AKZIAoff - Api-Key: " + Apikey[KABValue]);

  // Понимаем, что Clientid и Apikey могут быть массивами, поэтому берем первый элемент
  var headers = {
    'Content-Type': 'application/json',
    'Client-Id': Clientid[KABValue][0], // Берем первый элемент массива Clientid
    'Api-Key': Apikey[KABValue][0]      // Берем первый элемент массива Apikey
  };

  // Логирование заголовков
  //Logger.log("Headers: " + JSON.stringify(headers));

  var options = {
    'method': 'GET',
    'headers': headers,
    'muteHttpExceptions': true
  };

  try {
    // Выполняем запрос
    var response = UrlFetchApp.fetch(url, options);
    //Logger.log("Response Code: " + response.getResponseCode());
    //Logger.log("Response Body: " + response.getContentText());

    // Парсим ответ
    var jsonResponse = JSON.parse(response.getContentText());
   // Logger.log("AKZIAoff - Response from /v1/actions: " + JSON.stringify(jsonResponse));

    // Обработка полученных данных
    if (jsonResponse && jsonResponse.result) {
      Logger.log("AKZIAoff - Number of actions retrieved: " + jsonResponse.result.length);
      for (var i = 0; i < jsonResponse.result.length; i++) {
        var action = jsonResponse.result[i];
        Logger.log("AKZIAoff - Action ID: " + action.id + ", is_participating: " + action.is_participating);
        if (action.is_participating === true) {
          participatingActionIds.push(parseInt(action.id));
        }
      }
      Logger.log("AKZIAoff - Participating Action IDs: " + JSON.stringify(participatingActionIds));
    } else {
      Logger.log("AKZIAoff - No actions retrieved or invalid response structure.");
    }

    // Если есть действия, участвующие в акции, деактивируем продукт
    if (participatingActionIds.length > 0) {
      deactivateProductOnOzon(participatingActionIds, KABValue, IDSKUValue);
    }
  } catch (error) {
    Logger.log("AKZIAoff - Error fetching actions: " + error);
  }
}


function deactivateProductOnOzon(participatingActionIds, KABValue, IDSKUValue) {
  Logger.log("deactivateProductOnOzon - Participating Action IDs: " + participatingActionIds);
  Logger.log("deactivateProductOnOzon - KABValue: " + KABValue);
  Logger.log("deactivateProductOnOzon - IDSKUValue: " + IDSKUValue);

  var url = 'https://api-seller.ozon.ru/v1/actions/products/deactivate';

  var headers = {
    'Content-Type': 'application/json',
    'Client-Id': Clientid[KABValue][0],
    'Api-Key': Apikey[KABValue][0]
  };

  var options = {
    'method': 'POST',
    'headers': headers,
    'muteHttpExceptions': true
  };

  for (var i = 0; i < participatingActionIds.length; i++) {
    var action_id = participatingActionIds[i];

    var payload = {
      "action_id": action_id,
      "product_ids": [IDSKUValue]
    };

    options.payload = JSON.stringify(payload);

    Logger.log("deactivateProductOnOzon - Request Payload: " + options.payload);

    try {
      var response = UrlFetchApp.fetch(url, options);
      
      Logger.log("deactivateProductOnOzon - ОТВЕТ СЕРВЕРА: " + response);

      Logger.log("deactivateProductOnOzon - Response Code for action_id " + action_id + ": " + response.getResponseCode());
      Logger.log("deactivateProductOnOzon - Response Body (raw) for action_id " + action_id + ": " + response.getContentText());

      var responseBody = response.getContentText();

      try {
        var jsonResponse = JSON.parse(responseBody);
        
        // Фильтруем данные, исключая "description"
        var filteredResponse = jsonResponse.result.map(action => {
          const { description, ...rest } = action;
          return rest;
        });

        Logger.log("deactivateProductOnOzon - Filtered Response for action_id " + action_id + ": " + JSON.stringify(filteredResponse));

        if (filteredResponse) {
          Logger.log("deactivateProductOnOzon - Product deactivation successful for action_id " + action_id);
        } else {
          Logger.log("deactivateProductOnOzon - Product deactivation failed for action_id " + action_id + ", no result found.");
        }
      } catch (jsonError) {
        Logger.log("deactivateProductOnOzon - JSON parsing error for action_id " + action_id + ": " + jsonError);
        Logger.log("deactivateProductOnOzon - Response Body (error) for action_id " + action_id + ": " + responseBody);
      }

    } catch (error) {
      Logger.log("deactivateProductOnOzon - Error deactivating product for action_id " + action_id + ": " + error);
    }
  }
}
