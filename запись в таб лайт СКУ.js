function writeToSheetLITEsku(data) {
  
  data.forEach(function(item) {
    var idIndex = IDSKU.indexOf(item.id);
    Logger.log("writeToSheetLITEskuidIndex"+idIndex)
    if (idIndex !== -1) {
      sheetHeaders.forEach(function(header, index) {
        if (header in item) {

         Logger.log("writeToSheetLITEsku index"+index)  
          sheetOZON.getRange(onerow + idIndex + 1, index + 1).setValue(item[header]);
        }
      });
    }
  });
}
