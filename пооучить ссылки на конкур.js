function KONKURENT() {

  var url = 'https://api-seller.ozon.ru/v1/report/products/create';
  for (var A = 0; A < lastRowApikey-2; A++) {
    var headers = {
      'Content-Type': 'application/json',
      'Client-Id':  Clientid [A][0],
      'Api-Key': Apikey[A][0]
    };
    var data = {
      
"language": "DEFAULT",
"search": "",
"sku": IDSKU,
"visibility": "ALL"

    };
    var options = {
      'method': 'post',
      'headers': headers,
      'payload': JSON.stringify(data)
    };
    var response = callOZON(url, options);
           Logger.log('response' + JSON.stringify(response.result));
reportCode = JSON.parse(response.getContentText());
 Logger.log('reportCode' + JSON.stringify(reportCode));
  KONKURENTotchet(reportCode, clientId, apiKey)
  }
}
 
function KONKURENTotchet(reportCode, clientId, apiKey) {

  var url = 'https://api-seller.ozon.ru/v1/report/products/create';
  
    var headers = {
      'Content-Type': 'application/json',
      'Client-Id':  clientId,
      'Api-Key': apiKey
    };
    var data = {

"code": reportCode


    };
    var options = {
      'method': 'post',
      'headers': headers,
      'payload': JSON.stringify(data)
    };
    var response = callOZON(url, options);
           Logger.log('response' + JSON.stringify(response));
    
  
  }





  

