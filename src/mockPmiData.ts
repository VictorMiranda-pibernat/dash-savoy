import type { PmiProcessItem, PmiDashboardData, ModalType, CanalRfbType, ProcessStatus } from "./types";
import { computeDashboardDataFromProcesses } from "./analyticsUtils";

const PRODUTOS_PMI = [
  "LEITE EM PO INTEGRAL",
  "LEITE EM PO DESNATADO",
  "SEBO BOVINO",
  "TAURINA",
  "MIX BOVINO",
  "CORAÇÃO DE FRANGO",
  "WHEY PROTEIN",
  "PICANHA",
  "COSTELA BOVINA",
  "ALCATRA",
  "MANTEIGA EM BLOCO",
  "GORDURA ANIMAL"
];

const PORTOS_FRONTEIRAS = [
  { nome: "IRF - SÃO BORJA", filial: "SBJ", modal: "Rodoviário" as ModalType, peso: 28 },
  { nome: "ALF - URUGUAIANA", filial: "URG", modal: "Rodoviário" as ModalType, peso: 22 },
  { nome: "ALF - FOZ DO IGUAÇU", filial: "FZI", modal: "Rodoviário" as ModalType, peso: 20 },
  { nome: "IRF - CHUÍ", filial: "CHU", modal: "Rodoviário" as ModalType, peso: 9 },
  { nome: "IRF SANTANA DO LIVRAMENTO", filial: "SLV", modal: "Rodoviário" as ModalType, peso: 8 },
  { nome: "PORTO DE SANTOS", filial: "STS", modal: "Marítimo" as ModalType, peso: 6 },
  { nome: "PORTO DE MANAUS", filial: "MAO", modal: "Marítimo" as ModalType, peso: 4 },
  { nome: "AEROPORTO DE GUARULHOS", filial: "GRU", modal: "Aéreo" as ModalType, peso: 2 },
  { nome: "PORTO DE SAO FRANCISCO DO SUL", filial: "SFS", modal: "Marítimo" as ModalType, peso: 1 }
];

const FABRICANTES = [
  "FRIGORÍFICO LAS PIEDRAS S.A.",
  "COOPERATIVA DE PRODUCTORES DE LECHE LA HOLANDA LTDA",
  "CONAPROLE - COOP. NACIONAL DE PRODUCTORES DE LECHE",
  "MARFRIG URUGUAY S.A.",
  "MINERVA FOODS PARAGUAY S.A.",
  "PULSA S.A. FRIGORÍFICO PUL",
  "FRIGORÍFICO TACUAREMBÓ S.A.",
  "MASTELLONE HERMANOS S.A. (LA SERENÍSIMA)",
  "SANCOR COOPERATIVAS UNIDAS LTDA",
  "ARREBEEF S.A."
];

export function generateMockPmiData(count = 120): PmiDashboardData {
  const processos: PmiProcessItem[] = [];
  const baseYear = 2026;

  for (let i = 0; i < count; i++) {
    const portoObj = PORTOS_FRONTEIRAS[i % PORTOS_FRONTEIRAS.length];
    const produto = PRODUTOS_PMI[i % PRODUTOS_PMI.length];
    const fabricante = FABRICANTES[i % FABRICANTES.length];
    
    // Mês entre 01 e 10 de 2026
    const mesNum = (i % 10) + 1;
    const diaNum = (i % 26) + 1;
    const mesStr = String(mesNum).padStart(2, "0");
    const diaStr = String(diaNum).padStart(2, "0");

    const dataEmbarque = `${baseYear}-${mesStr}-${diaStr}`;
    const diasTransito = portoObj.modal === "Marítimo" ? 14 : portoObj.modal === "Aéreo" ? 2 : 3;
    const dChegadaDate = new Date(new Date(dataEmbarque).getTime() + diasTransito * 86400000);
    const dataChegada = dChegadaDate.toISOString().split("T")[0];

    const dRegDiDate = new Date(dChegadaDate.getTime() + 2 * 86400000);
    const dataRegistroDi = dRegDiDate.toISOString().split("T")[0];

    // 85% Concluído, 10% Desembaraçado, 5% Em trânsito
    const isEmTransito = i % 20 === 0;
    const isDesembaracando = i % 15 === 0 && !isEmTransito;

    let dataDesembaraco: string | undefined = undefined;
    let dataLiberacao: string | undefined = undefined;
    let dataSaida: string | undefined = undefined;
    let statusGeral: ProcessStatus = "Em Trânsito Internacional";

    if (!isEmTransito) {
      const dDesembDate = new Date(dRegDiDate.getTime() + 2 * 86400000);
      dataDesembaraco = dDesembDate.toISOString().split("T")[0];
      statusGeral = "Liberado / Desembaraçado";

      if (!isDesembaracando) {
        const dLibDate = new Date(dDesembDate.getTime() + 1 * 86400000);
        dataLiberacao = dLibDate.toISOString().split("T")[0];
        const dSaidaDate = new Date(dLibDate.getTime() + 1 * 86400000);
        dataSaida = dSaidaDate.toISOString().split("T")[0];
        statusGeral = "Concluído (Saída Recinto)";
      }
    }

    // Canal: 94% Verde, 4% Amarelo, 2% Vermelho
    let canalRfb: CanalRfbType = "VERDE";
    let temOcorrencia = false;
    let motivoOcorrencia: string | undefined = undefined;

    if (i % 30 === 7) {
      canalRfb = "AMARELO";
      temOcorrencia = true;
      motivoOcorrencia = "Parametrização RFB: Canal Amarelo (Conferência Documental)";
    } else if (i % 50 === 13) {
      canalRfb = "VERMELHO";
      temOcorrencia = true;
      motivoOcorrencia = "Parametrização RFB: Canal Vermelho (Conferência Física e Documental)";
    }

    const isDuimp = i % 12 === 0;
    const tipoDocumento = isDuimp ? "DUIMP" : "DI";
    const diNumero = isDuimp ? `26BR000${1000 + i}` : `26/${String(1000000 + i).slice(1)}-${i % 9}`;
    const numProc = `${portoObj.filial}I${2650000 + i}`;
    const refPmi = `PMI${870000 + i} - RUNFO`;

    processos.push({
      id: numProc,
      numeroProcesso: numProc,
      refPmi,
      viaTransporte: portoObj.modal,
      modal: portoObj.modal,
      portoFronteira: portoObj.nome,
      produto,
      fabricante,
      canalRfb,
      diNumero,
      diSituacao: canalRfb,
      tipoDocumento,
      conhecimento: `001AR${400000000 + i}`,
      ceMercanteMic: portoObj.modal === "Marítimo" ? `132600${10000 + i}` : undefined,
      liNumero: i % 4 === 0 ? `26/${String(1200000 + i).slice(1)}-0` : undefined,
      lpcoNumero: i % 6 === 0 ? `LPCO-26-${1000 + i}` : undefined,
      dataEmbarque,
      dataChegada,
      dataRegistroFcomex: dataChegada,
      dataRegistroDi,
      dataDesembaraco,
      dataLiberacaoMercadoria: dataLiberacao,
      dataSaidaRecinto: dataSaida,
      statusGeral,
      temOcorrencia,
      motivoOcorrencia,
      filial: portoObj.filial,
      cliente: "PMI Foods",
      paisOrigem: portoObj.filial === "FZI" ? "Paraguai" : "Uruguai"
    });
  }

  return computeDashboardDataFromProcesses(processos);
}

// Backward compatibility alias
export const generateMockLactalisData = generateMockPmiData;
