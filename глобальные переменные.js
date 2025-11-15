var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
var sheet = spreadsheet.getSheetByName("AUTOsellSetup");
//var openByUrl = sheet.getRange("I1").getValue();
//var spreadsheet = SpreadsheetApp.openByUrl(openByUrl);
var sheetOZON = spreadsheet.getSheetByName("OZON");
var sheetAUTOsellSetup = spreadsheet.getSheetByName("AUTOsellSetup");
var onerow = sheetAUTOsellSetup.getRange("G1").getValue();
 // Logger.log("начато 1")
var dataA = sheetAUTOsellSetup.getRange("A1:A").getValues();
var lastRowApikey = dataA.filter(String).length;
var Clientid = sheetAUTOsellSetup.getRange("A3:A" + lastRowApikey).getValues().map(function(row) {
    return row.map(function(cell) {
        return cell.toString();
    });
});
//  Logger.log("начато 2")
var Apikey = sheetAUTOsellSetup.getRange("B3:B" + lastRowApikey).getValues().map(function(row) {
    return row.map(function(cell) {
        return cell.toString();
    });
});
var client_idPERF = sheetAUTOsellSetup.getRange("C3:C" + lastRowApikey).getValues().map(function(row) {
    return row.map(function(cell) {
        return cell.toString();
    });
});
var client_secretPERF = sheetAUTOsellSetup.getRange("D3:D" + lastRowApikey).getValues().map(function(row) {
    return row.map(function(cell) {
        return cell.toString();
    });
});




//  Logger.log("начато 3")
////////////////////////////

var sheetHeadersSetup = sheetAUTOsellSetup.getRange("A" + 3 + ":Z" + 3).getValues()[0];


var lastRowOZON = sheetOZON.getLastRow();

var sheetHeaders = sheetOZON.getRange("A" + onerow + ":ZZ" + onerow).getValues()[0];

 // Logger.log("начато 4")////тут перестарался надо не весь лист брать а что необхожимо всетаки

var ALLdataOZON = sheetOZON.getRange("A" + (onerow + 1) + ":" + "HH" +  + lastRowOZON).getValues();

// Удаление пустых строк
//  Logger.log("начато 5")//а это тогда лишнее и далее вобщем заного надо
ALLdataOZON = ALLdataOZON.filter(function(row) {
    return row.some(cell => cell !== "");
});
 // Logger.log("начато 6")
// Создаем объекты для хранения данных
var dataObjects = {};
for (var i = 0; i < sheetHeaders.length; i++) {
    dataObjects[sheetHeaders[i]] = [];
}
 // Logger.log("начато 7")
// Заполняем массивы данными
for (var i = 0; i < ALLdataOZON.length; i++) {
    for (var j = 0; j < sheetHeaders.length; j++) {
        dataObjects[sheetHeaders[j]].push(ALLdataOZON[i][j]);
    }
} 
// Logger.log("начато 8")
//var skuValues = dataObjects['sku']; // потом набить все что нет сюда
var IDValues = dataObjects['product_id']; // потом набить все что нет сюда
  IDValues = IDValues.map(Number);
var KAB = dataObjects['KAB']; // потом набить все что нет сюда
  KAB = KAB.map(Number);



var IDSKU = dataObjects['result.items.sku']; // потом набить все что нет сюда
  IDSKU = IDSKU.map(Number);
  var IDSKU = dataObjects['result.items.sku']
 // Logger.log("начато 9")
var sell60 = dataObjects['result.sell60'];
 //Logger.log("IDSKU"+IDSKU)
 //Logger.log("sell30 9"+sell30)
var allOutputArrays = {};

function reFRESHdata() {
  spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  sheet = spreadsheet.getSheetByName("AUTOsellSetup");
  //openByUrl = sheet.getRange("I1").getValue();
  //spreadsheet = SpreadsheetApp.openByUrl(openByUrl);
  sheetOZON = spreadsheet.getSheetByName("OZON");
  sheetAUTOsellSetup = spreadsheet.getSheetByName("AUTOsellSetup");
  onerow = sheetAUTOsellSetup.getRange("G1").getValue();

  dataA = sheetAUTOsellSetup.getRange("A1:A").getValues();
  lastRowApikey = dataA.filter(String).length;
  Clientid = sheetAUTOsellSetup.getRange("A3:A" + lastRowApikey).getValues().map(function(row) {
      return row.map(function(cell) {
          return cell.toString();
      });
  });

  Apikey = sheetAUTOsellSetup.getRange("B3:B" + lastRowApikey).getValues().map(function(row) {
      return row.map(function(cell) {
          return cell.toString();
      });
  });

  lastRowOZON = sheetOZON.getLastRow();
  sheetHeaders = sheetOZON.getRange("A" + onerow + ":ZZ" + onerow).getValues()[0];

  ALLdataOZON = sheetOZON.getRange("A" + (onerow + 1) + ":" + "ZZ" +  + lastRowOZON).getValues();

  ALLdataOZON = ALLdataOZON.filter(function(row) {
      return row.some(cell => cell !== "");
  });

  dataObjects = {};
  for (var i = 0; i < sheetHeaders.length; i++) {
      dataObjects[sheetHeaders[i]] = [];
  }

  for (var i = 0; i < ALLdataOZON.length; i++) {
      for (var j = 0; j < sheetHeaders.length; j++) {
          dataObjects[sheetHeaders[j]].push(ALLdataOZON[i][j]);
      }
  } 

  //skuValues = dataObjects['sku'];
  IDValues = dataObjects['product_id'];
  IDValues = IDValues.map(Number);
  IDSKU = dataObjects['result.items.sku']; // потом набить все что нет сюда
  IDSKU = IDSKU.map(Number);
  //Logger.log(sheetHeaders);
sell30 = dataObjects['result.sell30'];
allOutputArrays = {};





}
