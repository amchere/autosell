function getOzonActions() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  var allData = []; // Двумерный массив для хранения всех данных
clearSheet()///// лчищаем лист 
  var lastRowApikey = Apikey.filter(String).length;

  for (var k = 0; k < lastRowApikey; k++) {
    var headers = {
      "Client-Id": Clientid[k][0], 
      "Api-Key": Apikey[k][0],
      "Content-Type": "application/json"
    };

    var options = {
      'method': 'GET',
      'headers': headers,
      'muteHttpExceptions': true
    };

    var url = 'https://api-seller.ozon.ru/v1/actions';
    var response = UrlFetchApp.fetch(url, options);
    var jsonResponse = JSON.parse(response.getContentText());

    for (var i = 0; i < jsonResponse.result.length; i++) {
      var action = jsonResponse.result[i];
      //    Logger.log(action.id);
      var productsData = OzonActionsTOVARY(action.id, k);
      
      // Создаем массив данных для акции
      var actionData = [
        action.id,
        action.title,
        action.date_start,
        action.date_end,
        action.potential_products_count,
        action.is_participating,
        action.participating_products_count,
        action.description,
        action.action_type,
        action.banned_products_count,
        action.with_targeting,
        action.discount_type,
        action.discount_value,
        action.order_amount,
        action.freeze_date,
        action.is_voucher_action
      ];
      
      // Добавляем данные товаров к данным акции
      for (var j = 0; j < productsData.result.products.length; j++) {
        var product = productsData.result.products[j];
        var productData = [
          product.id,
          product.price,
          product.action_price,
          product.max_action_price,
          product.add_mode,
          product.stock,
          product.min_stock
        ];
        
        // Объединяем данные акции и товара в одну строку
        var rowData = actionData.concat(productData);
        allData.push(rowData);
      }
    }
  }

  // Определите заголовки столбцов без столбца "Описание"
  var headers = [
    "ID акции", "Название", "Дата начала", "Дата окончания", 
    "Количество потенциальных товаров", "Участвует", "Количество участвующих товаров",
    "Тип акции", "Количество запрещенных товаров", "С таргетингом",
    "Тип скидки", "Значение скидки", "Сумма заказа", "Дата заморозки", "Это ваучерная акция",
    // Добавьте заголовки для данных товаров
    "ID товара", "Цена", "Цена по акции", "Максимальная цена по акции", 
    "Режим добавления", "На складе", "Минимальный запас"
  ];

  // Выводим заголовки столбцов в первую строку
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Создаем массив для комментариев
  var comments = [];

  // Добавляем комментарии из описания акций
  for (var i = 0; i < allData.length; i++) {
    comments.push([allData[i][7]]); // 7 - индекс столбца "Описание" в массиве allData
  }

  // Выводим все данные начиная со второй строки и удаляем столбец "Описание"
  if (allData.length > 0) {
    // Удаляем данные описания из allData
    for (var i = 0; i < allData.length; i++) {
      allData[i].splice(7, 1); // Удаляем 8-й элемент (Описание) из каждой строки
    }
    sheet.getRange(2, 1, allData.length, allData[0].length).setValues(allData);
    // Добавляем комментарии к ячейкам столбца "Название"
    sheet.getRange(2, 2, comments.length, 1).setNotes(comments);
  }
}



// Функция для получения товаров по акции
function OzonActionsTOVARY(action, k) {
  var headers = {
    "Client-Id": Clientid[k][0], 
    "Api-Key": Apikey[k][0],
    "Content-Type": "application/json"
  };

  var data = {
    "action_id": action,
    "limit": 100, // Замените на ваше значение
    "offset": 0 // Замените на ваше значение
  };

  var options = {
    'method': 'POST',
    'headers': headers,
    'muteHttpExceptions': true,
    'payload': JSON.stringify(data)
  };

  var url = 'https://api-seller.ozon.ru/v1/actions/candidates';
  var response = UrlFetchApp.fetch(url, options);
  var jsonResponse = JSON.parse(response.getContentText());
    //Logger.log(jsonResponse);

  return jsonResponse; // Возвращаем отфильтрованный массив товаров
}


// Функция для фильтрации товаров по ID
function filterProductsByID(products) {
  return products.filter(function(product) {
    return IDValues.includes(product.id);
  });
}
////китай круто
function clearSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Лист "АКЦИИ" не найден!');
    return;
  }

  const startRow = 2;
  const maxRows = sheet.getMaxRows();
  const maxCols = sheet.getMaxColumns();

  // Очищаем все ячейки и комментарии от 2 строки до конца листа
  const range = sheet.getRange(startRow, 1, maxRows - startRow + 1, maxCols);
  range.clear(); // Удалит данные, комментарии и форматирование
  range.clearNote(); // Двойная проверка для комментариев

  //SpreadsheetApp.getUi().alert('Очистка завершена!');
}

////GPT-4o гавно

function clearCommentsAndNotes() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  var lastRow = sheet.getLastRow();
  
  // Проверяем, есть ли строки, начиная со второй
  if (lastRow > 1) {
    var range = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn());
    
    // Очищаем значения ячеек
    range.clearContent();
    
    // Удаляем комментарии и заметки
    var comments = range.getComments();
    var notes = range.getNotes();
    
    // Устанавливаем пустые комментарии и заметки
    range.setComments(comments.map(row => row.map(() => '')));
    range.setNotes(notes.map(row => row.map(() => '')));
  } else {
    Logger.log("Нет строк для очистки, начиная со второй.");
  }
}

//////Mistral Small 3 вообще тупой

function clearRowsFromSecond() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  var lastRow = sheet.getLastRow();

  // Очистка строк, комментариев и заметок начиная со второй строки
  for (var i = 2; i <= lastRow; i++) {
    var row = sheet.getRange(i, 1, 1, sheet.getLastColumn());
    var comments = row.getComments();
    var notes = row.getNotes();

    // Очистка комментариев и заметок
    if (comments.length > 0) {
      for (var j = 0; j < comments.length; j++) {
        comments[j].remove();
      }
    }
    if (notes.length > 0) {
      for (var j = 0; j < notes.length; j++) {
        notes[j].remove();
      }
    }

    // Очистка строк, если они не содержат данных
    var isEmpty = true;
    for (var j = 1; j <= sheet.getLastColumn(); j++) {
      if (row.getCell(1, j).getValue() !== '') {
        isEmpty = false;
        break;
      }
    }
    if (isEmpty) {
      row.clearContent();
    }
  }
}
