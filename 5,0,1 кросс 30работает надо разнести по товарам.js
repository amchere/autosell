function KROSS() {
  // обновляем данные
  reFRESHdata();

  // Объект для хранения сумм Quantity и volume_in_litres по каждому SKU
  var skuData = {};

  for (var A = 0; A < lastRowApikey - 2; A++) {
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };

    var allOrders = getAllSupplyOrders(headers);
    Logger.log("All supply orders: " + JSON.stringify(allOrders));

    allOrders.forEach(orderId => {
      var supplyOrderDetails = getSupplyOrderDetails(orderId, headers);

      if (supplyOrderDetails.orders && supplyOrderDetails.orders.length > 0) {
        supplyOrderDetails.orders.forEach(order => {
          // Фильтруем заказы по creation_date (только за последний месяц)
          var creationDate = new Date(order.creation_date);
          var oneMonthAgo = new Date();
          oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

          if (creationDate >= oneMonthAgo) {
            order.supplies.forEach(supply => {
              var bundleDetails = getBundleDetails(supply.bundle_id, headers);

              if (bundleDetails.items && bundleDetails.items.length > 0) {
                bundleDetails.items.forEach(item => {
                  var sku = item.sku;
                  var quantity = item.quantity;
                  var volume = item.volume_in_litres;
                  var name = item.name;

                  // Инициализируем объект для SKU, если еще не инициализирован
                  if (!skuData[sku]) {
                    skuData[sku] = {
                      name: name,
                      totalQuantity: 0,
                      totalVolume: 0,
                      deliveryDates: []
                    };
                  }

                  // Суммируем Quantity и volume_in_litres для каждого уникального SKU
                  skuData[sku].totalQuantity += quantity;
                  skuData[sku].totalVolume += volume;

                  // Добавляем дату поставки
                  skuData[sku].deliveryDates.push(creationDate);

                  Logger.log("Order ID: " + order.supply_order_id + ", Item: " + item.name + ", Quantity: " + item.quantity + ", SKU: " + sku + ", Delivery Date: " + creationDate);
                });
              } else {
                Logger.log("No bundle details found for Bundle ID: " + supply.bundle_id);
              }
            });
          }
        });
      } else {
        Logger.log("No supply order details found for Order ID: " + orderId);
      }
    });
  }

  // Выводим суммарные Quantity, volume_in_litres и даты поставки для каждого уникального SKU
  for (var sku in skuData) {
    Logger.log("SKU: " + sku + ", Name: " + skuData[sku].name + ", Total Quantity: " + skuData[sku].totalQuantity + ", Total Volume: " + skuData[sku].totalVolume + ", Delivery Dates: " + skuData[sku].deliveryDates.join(', '));
  }
}

function getAllSupplyOrders(headers) {
  var allOrders = [];
  var fromSupplyOrderId = 0;
  var limit = 100;
  var hasMoreData = true;

  // Получаем текущую дату и дату 3 месяца назад
  var currentDate = new Date();
  var threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(currentDate.getMonth() - 3);

  while (hasMoreData) {
    var supplyOrderList = getSupplyOrderList(headers, fromSupplyOrderId, limit, threeMonthsAgo);
    if (supplyOrderList && supplyOrderList.supply_order_id && supplyOrderList.supply_order_id.length > 0) {
      allOrders = allOrders.concat(supplyOrderList.supply_order_id);
      fromSupplyOrderId = supplyOrderList.supply_order_id[supplyOrderList.supply_order_id.length - 1];
    } else {
      hasMoreData = false;
    }
  }

  return allOrders;
}

function getSupplyOrderList(headers, fromSupplyOrderId, limit, fromDate) {
  var url = "https://api-seller.ozon.ru/v2/supply-order/list";
  var requestData = {
    "filter": {
      "states": ["ORDER_STATE_COMPLETED"],
      "date_from": fromDate.toISOString().split('T')[0] // Форматируем дату в ISO строку
    },
    "paging": {
      "from_supply_order_id": fromSupplyOrderId,
      "limit": limit
    }
  };
  var options = {
    "method": "post",
    "headers": headers,
    "payload": JSON.stringify(requestData),
    "muteHttpExceptions": true
  };
  var response = UrlFetchApp.fetch(url, options);
  return JSON.parse(response.getContentText());
}

function getSupplyOrderDetails(orderId, headers) {
  var url = "https://api-seller.ozon.ru/v2/supply-order/get";
  var requestData = {
    "order_ids": [orderId]
  };
  var options = {
    "method": "post",
    "headers": headers,
    "payload": JSON.stringify(requestData),
    "muteHttpExceptions": true
  };
  var response = UrlFetchApp.fetch(url, options);
  return JSON.parse(response.getContentText());
}

function getBundleDetails(bundleId, headers) {
  var url = "https://api-seller.ozon.ru/v1/supply-order/bundle";
  var requestData = {
    "bundle_ids": [bundleId],
    "is_asc": true,
    "limit": 100
  };
  var options = {
    "method": "post",
    "headers": headers,
    "payload": JSON.stringify(requestData),
    "muteHttpExceptions": true
  };
  var response = UrlFetchApp.fetch(url, options);
  return JSON.parse(response.getContentText());
}
