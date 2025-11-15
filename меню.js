function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var menu = ui.createMenu("OZON");

  for (var i = 0; i < lastRowApikey-2; i++) {
    menu.addItem("Загрузить товары с озон кабинет" + (i) + "(перезапишет всю таблицу вниз!)", "getProductList" + (i));
  }
  menu.addItem("Загрузить товары с WB кабинет", "WBProductList");
  menu.addSeparator();
  menu.addItem("ОБНОВИТЬ ТАБ1", "MAIN");
    menu.addItem("ОБНОВИТЬ ТАБ2", "MAIN1");
  menu.addSeparator();
  menu.addItem("Сделать резервную копию(на 2й вкладке)", "backupSheet");
  menu.addSeparator();
  checkProductMatches
    menu.addItem("проверить ску в 1 кабинете после переноса карточек", "checkProductMatches");
      menu.addSeparator();
  menu.addItem("Развернуть столбцы", "unhideColumn");
  menu.addItem("Свернуть столбцы", "checkAndHideColumns");
  menu.addItem("обновить ВСЕ", "unhideColumn");
  menu.addItem("записать цены из таб в ЛК", "pushprice");
  menu.addItem("закупить товары", "unhideColumn");
  menu.addItem("АВТОвыкуп", "autosell14");
  menu.addItem("скопировать на вб", "copywb");
  menu.addItem("пересчитоть МИН цены и ROI", "MIN");
  menu.addItem("авто закуп ", "ЗАКУП");

  var ui = SpreadsheetApp.getUi(); ui.createMenu('VK Авторизация') .addItem('Начать авторизацию', 'showAuthorizationLinkNew') .addToUi();

  menu.addToUi();
  autosell14()
}

for (let i = 0; i < lastRowApikey-2; i++) {
  this["getProductList" + (i)] = function() {
    var response = Browser.msgBox('Вы действительно хотите загрузить товары с ОЗОН?', Browser.Buttons.YES_NO);
    if (response == 'yes') {
      getProductList(i);
    } 
  }
}

function backupSheet() {
  var sheet =sheetOZON;
  var backupSheet = sheet.copyTo(sheet.getParent());
  backupSheet.setName(sheet.getName() + " Backup");
}

function unhideColumn() {
   var sheet =sheetOZON;
  var maxColumns = sheet.getMaxColumns();
  sheet.unhideColumn(sheet.getRange(1, 1, 1, maxColumns));
}

function checkAndHideColumns() {
  var sheet =sheetOZON;
  var range = sheet.getRange(12, 1, 1, sheet.getLastColumn());
  var values = range.getValues()[0];
  
  for (var i = 0; i < values.length; i++) {
    if (values[i] === true) {
      sheet.hideColumns(i + 1);
    }
  }
}
