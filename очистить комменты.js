function removeAllComments() {

  var range = sheetOZON.getDataRange();
  var notes = range.getNotes();

  for (var i = 0; i < notes.length; i++) {
    for (var j = 0; j < notes[i].length; j++) {
      if (notes[i][j] !== '') {
        sheet.getRange(i+1, j+1).clearNote();
      }
    }
  }
}
