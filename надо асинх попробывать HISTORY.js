function HISTORY() {
  var period = 90;
  reFRESHdata()
  for (var A = 0; A < lastRowApikey-2; A++) {
    var today = new Date().toISOString().slice(0, 10);
    var currentDate = new Date(Date.now() - period * 86400000).toISOString().slice(0, 10);
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };
    
    var offset = 0;
    var limit = 1000;
    var data = [];
    
    while (true) {
      var requestData = {
        "date_from": currentDate,
        "date_to": today,
        "metrics": [
          "ordered_units",
          "revenue",
          //session_view_search — сессии с показом в поиске или в категории,
//session_view_pdp — сессии с показом на карточке товара,
//session_view — всего сессий, 
          //
          "position_category",
          "cancellations",
          "returns",
          "hits_view",
          "hits_view_pdp",
          "hits_tocart"
        ],
        "dimension": ["sku"], //"sku"
        "filters": [],
        "sort": [
        //  { "key": "sku" }
        ],
        "limit": limit,
        "offset": offset
      };
  
      var options = {
        "method": "post",
        "headers": headers,
        "payload": JSON.stringify(requestData),
         "muteHttpExceptions": true
      };
      
      var url = "https://api-seller.ozon.ru/v1/analytics/data";
      var response = callOZON(url, options);
      
      if (response.length == 0) {
        break;
      }
      
      data = data.concat(response);
      offset += limit;
      //   sheetOZON.toast('загружено продаж, шт:', data.length, 1);
      console.log('загружено продаж, шт:', data.length);
    }
    
  }
     console.log(data.length);
     console.log(JSON.stringify(data, null, 2));

}

//for (var i = 0; i < sheetHeaders.length; i++) {
//    var header = sheetHeaders[i];
 //   if (header.startsWith("result.sell")) { 
   //   var days = parseInt(header.slice(11)); 
     // var startDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);

