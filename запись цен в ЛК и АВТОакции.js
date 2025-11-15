function pushprice() {
  var auto_action_enabled = "ENABLED";
  var minprice = dataObjects['result.items.min_price']; // Получаем min_price из dataObjects
  var maxprice = dataObjects['result.items.price']; // Получаем price из dataObjects

  var old_price = maxprice.map(function(price) {
    return price * 2;
  });

  var uniqueKAB = [...new Set(KAB)]; // Получаем уникальные значения KAB

  for (var i = 0; i < uniqueKAB.length; i++) {
    var prices = [];
    for (var A = 0; A < IDValues.length; A++) {
      if (KAB[A] === uniqueKAB[i]) {
        prices.push({
          "auto_action_enabled": auto_action_enabled,
          "currency_code": "RUB",
          "min_price": minprice[A].toString(),
          "offer_id": "",
          "old_price": old_price[A].toString(),
          "price": maxprice[A].toString(),
          "price_strategy_enabled": "DISABLED",
          "product_id": IDValues[A]
        });
      }
    }

    var data = { "prices": prices };

    var headers = {
      "Client-Id": Clientid[i][0], 
      "Api-Key": Apikey[i][0],
      "Content-Type": "application/json"
    };

    var options = {
      'method': 'POST',
      'contentType': 'application/json',
      'headers': headers,
      'payload': JSON.stringify(data),
      'muteHttpExceptions': true
    };
    console.log("uniqueKAB"+i);
    var response = UrlFetchApp.fetch("https://api-seller.ozon.ru/v1/product/import/prices", options);
    console.log(response.getContentText());

    
  }
}


function savePRICES(SETprices) {
  var uniqueKAB = [...new Set(KAB)]; // Получаем уникальные значения KAB

  for (var i = 0; i < uniqueKAB.length; i++) {
    var prices = SETprices.filter(price => KAB[IDValues.indexOf(price.product_id)] === uniqueKAB[i]);

    var data = { "prices": prices };

    var headers = {
      "Client-Id": Clientid[i][0], 
      "Api-Key": Apikey[i][0],
      "Content-Type": "application/json"
    };

    var options = {
      'method': 'POST',
      'contentType': 'application/json',
      'headers': headers,
      'payload': JSON.stringify(data),
      'muteHttpExceptions': true
    };
    console.log("uniqueKAB"+i);
    var response = UrlFetchApp.fetch("https://api-seller.ozon.ru/v1/product/import/prices", options);
    console.log(response.getContentText());
  }
}
















