function MAIN() {

// Очистка заметок с onerow + 1 по lastRowOZON
//for (var i = onerow + 1; i <= lastRowOZON; i++) {
 // var range = sheetOZON.getRange(i, 1, 1, sheetOZON.getLastColumn());
 // range.clearNote();
////}



  weightRequest(); //пидоры испортили апи 15,02 надо разобраться
  SpreadsheetApp.getActiveSpreadsheet().toast('weightRequest выполнена', 'Status', 1);
  
  STOK();
  SpreadsheetApp.getActiveSpreadsheet().toast('STOK выполнена', 'Status', 1);
  
  TEKPrice();
  SpreadsheetApp.getActiveSpreadsheet().toast('TEKPrice выполнена', 'Status', 1);

  Clasters();
  SpreadsheetApp.getActiveSpreadsheet().toast('Clasters выполнена', 'Status', 1);
  
 // HISTORY1();// вызывает бест прайс BESTPrice60
 // SpreadsheetApp.getActiveSpreadsheet().toast('HISTORY1 выполнена', 'Status', 1);

  LOGISTIK();
  SpreadsheetApp.getActiveSpreadsheet().toast('LOGISTIK выполнена', 'Status', 1);

getOzonFinanceTransactions()///24,09,25 ПЕРЕСЧИТЫВАЕТ ЛОГИСТИКУ ЗАНОГО БЕЗ ХРАНЕНИЯ И ПРАВИЛЬНО

HISTORY1();// вызывает бест прайс BESTPrice60
  SpreadsheetApp.getActiveSpreadsheet().toast('HISTORY1 выполнена', 'Status', 1);
ratingbysku()
  SpreadsheetApp.getActiveSpreadsheet().toast('ratingbysku выполнена', 'Status', 1);
   MIN();
  SpreadsheetApp.getActiveSpreadsheet().toast('MIN выполнена', 'Status', 1);
//RequestDRR()    /// запускает setDRR() и выкл продвижение это не запрос тек дрр!!
//  SpreadsheetApp.getActiveSpreadsheet().toast('RequestDRR выполнена', 'Status', 1);
getOzonFinanceTransactions()///24,09,25 ПЕРЕСЧИТЫВАЕТ ЛОГИСТИКУ ЗАНОГО БЕЗ ХРАНЕНИЯ И ПРАВИЛЬНО
}


  
////SpreadsheetApp.getUi().alert('Таблица полностью обнлвлена'); будет вылетать если не из меню!
function MAIN1() {
  //  MIN();
  //SpreadsheetApp.getActiveSpreadsheet().toast('MIN выполнена', 'Status', 1);
RequestDRR()    /// запускает setDRR() и выкл продвижение это не запрос тек дрр!!
 SpreadsheetApp.getActiveSpreadsheet().toast('RequestDRR выполнена', 'Status', 1);

getCampaign(); // ДРР надо отдельным тригером очень долго
  SpreadsheetApp.getActiveSpreadsheet().toast('getCampaign выполнена', 'Status', 1);
    MIN();
   // WB();

}
