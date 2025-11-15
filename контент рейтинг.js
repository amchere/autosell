function ratingbysku() {
  var url = "https://api-seller.ozon.ru/v1/product/rating-by-sku";
  var chunkSize = 100; // Размер части

  var A = 0; 
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };

    for (var i = 0; i < IDSKU.length; i += chunkSize) {
      var chunk = IDSKU.slice(i, i + chunkSize); // Получаем часть массива

      var data = {
        "skus": chunk
      };

      var options = {
        'method' : 'post',
        'headers': headers,
        'payload' : JSON.stringify(data)
      };

      var response = UrlFetchApp.fetch(url, options);
    var responseData = JSON.parse(response.getContentText());
Logger.log("responseData: " + JSON.stringify(responseData));

    // Выводим значения "sku" и "rating" в лог
    for (var i = 0; i < responseData.products.length; i++) {
      var product = responseData.products[i];
      Logger.log("SKU: " + product.sku + ", Rating: " + product.rating);
      }
     var  transformedData=transformData(responseData)
        writeToSheetLITEsku(transformedData);
    }
  }

function transformData(data) {
  return data.products.map(function(product) {
    return {
      id: product.sku,
      rating: product.rating
      // Добавьте здесь другие свойства, если они вам нужны
    };
  });

}










