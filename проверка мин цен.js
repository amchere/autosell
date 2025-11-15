function ПРОВЕРКАминценВакциях() {
  // Вызываем функцию getOzonActions() для обновления данных
  getOzonActions();
  
  // Открываем лист "АКЦИИ"
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  
  // Получаем все данные с листа
  var data = sheet.getDataRange().getValues();
  
  // Получаем заголовки столбцов (первая строка)
  var headers = data[0];
  
  // Создаем объект для хранения индексов столбцов
  var columnIndices = {};
  
  // Определяем индексы столбцов по их заголовкам
  headers.forEach(function(header, index) {
    columnIndices[header] = index;
  });
  
  // Проверяем, есть ли необходимые столбцы в данных
  if (!columnIndices.hasOwnProperty('ID акции') || 
      !columnIndices.hasOwnProperty('Цена по акции') || 
      !columnIndices.hasOwnProperty('ID товара') || 
      !columnIndices.hasOwnProperty('Название')) {
    throw new Error('Отсутствуют необходимые столбцы: "ID акции", "Цена по акции", "ID товара" или "Название"');
  }
  
  // Получаем значение "разбежка МИН/МАХ %"
  var MIN_MAXColumn = sheetHeadersSetup.indexOf("разбежка МИН/МАХ %") + 1;
  var MIN_MAXX = sheetAUTOsellSetup.getRange(4, MIN_MAXColumn).getValue();
  
  // Преобразуем массивы в числа
  var ARRAYmin0 = dataObjects["min0"].map(Number);
  var offer_id = dataObjects['offer_id']; // Массив идентификаторов товаров
  var STOK = dataObjects["result.items.stocks.stocks.present"].map(Number); // Массив количества товаров
  
  // Переменная для хранения строк с ошибками
  var errors = [];
  
  // Объект для группировки товаров по action_id
  var actionProductsMap = {};
  
  // Получаем список всех акций
  var uniqueActionIds = [...new Set(data.slice(1).map(row => row[columnIndices['ID акции']]))];
  //Logger.log('Найдены акции: ' + JSON.stringify(uniqueActionIds, null, 2));
  
  // Получаем список товаров для каждой акции
  var lastRowApikey = Apikey.filter(String).length; 
  for (var k = 0; k < lastRowApikey; k++) {
    //Logger.log('Используем API-ключ: ' + k);
    
    for (var actionId of uniqueActionIds) {
      Logger.log('Обрабатываем акцию с ID: ' + actionId);
      
      // Получаем товары в акции
      var actionProducts = получитьТоварыВАкции(actionId, k);
     Logger.log('Товары в акции ' + actionId + ': ' + JSON.stringify(actionProducts, null, 2));
      
      // Обрабатываем каждый товар в акции
      actionProducts.forEach(function(product) {
        var productId = product.id;
        var promotionPrice = product.action_price;
        var productName = offer_id[IDValues.indexOf(productId)] || 'Неизвестный товар';
        var stockQuantity = STOK[IDValues.indexOf(productId)] || 0;
        
        // Находим индекс ID товара в массиве IDValues
        var index = IDValues.indexOf(productId);
        
        // Если ID товара найден в массиве
        if (index !== -1) {
          // Получаем минимальную цену для этого товара
          var minPrice = ARRAYmin0[index];
          
          // Рассчитываем минимальную допустимую цену с учетом "разбежка МИН/МАХ %"
          var minAllowedPrice = minPrice / MIN_MAXX;
          
          // Проверяем, чтобы цена по акции не была ниже минимальной допустимой цены и количество товара больше нуля
          if (promotionPrice < minAllowedPrice && stockQuantity > 0) {
            Logger.log('Найден товар с ценой ниже допустимой: ' + productId);
            
            // Если условия выполнены, добавляем строку в массив ошибок
            errors.push([
              new Date(), // Дата и время
              productId, // ID товара
              productName, // Название товара
              promotionPrice, // Цена по акции
              minAllowedPrice, // Минимальная допустимая цена
              actionId, // ID акции
              stockQuantity, // Количество товара
              "", // Столбец "Действие" (пока пустой)
            ]);
            
            // Группируем товары по action_id
            if (!actionProductsMap[actionId]) {
              actionProductsMap[actionId] = [];
            }
            actionProductsMap[actionId].push(productId);
          }
        }
      });
    }
  }
  
  // Если найдены ошибки, выводим их в лог и записываем в лист "БорьбаOZON"
  if (errors.length > 0) {
    Logger.log('Найдены акции с ценой ниже минимальной допустимой и количеством товара больше нуля:');
    
    // Открываем лист "БорьбаOZON"
    var targetSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('БорьбаOZON');
    if (!targetSheet) {
      throw new Error('Лист "БорьбаOZON" не найден.');
    }
    
    // Проверяем, есть ли заголовки в листе "БорьбаOZON"
    var lastColumn = targetSheet.getLastColumn();
    var targetHeaders = lastColumn > 0 ? targetSheet.getRange(1, 1, 1, lastColumn).getValues()[0] : [];
    
    // Если заголовков нет, добавляем их
    if (targetHeaders.length === 0 || targetHeaders[0] === '') {
      targetSheet.getRange(1, 1, 1, 8).setValues([[
        'Дата и время', 'ID товара', 'Название товара', 'Цена по акции', 
        'Минимальная допустимая цена', 'ID акции', 'Количество товара', 'Действие'
      ]]);
    }
    
    // Находим последнюю пустую строку в листе
    var lastRow = targetSheet.getLastRow() + 1;
    
    // Записываем все данные на лист за один раз
    targetSheet.getRange(lastRow, 1, errors.length, 8).setValues(errors);
    
    // Логируем данные
    errors.forEach(function(error) {
      var message = 'ID товара: ' + error[1] + 
                    ', Название товара: ' + error[2] + 
                    ', Цена по акции: ' + error[3] + 
                    ', Минимальная допустимая цена: ' + error[4] +
                    ', ID акции: ' + error[5] +
                    ', Количество товара: ' + error[6];
      
     // Logger.log(message);
    });
    
    // Удаляем товары из акций через API Ozon
    for (var k = 0; k < lastRowApikey; k++) {
      Logger.log('Используем API-ключ для удаления: ' + k);
      
      for (var actionId in actionProductsMap) {
        if (actionProductsMap.hasOwnProperty(actionId)) {
          var productIds = actionProductsMap[actionId];
          
          // Вызываем метод для удаления товаров из акции
          var response = удалитьТоварыИзАкции(actionId, productIds, k);
          
          // Логируем options и ответ API
       //   Logger.log('Options к API Ozon: ' + JSON.stringify(options, null, 2));
       //   Logger.log('Ответ от API Ozon: ' + JSON.stringify(JSON.parse(response.getContentText()), null, 2));
       //   Logger.log('Код ответа: ' + response.getResponseCode());
          
          // Обновляем столбец "Действие" в листе "БорьбаOZON"
          if (response && response.result) {
            for (var i = 0; i < errors.length; i++) {
              if (errors[i][5] == actionId && response.result.product_ids.includes(errors[i][1])) {
                errors[i][7] = "Удалено"; // Обновляем статус
              }
            }
          } else {
            for (var i = 0; i < errors.length; i++) {
              if (errors[i][5] == actionId) {
                errors[i][7] = "Ошибка"; // Обновляем статус
              }
            }
          }
        }
      }
    }
    
    // Обновляем лист "БорьбаOZON" с результатами
    targetSheet.getRange(lastRow, 1, errors.length, 8).setValues(errors);
  } else {
    Logger.log('Ошибок не найдено. Все акции соответствуют минимальной допустимой цене и количеству товара.');
  }
}

// Функция для получения списка товаров в акции
function получитьТоварыВАкции(actionId, k) {
  var headers = {
    "Client-Id": Clientid[k][0], 
    "Api-Key": Apikey[k][0],
    "Content-Type": "application/json"
  };
  
  var payload = {
    action_id: Number(actionId),
    limit: 100,
    offset: 0
  };
  
  var options = {
    method: 'post',
    headers: headers,
    payload: JSON.stringify(payload),
    muteHttpExceptions: true // Подавляем HTTP-исключения
  };
  
  try {
    var response = UrlFetchApp.fetch('https://api-seller.ozon.ru/v1/actions/products', options);
    
    // Логируем ответ сервера
   Logger.log('Ответ от API Ozon (получитьТоварыВАкции): ' + response.getContentText());
    
    // Парсим ответ и проверяем структуру
    var result = JSON.parse(response.getContentText());
    if (result.result && result.result.products) {
      // Возвращаем массив товаров
      return result.result.products;
    } else {
      Logger.log('Ошибка: ответ API не содержит данных о товарах.');
    }
  } catch (e) {
    Logger.log('Ошибка при запросе к API Ozon: ' + e.toString());
  }
  
  return [];
}

// Функция для удаления товаров из акции
function удалитьТоварыИзАкции(actionId, productIds, k) {
  var headers = {
    "Client-Id": Clientid[k][0], 
    "Api-Key": Apikey[k][0],
    "Content-Type": "application/json"
  };
  
  var payload = {
    action_id: Number(actionId),
    product_ids: productIds.map(Number)
  };
  
  var options = {
    method: 'post',
    headers: headers,
    payload: JSON.stringify(payload),
    muteHttpExceptions: true // Подавляем HTTP-исключения
  };
  
  try {
    var response = UrlFetchApp.fetch('https://api-seller.ozon.ru/v1/actions/products/deactivate', options);
    
    // Логируем ответ сервера
    Logger.log('Ответ от API Ozon (удалитьТоварыИзАкции): ' + response.getContentText());
    
    // Парсим ответ и проверяем структуру
    var result = JSON.parse(response.getContentText());
    if (result.result) {
      return result;
    } else {
      Logger.log('Ошибка: ответ API не содержит данных о результате.');
    }
  } catch (e) {
    Logger.log('Ошибка при запросе к API Ozon: ' + e.toString());
  }
  
  return null;
}