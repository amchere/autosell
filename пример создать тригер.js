function createTrigger() {
  ScriptApp.newTrigger('fetchReports')
      .timeBased()
      .everyMinutes(5)
      .create();
}
