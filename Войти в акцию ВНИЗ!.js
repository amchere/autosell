function добавитьТоварыВАкцию(KABValue, actionId, productIds, actionPrice) {



  
Logger.log("добавитьТоварыВАкциюТовары KABValue: " + KABValue);
Logger.log("добавитьТоварыВАкциюТовары actionId: " + actionId);
Logger.log("добавитьТоварыВАкциюТовары productIds: " + productIds);
Logger.log("добавитьТоварыВАкциюТовары actionPrice: " + actionPrice);









    var url = 'https://api-seller.ozon.ru/v1/actions/products/activate';

    var headers = {
        'Content-Type': 'application/json',
        'Client-Id': Clientid[KABValue][0], // Берем первый элемент массива Clientid
        'Api-Key': Apikey[KABValue][0]      // Берем первый элемент массива Apikey
    };

    // Формируем массив продуктов с stock: 1 и action_price
    var products = productIds.map(function(productId) {
        return {
            "product_id": productId,
            "action_price": actionPrice, // Добавляем action_price
            "stock": 1 // Указываем stock: 1 для каждого товара
        };
    });

    var body = {
        "action_id": actionId, // ID акции
        "products": products   // Массив объектов с product_id, action_price и stock
    };

    var options = {
        'method': 'POST',
        'headers': headers,
        'muteHttpExceptions': true,
        'payload': JSON.stringify(body)
    };

    try {
        var response = UrlFetchApp.fetch(url, options);

        Logger.log("добавитьТоварыВАкциюResponse Code: " + response.getResponseCode());
        Logger.log("добавитьТоварыВАкциюResponse Body: " + response.getContentText());

        var jsonResponse = JSON.parse(response.getContentText());

        // Логируем результаты
        if (response.getResponseCode() == 200) {
            Logger.log("добавитьТоварыВАкциюТовары успешно добавлены в акцию: " + JSON.stringify(jsonResponse));
        } else {
            Logger.log("добавитьТоварыВАкциюОшибка при добавлении товаров в акцию: " + JSON.stringify(jsonResponse));
        }
    } catch (error) {
        Logger.log("добавитьТоварыВАкциюОшибка при запросе: " + error);
    }
}