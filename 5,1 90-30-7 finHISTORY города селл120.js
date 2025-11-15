function finHISTORY(cumulativeAmount) {
  var cumulativeAmount=cumulativeAmount
  var period = 30;
  reFRESHdata()
  var data = [];
  for (var A = 0; A < lastRowApikey-2; A++) {
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };
    
    var limit = 1000;
    
    // Измените этот цикл, чтобы он выполнялся только один раз
    for (var day = 0; day < 1; day++) {
      var currentDate = new Date(Date.now() - period * 86400000).toISOString(); // начальная дата - 90 дней назад
      var nextDate = new Date(Date.now()).toISOString(); // конечная дата - сегодня
      
      var offset = 0;
      while (true) {
        var requestData = {
          "dir": "ASC",
          "filter": {
            "since": currentDate,
            "status": "",
            "to": nextDate
          },
          "limit": limit,
          "offset": offset,
          "translit": false,
          "with": {
            "analytics_data": true,
            "financial_data": true
          }
        };
    
        var options = {
          "method": "post",
          "headers": headers,
          "payload": JSON.stringify(requestData),
           "muteHttpExceptions": true
        };
        
        var url = "https://api-seller.ozon.ru/v2/posting/fbo/list";
        var response = callOZON(url, options);
        
        if (response.result.length > 0) {
          data = data.concat(response.result);
          offset += limit;
          console.log('offset', offset);
          console.log('загружено продаж, шт:', data.length);
         
        }
        
        if (response.result.length < limit) {
          break;
        }
      }
    }
    
 console.log('каб:', A);
  }
   console.log('data:', data);
    processSalesData1(data,cumulativeAmount)
// calculateSales(data)
//  calculateMetrics(data)
 
}


function calculateMetrics(data) {
   console.log('function calculateMetrics(data)');

  var itemServiceMetrics = [
    "marketplace_service_item_fulfillment",
    "marketplace_service_item_pickup",
    "marketplace_service_item_dropoff_pvz",
    "marketplace_service_item_dropoff_sc",
    "marketplace_service_item_dropoff_ff",
    "marketplace_service_item_direct_flow_trans",
    "marketplace_service_item_return_flow_trans",
    "marketplace_service_item_deliv_to_customer",
    "marketplace_service_item_return_not_deliv_to_customer",
    "marketplace_service_item_return_part_goods_customer",
    "marketplace_service_item_return_after_deliv_to_customer"
  ];

  var productMetrics = ["commission_amount", "commission_percent"];

  var skuMetrics = {};

  data.result.forEach(item => {
    item.products.forEach(product => {
      var sku = product.sku;
      if (!skuMetrics[sku]) {
        skuMetrics[sku] = {};
        itemServiceMetrics.forEach(metric => {
          skuMetrics[sku][metric] = [];
        });
        productMetrics.forEach(metric => {
          skuMetrics[sku][metric] = [];
        });
      }

      var item_services = product.item_services;
      var posting_services = item.financial_data.posting_services;

      itemServiceMetrics.forEach(metric => {
        var itemValue = item_services && item_services[metric] ? item_services[metric] : 0;
        var postingValue = posting_services && posting_services[metric] ? posting_services[metric] : 0;
        skuMetrics[sku][metric].push(itemValue + postingValue);
      });

      productMetrics.forEach(metric => {
        var productValue = product && product[metric] ? product[metric] : 0;
        skuMetrics[sku][metric].push(productValue);
      });
    });
  });

  // Calculate average for each metric
  Object.keys(skuMetrics).forEach(sku => {
    console.log('SKU:', sku);
    itemServiceMetrics.concat(productMetrics).forEach(metric => {
      var values = skuMetrics[sku][metric];
      var sum = values.reduce((a, b) => a + b, 0);
      var avg = sum / values.length;
      console.log(metric + ':', avg.toFixed(2));
    });
    console.log('\n');
  });
}
























////старое
function calculateMetrics111(data) {
  var metrics = [
    "marketplace_service_item_fulfillment",
    "marketplace_service_item_pickup",
    "marketplace_service_item_dropoff_pvz",
    "marketplace_service_item_dropoff_sc",
    "marketplace_service_item_dropoff_ff",
    "marketplace_service_item_direct_flow_trans",
    "marketplace_service_item_return_flow_trans",
    "marketplace_service_item_deliv_to_customer",
    "marketplace_service_item_return_not_deliv_to_customer",
    "marketplace_service_item_return_part_goods_customer",
    "marketplace_service_item_return_after_deliv_to_customer"
  ];

  data.forEach(item => {
    var item_services = item.financial_data.products[0].item_services;
    var posting_services = item.financial_data.posting_services;

    var result = {};

    metrics.forEach(metric => {
      var itemValue = item_services && item_services[metric] ? item_services[metric] : 0;
      var postingValue = posting_services && posting_services[metric] ? posting_services[metric] : 0;
      result[metric] = itemValue + postingValue;
    });

    console.log('Posting Number:', item.posting_number, 'Metrics:', JSON.stringify(result, null, 2));
  });

  var posting = data.find(item => item.posting_number === '30734372-0130-11');
  if (posting) {
    console.log('Posting 30734372-0130-11:', JSON.stringify(posting, null, 2));
  } else {
    console.log('Posting 30734372-0130-11 not found.');
  }
}
















function calculateSales(data) {
  var salesArray = [];
  var today = new Date();
  var clusters = new Set();

  var dateArray = [];

  today.setHours(0, 0, 0, 0); // Устанавливаем время сегодняшнего дня на 00:00:00

  for (var i = 0; i <= 30; i++) {  ////23,02 поправил 120 на 30
    var date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    for (var j = 0; j < IDSKU.length; j++) {
      dateArray.push({
        date: date,
        sku: IDSKU[j], // Предполагая, что IDSKU - это ваш массив SKU
        value: 0
      });
    }
  }

  console.log(dateArray);

  // Сначала получим все уникальные названия кластеров
  for (var j = 0; j < data.length; j++) {
    var item = data[j];
    var cluster = item.analytics_data.warehouse_name || "непонятно";
    clusters.add(cluster);
  }

  // Создаем запись с нулевыми продажами для каждого SKU в IDSKU
  for (var i = 0; i < IDSKU.length; i++) {
    var id = IDSKU[i];
    var salesData = { sku: id, product_id: IDValues[i], clusters: {}, sell120: 0, sell90: 0, sell30: 0, sell7: 0, sell3: 0, sell1: 0 };
    salesArray.push(salesData);
  }

  for (var i = 0; i < sheetHeaders.length; i++) {
    var header = sheetHeaders[i];
    if (header.startsWith("result.sell")) { 
      var days = parseInt(header.slice(11)); 
      var startDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);

      for (var j = 0; j < data.length; j++) {
        var item = data[j];
        var date = new Date(item.created_at);
        date.setHours(0, 0, 0, 0); // Устанавливаем время на 00:00:00

        // Проверяем статус заказа перед его обработкой
        if (item.status === "cancelled") {
          continue;
        }

        if (date >= startDate && date <= today) {
          for (var k = 0; k < item.products.length; k++) {
            var product = item.products[k];

            var index = IDSKU.indexOf(product.sku);

            if (index === -1) {
              continue;
            }

            product.product_id = IDValues[index];

            var id = product.sku;

            // Находим соответствующий элемент в dateArray и увеличиваем его значение
            for (var l = 0; l < dateArray.length; l++) {
              if (dateArray[l].sku === id && +dateArray[l].date === +date) {
                dateArray[l].value += product.quantity;
              }
            }

            // Находим существующую запись
            var salesData = salesArray.find(salesItem => salesItem.sku === id);

            var cluster = item.analytics_data.warehouse_name || "непонятно";

            if (!salesData.clusters[cluster]) {
              salesData.clusters[cluster] = 0;
            }

            salesData.clusters[cluster] += product.quantity; 

            if (!salesData[header.slice(7)]) { 
              salesData[header.slice(7)] = 0; 
            }

            salesData[header.slice(7)] += product.quantity; 
          }
        }
      }

      // Теперь добавим записи с нулевыми продажами для каждого кластера
      for (var l = 0; l < salesArray.length; l++) {
        var salesData = salesArray[l];
        clusters.forEach(cluster => {
          if (!salesData.clusters[cluster]) {
            salesData.clusters[cluster] = 0;
          }
        });
      }
    }
  }

  // Выводим накопительные продажи для SKU 660164416 по дням
  var cumulativeSales = 0;
  console.log("Накопительные продажи по дням для SKU 660164416:");
    console.log('Total dateArray:',  JSON.stringify(dateArray, null, 2)  );
  for (var i = 0; i < dateArray.length; i++) {
    if (dateArray[i].sku === 660164416) {
    
      console.log("dateArray[i].value: " + dateArray[i].value);
      console.log("dateArray[i].value: " + dateArray[i].value);
      console.log("[i].value: " + i);
      console.log("Дата: " + dateArray[i].date.toISOString().slice(0,10) + ", Накопительные продажи: " + cumulativeSales);
    }
  }

  console.log('Total sales data salesArray:',  JSON.stringify(salesArray, null, 2)  );
  //writeToSheetLITE(salesArray);
  var allOutputArrays =  findKeysAndFormArrays({ result: salesArray });
  console.log('Total sales data allOutputArrays:', JSON.stringify(allOutputArrays, null, 2));
  writeToSheet(allOutputArrays);
}







function processSalesData1(data,cumulativeAmount) {
  var results = {};
  var initialSales = {};

  // Сортируем данные по дате создания заказа
  data.sort(function(a, b) {
    return new Date(a.created_at) - new Date(b.created_at);
  });

  for (var i = 0; i < data.length; i++) {
    var order = data[i];

    // Если статус заказа равен "cancelled", пропустить обработку этого заказа
    if (order.status === "cancelled") {
      continue;
    }

    var date = new Date(order.created_at);
    date.setHours(0, 0, 0, 0);
    var dateString = date.toISOString().split('T')[0];

    for (var j = 0; j < order.products.length; j++) {
      var product = order.products[j];

      if (!results[product.sku]) {
        results[product.sku] = {};
        initialSales[product.sku] = product.quantity;
      }

      if (!results[product.sku][dateString]) {
        results[product.sku][dateString] = initialSales[product.sku];
      } else {
        results[product.sku][dateString] += product.quantity;
      }
    }
  }

  for (var sku in results) {
    var cumulativeSales = 0;
    var dates = Object.keys(results[sku]).sort(function(a, b) {
      return new Date(a) - new Date(b);
    });

    var lastDate = new Date(dates[0]);
    for (var i = 1; i < dates.length; i++) {
      var date = new Date(dates[i]);

      while (lastDate < date) {
        lastDate.setDate(lastDate.getDate() + 1);
        var dateString = lastDate.toISOString().split('T')[0];
        if (!results[sku][dateString]) {
          results[sku][dateString] = cumulativeSales;
        }
      }

      cumulativeSales += results[sku][dates[i]];
      results[sku][dates[i]] = cumulativeSales;
      lastDate = date;
    }
  }

  for (var sku in results) {
    var dates = Object.keys(results[sku]);
    var earliestDate = dates.reduce(function (a, b) { 
      return a < b ? a : b; 
    });

    var earliestSales = results[sku][earliestDate];

    for (var date in results[sku]) {
      if (date !== earliestDate) {
        results[sku][date] += earliestSales;
      }
    }
  }
  console.log("results earliestSales: " +JSON.stringify(results, null, 2) );

  var today = new Date();
  var startDate = new Date();
  startDate.setDate(today.getDate() - 120); // устанавливаем начальную дату как "сегодня минус 120 дней"

  for (var key in results) {
    var dates = results[key];
    var lastSales = 0; // переменная для запоминания последнего количества продаж

    for (var d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
      var dateStr = d.toISOString().split('T')[0]; // форматируем дату в строку YYYY-MM-DD
      if (dates.hasOwnProperty(dateStr)) {
        lastSales = dates[dateStr]; // если дата есть в массиве, запоминаем количество продаж
      } else {
        dates[dateStr] = lastSales; // если даты нет в массиве, добавляем ее с последним запомненным количеством продаж
      }
    }
  }
  console.log("results lastSales: " +JSON.stringify(results, null, 2) );
  data=results

  var maxValues = {};
  for (var sku in data) {
    var values = Object.values(data[sku]);
    var max = Math.max.apply(null, values);
    maxValues[sku] = max;
    console.log("maxValues[sku]: " +max+" ску "+ sku);
  }

  var newData = {};
  for (var sku in data) {
    var skuData = {};
    for (var date in data[sku]) {
      skuData[date] = (data[sku][date] - maxValues[sku]) * -1;
    }
    newData[sku] = skuData;
  }
  console.log("results newData: " +JSON.stringify(newData, null, 2) );

  var today = new Date();
  var newDataWithDays = {};
var IDweight = dataObjects['result.items.volume_weight']; // потом набить все что нет сюда
IDweight = IDweight.map(Number);
var STOK = dataObjects['result.items.stocks.stocks.present']; // потом набить все что нет сюда
STOK = STOK.map(Number);
console.log("results STOK: " + JSON.stringify(STOK, null, 2));


var skuToWeight = {};
var skuToSTOK={};
for (var i = 0; i < IDSKU.length; i++) {
  skuToWeight[IDSKU[i]] = IDweight[i];
  skuToSTOK[IDSKU[i]] = STOK[i];
//  console.log("results skuToWeight: " + JSON.stringify(skuToWeight, null, 2));
}

for (var sku in newData) {
  var skuDataWithDays = {};
  for (var date in newData[sku]) {
    var dateObj = new Date(date);
    var diffDays = Math.ceil((today - dateObj) / (1000 * 60 * 60 * 24));
    var weight = skuToWeight[sku] || 1; // если SKU нет в skuToWeight, используем 1 как значение по умолчанию
var ToSTOK = skuToSTOK[sku]
   // console.log("results skuToWeight: " + JSON.stringify(skuToWeight, null, 2));
    skuDataWithDays[date] = (newData[sku][date]+ToSTOK) * weight * 0.25;
  }
  newDataWithDays[sku] = skuDataWithDays;
}
console.log("results newDataWithDays: " + JSON.stringify(newDataWithDays, null, 2));

calculateStorageCost(skuToWeight, newData,skuToSTOK)



var totalSales = {};
for (var sku in newDataWithDays) {
  var skuData = newDataWithDays[sku];
  var total = 0;
  for (var date in skuData) {
    total += skuData[date];
  }
  totalSales[sku] = total;
}
console.log("Total sales: " + JSON.stringify(totalSales, null, 2));

var sum = 0;
for (var sku in totalSales) {
  if (totalSales[sku] !== null) {
    sum += totalSales[sku];
  }
}

console.log(sum);
var grandTotal = 0;
for (var sku in totalSales) {
  grandTotal += totalSales[sku];
}
console.log("Grand total sales: " + grandTotal);

console.log("cumulativeAmount: " + cumulativeAmount);

}
