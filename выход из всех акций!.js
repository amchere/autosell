function AKZIAoffALL() {

   
    // Проходим по массиву IDValues и KAB и вызываем функцию AKZIAoff для каждого значения
    for (var i = 0; i < IDValues.length; i++) {
        var KABValue = parseFloat(KAB[i]); // Преобразуем KABValue в число типа Double
        var IDValue = parseFloat(IDValues[i]); // Преобразуем IDValue в число типа Double
        AKZIAoff(KABValue, IDValue);
    }
}

  

