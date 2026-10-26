// Dados extraídos da planilha operacional FOLLOW PMI.ods enviada pela equipe de operações ao cliente
export interface FollowPmiItem {
  refPmiOriginal: string;
  refNumero: string;
  exportador: string;
  fronteira: string;
  lpco: string;
  statusLpco: string;
  canalInspecao: string;
  registroLpco: string;
  dataChegada: string;
  liberacao: string;
  saida: string;
  parecerOperacional: string;
}

export const FOLLOW_PMI_RECORDS: FollowPmiItem[] = [
  {
    "refPmiOriginal": "PMI 893920",
    "refNumero": "893920",
    "exportador": "GARCIA HNOS",
    "fronteira": "URUGUAIANA",
    "lpco": "I2600856471",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "COLETA DE AMOSTRA",
    "registroLpco": "28/08/26",
    "dataChegada": "29/08/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Amostra não conforme / Ag do agendamento"
  },
  {
    "refPmiOriginal": "PMI 893930",
    "refNumero": "893930",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600886463",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "COLETA DE AMOSTRA",
    "registroLpco": "08/09/26",
    "dataChegada": "11/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Previsão para conclusão das analises 01/10"
  },
  {
    "refPmiOriginal": "PMI 890383",
    "refNumero": "890383",
    "exportador": "PROLESUR",
    "fronteira": "URUGUAIANA",
    "lpco": "I2600902727",
    "statusLpco": "INSPEÇÃO FISICA",
    "canalInspecao": "COLETA DE AMOSTRA",
    "registroLpco": "11/09/26",
    "dataChegada": "16/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno do laboratorio"
  },
  {
    "refPmiOriginal": "PMI 894777",
    "refNumero": "894777",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600933260",
    "statusLpco": "INSPEÇÃO FISICA",
    "canalInspecao": "COLETA DE AMOSTRA",
    "registroLpco": "21/09/26",
    "dataChegada": "24/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Coleta prevista para ocorrer partir de segunda /tem 12 coletas na frente"
  },
  {
    "refPmiOriginal": "PMI 894779",
    "refNumero": "894779",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600933724",
    "statusLpco": "EM EXIGENCIA",
    "canalInspecao": "CONF FISICA",
    "registroLpco": "21/09/26",
    "dataChegada": "24/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag CSI ajustado"
  },
  {
    "refPmiOriginal": "PMI 893469",
    "refNumero": "893469",
    "exportador": "LA POMPEYA",
    "fronteira": "URUGUAIANA",
    "lpco": "I2600942351",
    "statusLpco": "INSPEÇÃO FISICA",
    "canalInspecao": "CONF FISICA",
    "registroLpco": "23/09/26",
    "dataChegada": "24/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Documentos sendo apresentados / Veiculo chamado para encostar"
  },
  {
    "refPmiOriginal": "PMI 894789",
    "refNumero": "894789",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600943270",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF FISICA",
    "registroLpco": "23/09/26",
    "dataChegada": "25/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag envio do XML do COD"
  },
  {
    "refPmiOriginal": "PMI 895826",
    "refNumero": "895826",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600946849",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag transporte entregar os docs"
  },
  {
    "refPmiOriginal": "PMI 894705",
    "refNumero": "894705",
    "exportador": "LA ANONIMA",
    "fronteira": "DIONISIO",
    "lpco": "I2600943434",
    "statusLpco": "INSPEÇÃO FISICA",
    "canalInspecao": "CONF FISICA",
    "registroLpco": "23/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Documentos sendo apresentados"
  },
  {
    "refPmiOriginal": "PMI 894425",
    "refNumero": "894425",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600948138",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno sobre a conta com saldo insuficiente"
  },
  {
    "refPmiOriginal": "PMI 894426",
    "refNumero": "894426",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600948128",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno sobre a conta com saldo insuficiente"
  },
  {
    "refPmiOriginal": "PMI 894424",
    "refNumero": "894424",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600948061",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "24/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893956",
    "refNumero": "893956",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600947973",
    "statusLpco": "INSPEÇÃO FISICA",
    "canalInspecao": "CONF FISICA",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag transporte entregar os docs"
  },
  {
    "refPmiOriginal": "PMI 893957",
    "refNumero": "893957",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600947492",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno sobre a conta com saldo insuficiente"
  },
  {
    "refPmiOriginal": "PMI 893958",
    "refNumero": "893958",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600947419",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno sobre a conta com saldo insuficiente"
  },
  {
    "refPmiOriginal": "PMI 893959",
    "refNumero": "893959",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600947401",
    "statusLpco": "DEFERIDO",
    "canalInspecao": "CONF DOCUMENTAL",
    "registroLpco": "24/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag retorno sobre a conta com saldo insuficiente"
  },
  {
    "refPmiOriginal": "PMI 894427",
    "refNumero": "894427",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600951651",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 894428",
    "refNumero": "894428",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600953322",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 894488",
    "refNumero": "894488",
    "exportador": "SUCESORES DE ALFREDO",
    "fronteira": "SÃO BORJA",
    "lpco": "I2600951883",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "27/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 894787",
    "refNumero": "894787",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600953121",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 894788",
    "refNumero": "894788",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600953152",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 894790",
    "refNumero": "894790",
    "exportador": "CHORTITZER",
    "fronteira": "FOZ",
    "lpco": "I2600953236",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893960",
    "refNumero": "893960",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600953247",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893961",
    "refNumero": "893961",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600953274",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893963",
    "refNumero": "893963",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600954569",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "28/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893966",
    "refNumero": "893966",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600953330",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893969",
    "refNumero": "893969",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600953275",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "-",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  },
  {
    "refPmiOriginal": "PMI 893964",
    "refNumero": "893964",
    "exportador": "LACTOLANDA",
    "fronteira": "FOZ",
    "lpco": "I2600952819",
    "statusLpco": "EM ANALISE",
    "canalInspecao": "EM ANALISE",
    "registroLpco": "25/09/26",
    "dataChegada": "26/09/26",
    "liberacao": "",
    "saida": "",
    "parecerOperacional": "Ag analise LPCO"
  }
];

// Índice rápido por número da Ref (ex: '893920' -> FollowPmiItem)
export const FOLLOW_PMI_MAP: Record<string, FollowPmiItem> = {};
FOLLOW_PMI_RECORDS.forEach(item => {
  if (item.refNumero) {
    FOLLOW_PMI_MAP[item.refNumero] = item;
  }
  if (item.lpco) {
    FOLLOW_PMI_MAP[item.lpco] = item;
  }
});
