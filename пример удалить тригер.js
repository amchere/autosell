function deleteTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'fetchReports') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}
