function writeToSheetLITE(data) {
  
  data.forEach(function(item) {
    var idIndex = IDValues.indexOf(item.id);
    if (idIndex !== -1) {
      sheetHeaders.forEach(function(header, index) {
        if (header in item) {
          sheetOZON.getRange(onerow + idIndex + 1, index + 1).setValue(item[header]);
        }
      });
    }
  });
}
