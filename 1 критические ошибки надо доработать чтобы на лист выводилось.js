function getERROR() {
  const url = "https://api-seller.ozon.ru/v3/product/list";
  var allItems = [];

  var visibilities = ["INVISIBLE","NOT_MODERATED", "DISABLED", "STATE_FAILED", "VALIDATION_STATE_PENDING", "VALIDATION_STATE_FAIL",   "REMOVED_FROM_SALE", "BANNED", "OVERPRICED", "CRITICALLY_OVERPRICED", "EMPTY_BARCODE", "QUARANTINE", "OVERPRICED_WITH_STOCK", "PARTIAL_APPROVED", "IMAGE_ABSENT", "MODERATION_BLOCK"];

  for (var A = 0; A < lastRowApikey-2; A++) {
    const headers = {
      "Content-Type": "application/json",
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0]
    };

    for (var V = 0; V < visibilities.length; V++) {
      const payload = {
        "filter": { "visibility": visibilities[V] },
        "last_id": "",
        "limit": 1000
      };
      const options = {
        "method": "POST",
        "headers": headers,
        "payload": JSON.stringify(payload),
        'muteHttpExceptions': true
      };
      var data = callOZON(url, options);
      //Logger.log(data.result.items);

      if (data.result.items.length > 0) {
              for (var i = 0; i < data.result.items.length; i++) {



          if (data.result.items[i].status && data.result.items[i].status.item_errors.length > 0) {
            Logger.log(data.result.items[i].status.item_errors);
            for (var j = 0; j < data.result.items[i].status.item_errors.length; j++) {
              Logger.log('Item error description: ' + data.result.items[i].status.item_errors[j].description);
            }
          }

          if (data.result.items[i].decline_reasons) {
            Logger.log('Decline reasons: ' + JSON.stringify(data.result.items[i].decline_reasons));
          }

          if (data.result.items[i].is_fbo_visible !== true) {
            allItems.push(data.result.items[i]);
            Logger.log(visibilities[V] + JSON.stringify(data.result.items[i]));
          }
        }
      }
    }
  }
}
