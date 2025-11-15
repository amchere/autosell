function Clasters() {
  reFRESHdata()
  var url = "https://api-seller.ozon.ru/v2/analytics/stock_on_warehouses";
  var data = [];
  Logger.log(sheetHeaders)
   var presentColumn = sheetHeaders.indexOf("result.items.stocks.stocks.present") + 1;
  var comingColumn = sheetHeaders.indexOf("result.items.stocks.coming") + 1;

  for (var k = 0; k < lastRowApikey-2; k++) {
    var headers = {
      "Content-Type": "application/json",
      "Client-Id": Clientid[k][0],
      "Api-Key": Apikey[k][0],
    };
    var payload = {
      "limit": 1000,
      "offset": 0,
      "warehouse_type": "ALL"
    };
    var options = {
      "method": "POST",
      "headers": headers,
      "payload": JSON.stringify(payload),
      'muteHttpExceptions': true
    };
    var response = callOZON(url, options);
    data.push(response);
  }

  for (var i = 0; i < IDSKU.length; i++) {
    var sku = IDSKU[i];
    var totalPromisedAmount = 0;
    var warehouseNamesFreeToSellAmounts = [];
    var warehouseNamesPromisedAmounts = [];
    for (var l = 0; l < data.length; l++) {
      for (var j = 0; j < data[l].result.rows.length; j++) {
        if (data[l].result.rows[j].sku == sku) {
          totalPromisedAmount += data[l].result.rows[j].promised_amount;
          warehouseNamesFreeToSellAmounts.push(data[l].result.rows[j].warehouse_name + ": " + data[l].result.rows[j].free_to_sell_amount);
          warehouseNamesPromisedAmounts.push(data[l].result.rows[j].warehouse_name + ": " + data[l].result.rows[j].promised_amount);
        }
      }
    }
//Logger.log(warehouseNamesFreeToSellAmounts)
Logger.log(presentColumn)

    if (presentColumn > 0) {
      sheetOZON.getRange(onerow + 1 + i, presentColumn).setNote(warehouseNamesFreeToSellAmounts.join("\n"));
    }
if (comingColumn > 0) {
  var sum = warehouseNamesPromisedAmounts.reduce(function(a, b) {
    var amount = Number(b.split(": ")[1]);
    return a + (isNaN(amount) ? 0 : amount);
  }, 0);
  var cell = sheetOZON.getRange(onerow + 1 + i, comingColumn);
  cell.setNote(warehouseNamesPromisedAmounts.join("\n"));
  cell.setValue(sum);
}

  }
}
