function weightRequest() {
  var url = 'https://api-seller.ozon.ru/v4/product/info/attributes';
  
  var data = {
    "filter": {
      "visibility": "ALL"
    },
    "limit": 1000,
    "last_id": "",
    "sort_by": "sku",
    "sort_dir": "ASC"
  };

  // Создаем массив для хранения данных
  var allData = [];

  // Предполагается, что Clientid и Apikey - это двумерные массивы с вашими идентификаторами клиента и ключами API.
  for (var A = 0; A < lastRowApikey - 2; A++) {
    var options = {
      'method': 'post',
      'headers': {
        'Client-Id': Clientid[A][0],
        'Api-Key': Apikey[A][0],
        'Content-Type': 'application/json',
        'muteHttpExceptions': true
      },
      'payload': JSON.stringify(data)
    };

    try {
      var response = UrlFetchApp.fetch(url, options);
      var result = JSON.parse(response.getContentText());

      // Логируем ответ сервера
      Logger.log("weightRequest response: " + response);
      Logger.log("weightRequest result: " + JSON.stringify(result));

      // Проверяем, что ответ содержит данные
      if (result && result.result && result.result.length > 0) {
        for (var i = 0; i < result.result.length; i++) {
          var product = result.result[i];

          // Проверяем, есть ли id в IDValues
          var idIndex = IDValues.indexOf(product.id);
          if (idIndex !== -1) {
            // Находим номера столбцов
            var heightIndex = sheetHeaders.indexOf('result.height') + 1; // Исправлено: 'height' вместо 'result.height'
            var depthIndex = sheetHeaders.indexOf('result.depth') + 1;  // Исправлено: 'depth' вместо 'result.depth'
            var widthIndex = sheetHeaders.indexOf('result.width') + 1;  // Исправлено: 'width' вместо 'result.width'
            var weightIndex = sheetHeaders.indexOf('result.weight') + 1; // Исправлено: 'weight' вместо 'result.weight'
            var BulkIndex = sheetHeaders.indexOf('Bulk') + 1;

            // Находим номер строки
            var rowIndex = idIndex + 1 + onerow;

            // Записываем данные в ячейки
            if (heightIndex > 0 && product.height) {
              sheetOZON.getRange(rowIndex, heightIndex).setValue(product.height);
            }
            if (depthIndex > 0 && product.depth) {
              sheetOZON.getRange(rowIndex, depthIndex).setValue(product.depth);
            }
            if (widthIndex > 0 && product.width) {
              sheetOZON.getRange(rowIndex, widthIndex).setValue(product.width);
            }
            if (weightIndex > 0 && product.weight) {
              sheetOZON.getRange(rowIndex, weightIndex).setValue(product.weight / 1000);
            }
            if (BulkIndex > 0 && product.height && product.depth && product.width) {
              sheetOZON.getRange(rowIndex, BulkIndex).setValue((product.height * product.depth * product.width) / 1000000);
            }
          }
        }
           // Вызов функции для записи данных в лист
      
        var allOutputArrays = findKeysAndFormArrays(response);
       //  Logger.log(" var allOutputArrays = findKeysAndFormArrays(response)"+allOutputArrays);
        writeToSheet(allOutputArrays);

        // Вызов функции для логирования уникальных ключей
      // logUniqueKeys(response);

        // Вызов функции для обработки атрибутов
        //getAllAttributes1(result);
      } else {
        Logger.log("No data found in the response.");
      }
    } catch (e) {
      Logger.log("Error fetching or processing data: " + e.toString());
    }
  }
}

function getValueFromJson(jsonData) {
 var data = jsonData;
 //Logger.log(data);
 // var data = JSON.parse(jsonData);

  for (var i = 0; i < data.result.length; i++) {
    var attributes = data.result[i].attributes;
    for (var j = 0; j < attributes.length; j++) {
      if (attributes[j].attribute_id == 9533 && attributes[j].values.length > 0) {
        return attributes[j].values[0].value;
      }
    }
  }
  return "Value not found";
}






function descriptionRequest() {
  var url = 'https://api-seller.ozon.ru/v1/product/info/description';
  var allResults = []; // Массив для сбора результатов

  // Предполагается, что Clientid и Apikey - это двумерные массивы с вашими идентификаторами клиента и ключами API.
  ///for (var A = 0; A < lastRowApikey-2; A++){
    for (var i = 0; i < IDValues.length; i++) {
      var data = {
        "offer_id": "",
        "product_id": IDValues[i] // Используем значение из IDValues
      };

      var options = {
        'method' : 'post',
        'headers': {
          "Client-Id": Clientid[KAB[i]][0],
          "Api-Key": Apikey[KAB[i]][0],
          'Content-Type': 'application/json'
        },
        'payload' : JSON.stringify(data)
      };
      var response = callOZON(url, options);
      var result = response.result; // Извлекаем поле 'result' из ответа
Logger.log(i)
      allResults.push(result); // Добавляем результат в массив
    }
  

  Logger.log(allResults); // Выводим все результаты
  writeToSheetLITE(allResults)
}




function descriptionCategoryAttributeRequest() {
  var url = 'https://api-seller.ozon.ru/v1/description-category/attribute';

  var description_category_id = dataObjects['result.items.description_category_id']; // потом набить все что нет сюда

  description_category_id = description_category_id.map(Number);
  var type_id = dataObjects['result.items.type_id']; // потом набить все что нет сюда
  type_id = type_id.map(Number);

  // Предполагается, что Clientid и Apikey - это двумерные массивы с вашими идентификаторами клиента и ключами API.
  for (var A = 0; A < lastRowApikey-2; A++){
    for (var i = 0; i < description_category_id.length; i++) { // Добавлен цикл для перебора всех description_category_id
      var data = {
        "description_category_id": description_category_id[i], // Используем значение из description_category_id
        "language": "DEFAULT",
        "type_id": type_id[i] // Используем соответствующий type_id
      };

      var options = {
        'method' : 'post',
        'headers': {
          'Client-Id': Clientid[A][0],
          'Api-Key': Apikey[A][0],
          'Content-Type': 'application/json'
        },
        'payload' : JSON.stringify(data)
      };
      var response = UrlFetchApp.fetch(url, options);
      var result = JSON.parse(response.getContentText());

logUniqueKeys(result) 
      Logger.log(result);
    }
  }
}



//////////////////////////////////////////////////////////////////////////////

function descriptionCategoryTreeRequest() {
  var url = 'https://api-seller.ozon.ru/v1/description-category/tree';
  var data = {
    "language": "DEFAULT"
  };

  var type_id = dataObjects['result.items.type_id'];
  for (var i = 0; i < type_id.length; i++) {
    var str = type_id[i].toString();
    var index = str.indexOf('.');
    if (index != -1) {
        str = str.slice(0, index);
    }
    type_id[i] = str;
  }

  var description_category_id = dataObjects['result.items.description_category_id'];
  for (var i = 0; i < description_category_id.length; i++) {
    var str = description_category_id[i].toString();
    var index = str.indexOf('.');
    if (index != -1) {
        str = str.slice(0, index);
    }
    description_category_id[i] = str;
  }

  for (var A = 0; A < lastRowApikey-2; A++){
    var options = {
      'method' : 'post',
      'headers': {
        'Client-Id': Clientid[A][0],
        'Api-Key': Apikey[A][0],
        'Content-Type': 'application/json'
      },
      'payload' : JSON.stringify(data)
    };
    var response = UrlFetchApp.fetch(url, options);
    var result = JSON.parse(response.getContentText());

    for (var i = 0; i < result.result.length; i++) {
      var category = result.result[i];

      var categoryIdStr = category.description_category_id.toString();
      if (description_category_id.includes(categoryIdStr)) {
        Logger.log('           Matched description_category_id: ' + category.description_category_id);
        Logger.log('           Matched category_name: ' + category.category_name);
        Utilities.sleep(10000)
      }

      for (var j = 0; j < category.children.length; j++) {
        var child = category.children[j];

        var childIdStr = child.description_category_id.toString();
        if (description_category_id.includes(childIdStr)) {
          Logger.log('   Matched Subcategory description_category_id: ' + child.description_category_id);
          Logger.log('   Matched Subcategory category_name: ' + child.category_name);
        }

        if (type_id.includes(child.type_id)) {
          Logger.log('type_id: ' + child.type_id);
          Logger.log('type_name: ' + child.type_name);
        }
      }
    }
    break;
  }
}













function getAllAttributes(data, attributeData) {
  // Проверяем, что данные представлены в правильном формате
  if (!Array.isArray(data) || data.length === 0 || !Array.isArray(attributeData) || attributeData.length === 0) {
    return null;
  }

  // Создаем пустой объект для хранения пар атрибутов
  let attributes = {};

  // Проходим по всем элементам массива
  for (let i = 0; i < data.length; i++) {
    // Выводим имя продукта
    console.log("Name: " + data[i].name);

    // Выводим штрих-код, удаляя первые три символа
    console.log("Barcode: " + data[i].barcode.substring(3));

    // Проходим по всем атрибутам текущего элемента
    for (let j = 0; j < data[i].attributes.length; j++) {
      // Получаем ID и значение атрибута
      let attributeId = data[i].attributes[j].attribute_id;
      let value = data[i].attributes[j].values[0].value;

      // Ищем соответствующее имя атрибута в данных атрибутов
      let attributeName = '';
      for (let k = 0; k < attributeData.length; k++) {
        if (attributeData[k].id === attributeId) {
          attributeName = attributeData[k].name;
          break;
        }
      }

      // Добавляем пару атрибут-значение в объект
      attributes[attributeName] = value;
    }

    // Выводим все пары атрибут-значение
    console.log(attributes);
  }
}











function getAllAttributes1(data) {
  // Проверяем, что данные представлены в правильном формате
  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }
let allAttributes = []
  // Создаем пустой объект для хранения пар атрибутов


  // Проходим по всем элементам массива
  for (let i = 0; i < data.length; i++) {
    let attributes = {};
    // Выводим имя продукта
    console.log("data[i]"+JSON.stringify(data[i]));
    console.log("Name: " + data[i].name);

    // Выводим штрих-код, удаляя первые три символа
    console.log("Barcode: " + data[i].barcode.substring(3));

    // Получаем индекс из barcode
    let indexIDSKU = IDSKU.indexOf(parseInt(data[i].barcode.substring(3)));

    // Используем indexIDSKU для получения description_category_id и type_id из глобального массива
    var description_category_id = dataObjects['result.items.description_category_id'][indexIDSKU];
    var type_id = dataObjects['result.items.type_id'][indexIDSKU];

    type_id = parseInt(type_id);
    description_category_id = parseInt(description_category_id);

    console.log("indexIDSKU"+indexIDSKU);
    console.log("description_category_id"+description_category_id);
    console.log("type_id"+type_id);

    // Отправляем запрос для получения данных атрибутов
    var url = 'https://api-seller.ozon.ru/v1/description-category/attribute';
    var requestData = {
      "description_category_id": description_category_id,
      "language": "DEFAULT",
      "type_id": type_id
    };

    var options = {
      'method' : 'post',
      'headers': {
        "Client-Id": Clientid[0][0],
        "Api-Key": Apikey[0][0],
        'Content-Type': 'application/json'
      },
      'payload' : JSON.stringify(requestData)
    };
    var response = UrlFetchApp.fetch(url, options);
    var attributeData = JSON.parse(response.getContentText());
    console.log("attributeData"+JSON.stringify(attributeData));

    // Проходим по всем атрибутам текущего элемента
  //  for (let j = 0; j < data[i].attributes.length; j++) {
      // Получаем ID и значение атрибута
   //   let attributeId = data[i].attributes[j].attribute_id;
   //   let value = data[i].attributes[j].values[0].value;

      // Ищем соответствующее имя атрибута в данных атрибутов
    //  let attributeName = '';
    //  for (let k = 0; k < attributeData.length; k++) {
    //    if (attributeData[k].id === attributeId) {
    //      attributeName = attributeData[k].name;
     //     break;
    //    }
    //  }

      // Добавляем пару атрибут-значение в объект
  ///    attributes[attributeName] = value;
  productData=data[i]
     logProductAttributes(productData, attributeData)
    }
 //allAttributes.push(attributes)
    // Выводим все пары атрибут-значение
   // console.log("allAttributes!!!!!!!!!!!!!!!!!!!"+JSON.stringify(allAttributes));
  }
//}




function logProductAttributes(productData, attributeData) {
  // Проверяем, что данные представлены в правильном формате
 // if (!Array.isArray(productData) || productData.length === 0 || !Array.isArray(attributeData) || attributeData.length === 0) {
 //   console.log("allAttributes!!!!!!!!!!!!!!!!!!!          0");
  //  return null;
 // }
console.log("productData.length!!!!!!!!!!!!!!!!!!!          0"+productData.length);
console.log("attributeData.length!!!!!!!!!!!!!!!!!!!          0"+attributeData.length);

console.log("productData!!!!!!!!!!!!!!!!!!!          0"+JSON.stringify(productData));
console.log("attributeData.!!!!!!!!!!!!!!!!!!!          0"+JSON.stringify(attributeData));
  // Проходим по всем элементам массива продуктов
  for (let i = 0; i < productData.length; i++) {
    // Проходим по всем атрибутам текущего продукта
    for (let j = 0; j < productData[i].attributes.length; j++) {
      // Получаем ID и значение атрибута

      let attributeId = productData[i].attributes[j].attribute_id;
      let value = productData[i].attributes[j].values[0].value;
console.log("attributeId!!!!!!!!!!!!!!!!!!!          0"+attributeId);

console.log("value!!!!!!!!!!!!!!!!!!!          0"+value);
console.log("productData[i].attributes.length!!!!!!!!!!!!!!!!!!!          0"+productData[i].attributes.length);
console.log("productData.length!!!!!!!!!!!!!!!!!!!          0"+productData.length);

      // Ищем соответствующее имя атрибута в данных атрибутов
      let attributeName = '';
      for (let k = 0; k < attributeData.length; k++) {
        if (attributeData[k].id === attributeId) {
          attributeName = attributeData[k].name;
          break;
        }
      }

      // Выводим ID, значение и имя атрибута
      console.log("attribute_id: " + attributeId + ", value: " + value + ", name: " + attributeName);
    }
  }
}



function getValueFromJson1(jsonData, targetAttributeId) {

var targetAttributeId = 6365;
  var value = getValueFromJson(jsonData, targetAttributeId);
  Logger.log("Value for attribute_id " + targetAttributeId + ": " + value);



  // Преобразование JSON строки в объект
  var data = JSON.parse(jsonData);
  
  // Поиск нужного атрибута
  for (var i = 0; i < data.result.length; i++) {
    var attributes = data.result[i].attributes;
    for (var j = 0; j < attributes.length; j++) {
      if (attributes[j].attribute_id === targetAttributeId) {
        return attributes[j].values[0].value;
      }
    }
  }
    Logger.log("Value for attribute_id " + targetAttributeId + ": " + value);
  // Если нужный атрибут не найден, возвращаем null
  return null;
}






