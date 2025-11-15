function LOGISTIK() {// мы молучаем стоимости отправлений точно в каждый город, но йди зайвки на кросс ндо понять , и по нему получать срста отправления


  ///	Информация	Дата: 2024-04-08 00:00:00, Нарастающий итог: -24178.82 считатет идеально!!!!
  var period = 28; // для получения данных за последние 120 дней
  var interval = 28; // интервал запроса - 30 дней
  var currentDate = new Date();
  var pastDate = new Date(currentDate.getTime());

  // обновляем данные
  reFRESHdata()

  var allResults = [];

  for (var A = 0; A < lastRowApikey-2; A++) {
    var headers = {
      "Client-Id": Clientid[A][0], // замените на ваш Client-Id
      "Api-Key": Apikey[A][0], // замените на ваш Api-Key
      "Content-Type": "application/json"
    };

    for (var i = 0; i < period / interval; i++) {
      pastDate = new Date(currentDate.getTime());
      pastDate.setDate(currentDate.getDate() - (i + 1) * interval);
      var nextDate = new Date(pastDate.getTime());
      nextDate.setDate(pastDate.getDate() + interval);

      var page = 1;
      var page_count = 1;

      while (page <= page_count) {
        var requestData = {
          "filter": {
            "date": {
              "from": pastDate.toISOString(),
              "to": nextDate.toISOString()
            },
            "operation_type": [],
            "posting_number": "",
            "transaction_type": "all"
          },
          "page": page,
          "page_size": 1000
        };

        var options = {
          "method": "post",
          "headers": headers,
          "payload": JSON.stringify(requestData),
          "muteHttpExceptions": true
        };

        var url = "https://api-seller.ozon.ru/v3/finance/transaction/list";
        var response = callOZON(url, options);

        console.log( JSON.stringify(response, null, 2))
       console.log( "pastDate"+pastDate)
      console.log( "nextDate"+nextDate)
        allResults = allResults.concat(response.result);
        //console.log( allResults.length)
        page_count = response.result.page_count;
        page++;
      }
    }
  }
  // обрабатываем ответ
  processResponse(allResults)
}



function processResponse(response) {
  //logUniqueKeys(response)
  var stockData = dataObjects['result.items.stocks.stocks.present']; 
  stockData = stockData.map(Number); 

  var stockDataweight = dataObjects['Bulk']; 
  stockDataweight = stockDataweight.map(Number); 

  var skuData = [];
  var storageData = {}; 
  var stockHistory = {}; 

let totalAmount = 0;

response.forEach(operation => {
  if (operation.operations && operation.operations.length > 0) {
    operation.operations.forEach(op => {
      if (op.operation_type === "MarketplaceServiceItemCrossdocking") {
        // Выводим все данные операции в консоль
        console.log(JSON.stringify(op, null, 2));
        // Суммируем значения "amount"
        totalAmount += op.amount;
      }
    });
  }
});

// Выводим общую сумму "amount" в консоль
console.log(`Total amount for MarketplaceServiceItemCrossdocking: ${totalAmount}`);


  response.forEach(operation => {
    if (operation.operations && operation.operations.length > 0) {
      operation.operations.forEach(op => {
        if (op.operation_type === "OperationMarketplaceServiceStorage") {

///console.log(JSON.stringify(op, null, 2));



          if (!storageData[op.operation_date]) {
            storageData[op.operation_date] = 0; 
          }
          storageData[op.operation_date] += op.amount; 
        } else if (op.items && op.items.length > 0) {
          op.items.forEach(item => {
            var index = IDSKU.indexOf(item.sku);
            if (index !== -1) {
              var id = IDValues[index];
              var data = skuData.find(d => d.id === id);
              if (!data) {
                data = {
                  "id": id,
                  "accruals_for_sale": 0,
                  "sale_commission": 0,
                  "amount": 0,
                  "sku": item.sku,
                  "count": 0,
                  "stock": stockData[index], 
                  "storageCost": 0, 
                };
                skuData.push(data);
              }
              data.accruals_for_sale += op.accruals_for_sale;
              data.sale_commission += op.sale_commission;
              data.amount += op.amount;
              if (op.accruals_for_sale !== 0) { 
                data.count++; 
                data.stock++; 
              }

              if (!stockHistory[data.sku]) {
                stockHistory[data.sku] = [];
              }
              stockHistory[data.sku].push({
                date: op.posting.order_date, 
                stock: data.stock
              });
            }
          });
        }
      });
    }
  });

  var totalStorageCost = 0; 

  skuData.forEach(data => {
    if (data.count !== 0) {
      data.delivery = parseFloat(((data.accruals_for_sale + data.sale_commission - data.amount) / data.count).toFixed(2));
      console.log("data.delivery = parseFloat(((data.accruals_for_sale + data.sale_commission - data.amount) / data.count).toFixed(2)); " +data.delivery );
      data.amountFull = parseFloat((data.amount / data.count).toFixed(2));
      data.sale_commissionFull = parseFloat((data.sale_commission / data.accruals_for_sale).toFixed(3)*-1*100);
/////////////тут пытаемся в процент комиссии и работает



       
      var index = IDSKU.indexOf(data.sku); 

      var previousStock = data.stock; 
      if (stockHistory[data.sku]) {
        var previousDay = stockHistory[data.sku].find(stock => new Date(stock.date).getTime() === new Date(data.order_date).getTime() - 24*60*60*1000); 
        if (previousDay) {
          previousStock = previousDay.stock; 
        }
      }
      data.storageCost = stockDataweight[index] * previousStock * 0.25; 
      totalStorageCost += data.storageCost; 
    }
  });

  var dates = Object.keys(storageData).sort(); 
  var cumulativeAmount = 0; 
  dates.forEach(date => { 
    cumulativeAmount += storageData[date]; 
    console.log("Дата: " + date + ", Нарастающий итог: " + cumulativeAmount); 
  });
var Bulk = dataObjects['Bulk'];
Bulk = Bulk.map(Number);
console.log("Bulk: " + Bulk ); 

var totalCostAllSku = 0; // Добавляем переменную для подсчета общей стоимости всех SKU

// Проходим по всем SKU
for (var j = 0; j < IDSKU.length; j++) {
  var specificSku = IDSKU[j];
  var index = j;
  if (stockHistory[specificSku]) {
  //  console.log("История SKU " + specificSku + ":");
    var totalCost = 0; // Добавляем переменную для подсчета общей стоимости
    stockHistory[specificSku].forEach(record => {
      var cost = record.stock * Bulk[index] * 0.25;
     // console.log("Дата: " + record.date + ", Количество на складе: " + record.stock + ", Стоимость хранения: " + cost);
      totalCost += cost; // Обновляем общую стоимость
    });
    console.log("Общая стоимость хранения SKU " + specificSku + " за все дни: " + totalCost);
    totalCostAllSku += totalCost; // Добавляем стоимость хранения этого SKU к общей стоимости всех SKU
  }
}

console.log("Общая стоимость хранения всех SKU за все дни по расчету : " + totalCostAllSku);
console.log("cumulativeAmount/totalCostAllSku : " +cumulativeAmount+"  "+ totalCostAllSku+"  " + cumulativeAmount/totalCostAllSku);


var XXX=cumulativeAmount/totalCostAllSku
console.log("XXX : " +XXX);

var totalCostAllSkuXXX = 0
// Проходим еше раз  по всем SKU
for (var j = 0; j < IDSKU.length; j++) {
  var specificSku = IDSKU[j];
  var index = j;
  if (stockHistory[specificSku]) {
    //console.log("История SKU " + specificSku + ":");
    var totalCostXXX = 0; // Добавляем переменную для подсчета общей стоимости
    stockHistory[specificSku].forEach(record => {
      var cost = record.stock * Bulk[index] * 0.25*XXX*-1;
      //console.log("Дата: " + record.date + ", Количество на складе: " + record.stock + ", Стоимость хранения: " + cost);
      totalCostXXX += cost; // Обновляем общую стоимость
    });
    console.log("Общая стоимость хранения SKU пропорция !!!!" + specificSku + " за все дни: " + totalCostXXX);
  totalCostAllSkuXXX += totalCostXXX; // Добавляем стоимость хранения этого SKU к общей стоимости
  }
}
console.log("Общая стоимость хранения всех SKU за все дни пропорция !!!! : " + totalCostAllSkuXXX);


var STOKArray = dataObjects['result.items.stocks.stocks.present']; // Add this line
var sell30Array = sell30.map(Number);

var dataForSheet = IDValues.map((id, index) => {
  var specificSku = IDSKU[index];
  var totalCostXXX = 0;
  if (stockHistory[specificSku]) {
    stockHistory[specificSku].forEach(record => {
      var cost = record.stock * Bulk[index] * 0.25 * XXX * -1;
      totalCostXXX += cost;
    });
  }

  var STOKrowIndex = STOKArray[index];
  var sell30rowIndex = sell30Array[index];
  var StorageUNIT;
  if (sell30rowIndex != 0) {
    StorageUNIT = totalCostXXX / sell30rowIndex;///ТУТ ВОЗМОЖНО STOKrowIndex ДОБАВИТЬ!!!!!!!!!!!!!!!!!!
  } else {
    console.log("Ошибка: sell30 равно нулю для SKU " + specificSku);
    StorageUNIT = totalCostXXX / STOKrowIndex;
  }

  return {
    id: id,
    Storage: totalCostXXX,
    StorageUNIT: StorageUNIT
  };
});

  writeToSheetLITE(dataForSheet);



   //console.log("skuData:!!!!!!!!!!!! " + skuData ); 
  writeToSheetLITE(skuData); 
  //////KROSS(totalAmount) закомет 03,04 хз как включилось
  finHISTORY(cumulativeAmount)
}











//////skuData.forEach(data => { 
 //////   console.log("SKU: " + data.sku + ", Стоимость хранения: " + data.storageCost); 
//////  });

//////  console.log("Итоговая стоимость хранения всех SKU: " + totalStorageCost); 


//////skuData.forEach(function(item, index) {
 ////// console.log("Объект " + (index+1) + ": " + JSON.stringify(item, null, 2));
//////});


 ////////////  //console.log("skuData:!!!!!!!!!!!! " + skuData ); 
////////////  writeToSheetLITE(skuData); 
//////  finHISTORY(cumulativeAmount)











