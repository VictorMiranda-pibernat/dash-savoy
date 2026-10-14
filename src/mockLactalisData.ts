import type { 
  LactalisProcessItem, 
  LactalisDashboardData, 
  ModalType, 
  OtdStatus, 
  DdlStatus, 
  DocStatus, 
  ProcessStatus,
  ModalMonthlyData,
  OtdMonthlyData,
  LeadTimeStageData,
  DocAgingData,
  OcorrenciaMotivoData
} from "./types";
import { computeDashboardDataFromProcesses } from "./analyticsUtils";

const PLANTAS_LACTALIS = [
  { nome: "Teutônia (RS)", cnpj: "07.432.517/0001-08", porto: "Porto de Rio Grande (BRRIG)" },
  { nome: "Itumbiara (GO)", cnpj: "07.432.517/0004-42", porto: "Porto de Santos (BRSSZ)" },
  { nome: "Barra Mansa (RJ)", cnpj: "07.432.517/0012-52", porto: "Porto do Rio de Janeiro (BRRIO)" },
  { nome: "Carambeí (PR)", cnpj: "07.432.517/0018-48", porto: "Porto de Paranaguá (BRPNG)" },
  { nome: "Ravena / Sabará (MG)", cnpj: "07.432.517/0022-24", porto: "Porto de Vitória (BRVIX)" },
  { nome: "São Paulo Matriz (SP)", cnpj: "07.432.517/0030-34", porto: "Aeroporto de Guarulhos (BRGRU)" },
];

const PRODUTOS_LACTALIS = [
  { sku: "LAC-MP-001", nome: "Leite em Pó Integral 25kg", categoria: "Leite em Pó", pesoMedioKg: 25000, valorMedioUsd: 82500 },
  { sku: "LAC-MP-002", nome: "Leite em Pó Desnatado 25kg", categoria: "Leite em Pó", pesoMedioKg: 24000, valorMedioUsd: 79200 },
  { sku: "LAC-QJ-101", nome: "Queijo Mussarela Bloco 4kg", categoria: "Queijos", pesoMedioKg: 20000, valorMedioUsd: 94000 },
  { sku: "LAC-QJ-102", nome: "Queijo Parmesão Forma 5kg", categoria: "Queijos", pesoMedioKg: 16000, valorMedioUsd: 112000 },
  { sku: "LAC-MT-201", nome: "Manteiga com Sal Bloco 25kg", categoria: "Manteigas", pesoMedioKg: 22000, valorMedioUsd: 125000 },
  { sku: "LAC-SR-301", nome: "Soro de Leite em Pó Concentrado", categoria: "Ingredientes Industriais", pesoMedioKg: 25000, valorMedioUsd: 58000 },
  { sku: "LAC-DC-401", nome: "Doce de Leite Tradicional Balde 10kg", categoria: "Especiais", pesoMedioKg: 18000, valorMedioUsd: 64000 },
  { sku: "LAC-CL-501", nome: "Creme de Leite UHT 1L (Cx 12un)", categoria: "Cremes", pesoMedioKg: 19500, valorMedioUsd: 48000 },
];

const DESTINOS = [
  { pais: "Estados Unidos", cliente: "Lactalis American Group Inc.", porto: "Port of Miami / Port of NY", modalPref: "Marítimo" as ModalType, diasMaritimo: 18, diasAereo: 3 },
  { pais: "Chile", cliente: "Cencosud Retail S.A.", porto: "Passo Los Libertadores / Valparaíso", modalPref: "Rodoviário" as ModalType, diasMaritimo: 14, diasRodov: 6 },
  { pais: "Argentina", cliente: "Carrefour Argentina / Mastellone", porto: "Paso de los Libres / Buenos Aires", modalPref: "Rodoviário" as ModalType, diasMaritimo: 8, diasRodov: 4 },
  { pais: "Uruguai", cliente: "Conaprole Import & Distribución", porto: "Jaguarão / Rivera / Montevidéu", modalPref: "Rodoviário" as ModalType, diasMaritimo: 6, diasRodov: 3 },
  { pais: "México", cliente: "Lactalis México S.A. de C.V.", porto: "Puerto de Veracruz", modalPref: "Marítimo" as ModalType, diasMaritimo: 22, diasAereo: 4 },
  { pais: "Japão", cliente: "Mitsubishi Corp. Food Div.", porto: "Port of Yokohama", modalPref: "Marítimo" as ModalType, diasMaritimo: 35, diasAereo: 5 },
  { pais: "Emirados Árabes", cliente: "Gulf Food Traders LLC", porto: "Jebel Ali Port (Dubai)", modalPref: "Marítimo" as ModalType, diasMaritimo: 28, diasAereo: 4 },
  { pais: "Reino Unido", cliente: "Lactalis McLelland Ltd.", porto: "Port of Southampton", modalPref: "Marítimo" as ModalType, diasMaritimo: 20, diasAereo: 3 },
  { pais: "Paraguai", cliente: "Retail S.A. Asunción", porto: "Ponte da Amizade / Assunção", modalPref: "Rodoviário" as ModalType, diasMaritimo: 10, diasRodov: 3 },
  { pais: "China", cliente: "Sinopharm Dairy Imports", porto: "Port of Shanghai", modalPref: "Marítimo" as ModalType, diasMaritimo: 38, diasAereo: 5 },
];

const AGENTES_ARMADORES = [
  { agente: "Kuehne+Nagel Logística", armador: "Maersk Line" },
  { agente: "DHL Global Forwarding", armador: "MSC Mediterranean Shipping" },
  { agente: "DSV Air & Sea", armador: "CMA CGM Group" },
  { agente: "Expeditors International", armador: "Hapag-Lloyd" },
  { agente: "Pibernat Logística Internacional", armador: "Hamburg Süd / ONE" },
  { agente: "Bolloré Logistics", armador: "LATAM Cargo / Lufthansa" },
];

const OCORRENCIAS_LIST = [
  { motivo: "Atraso no Agendamento de Coleta (Planta)", categoria: "Atraso de Coleta" as const, desc: "Veículo de coleta chegou após o fechamento da janela da planta." },
  { motivo: "Falta de Contêiner Reefer Food-Grade", categoria: "Atraso de Booking/Armador" as const, desc: "Armador com indisponibilidade de contêiner refrigerado no depot." },
  { motivo: "Divergência de Peso / Certificado Sanitário SIF", categoria: "Divergência Documental" as const, desc: "Correção necessária no certificado de análise emitido pelo MAPA." },
  { motivo: "Atraso de Conexão no Porto de Transbordo (Santos)", categoria: "Atraso de Booking/Armador" as const, desc: "Navio feeder atrasou atracação devido a mau tempo no canal." },
  { motivo: "Fiscalização e Amostragem MAPA / Vigiagro", categoria: "Retenção Alfandegária" as const, desc: "Conferência física e coleta de amostras para liberação sanitária." },
  { motivo: "Avaria Leve em Embalagem Secundária (Pallet)", categoria: "Avaria de Embalagem" as const, desc: "Reforço de filme stretch e substituição de cantoneira avariada." },
  { motivo: "No-Show de Motorista de Transferência", categoria: "No-Show Transportadora" as const, desc: "Transportadora rodoviária reprogramou o cavalo mecânico para o dia seguinte." },
];

// Helper determinístico para gerar datas consistentes
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatDateIso(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function generateMockLactalisData(): LactalisDashboardData {
  const processos: LactalisProcessItem[] = [];
  const now = new Date(2026, 9, 6); // 06 de Outubro de 2026 (Data Atual)
  let idCounter = 1001;

  // Gerar processos a partir da data de corte oficial (01 de Maio de 2026 até Outubro de 2026: 6 meses)
  // Meses: 0=Maio/26, 1=Junho/26, 2=Julho/26, 3=Agosto/26, 4=Setembro/26, 5=Outubro/26
  const months = [
    { year: 2026, month: 4, label: "Mai/26", num: 28 }, // Maio
    { year: 2026, month: 5, label: "Jun/26", num: 34 }, // Junho
    { year: 2026, month: 6, label: "Jul/26", num: 26 }, // Julho
    { year: 2026, month: 7, label: "Ago/26", num: 30 }, // Agosto
    { year: 2026, month: 8, label: "Set/26", num: 32 }, // Setembro
    { year: 2026, month: 9, label: "Out/26", num: 11 }, // Outubro (corrente)
  ];

  months.forEach((mObj, m) => {
    const baseMonthDate = new Date(mObj.year, mObj.month, 1);
    const numProcessosNoMes = mObj.num;

    for (let i = 0; i < numProcessosNoMes; i++) {
      const maxDays = mObj.month === 9 ? 6 : 28;
      const dayOffset = (i * 7) % maxDays + 1;
      const nfDate = new Date(baseMonthDate.getFullYear(), baseMonthDate.getMonth(), dayOffset);
      
      const planta = PLANTAS_LACTALIS[(i + m) % PLANTAS_LACTALIS.length];
      const destino = DESTINOS[(i * 3 + m) % DESTINOS.length];
      const produto = PRODUTOS_LACTALIS[(i + m * 2) % PRODUTOS_LACTALIS.length];
      const agente = AGENTES_ARMADORES[(i + m) % AGENTES_ARMADORES.length];

      // Determinar modal
      let modal: ModalType = destino.modalPref;
      if (i % 7 === 0) modal = "Aéreo";
      else if (i % 5 === 0 && destino.pais !== "Chile" && destino.pais !== "Argentina" && destino.pais !== "Uruguai" && destino.pais !== "Paraguai") modal = "Marítimo";

      // Marcos de tempo
      const diasColeta = modal === "Aéreo" ? 1 : 2;
      const dataCarregamentoPrev = addDays(nfDate, diasColeta);
      
      // Cut-off DDL
      const diasCutoff = modal === "Aéreo" ? 2 : modal === "Rodoviário" ? 3 : 5;
      const dataCutOff = addDays(nfDate, diasCutoff);
      
      // Decisão de DDL
      const atrasouDdl = (i + m) % 17 === 0;
      const dataCarregamentoReal = atrasouDdl ? addDays(dataCutOff, 1) : addDays(dataCutOff, -1);
      const ddlStatus: DdlStatus = atrasouDdl ? "Expirado" : "Cumprido";

      // ETD (Partida)
      const diasEtd = modal === "Aéreo" ? 3 : modal === "Rodoviário" ? 4 : 7;
      const dataEtd = addDays(nfDate, diasEtd);

      // Trânsito internacional até ETA
      const tempoViagem = modal === "Aéreo" ? (destino.diasAereo || 3) : modal === "Rodoviário" ? (destino.diasRodov || 4) : (destino.diasMaritimo || 20);
      const dataEtaPrev = addDays(dataEtd, tempoViagem);

      // Data Solicitada pelo cliente (SLA Prometido)
      const dataSolicitacaoCliente = addDays(dataEtaPrev, (i % 3 === 0 ? 0 : 2));

      // Decisão de OTD
      const atrasouOtd = (i * 7 + m) % 13 === 0;
      const diasDiferencaOtd = atrasouOtd ? ((i % 4) + 2) : -((i % 3) + 1);
      const dataEtaReal = addDays(dataEtaPrev, atrasouOtd ? diasDiferencaOtd : 0);
      const dataEntregaReal = addDays(dataEtaReal, modal === "Rodoviário" ? 1 : 2);

      const otdStatus: OtdStatus = atrasouOtd ? "Atrasado" : "No Prazo";

      // Status Geral do Processo baseado na data de entrega vs hoje
      let statusGeral: ProcessStatus = "Entregue";
      if (dataEntregaReal > now) {
        if (dataEtd > now) statusGeral = "Aguardando Embarque";
        else statusGeral = "Em Trânsito";
      }

      // Documentação (BL / AWB / CRT)
      const tipoDoc = modal === "Marítimo" ? "BL" : modal === "Aéreo" ? "AWB" : "CRT";
      const docPendente = (i + m) % 8 === 0;
      let docStatus: DocStatus = "Emitido";
      let docAging = 0;
      if (docPendente) {
        const ag = (i * 3 + m) % 20;
        docAging = ag;
        docStatus = ag > 10 ? "Pendente" : ag > 5 ? "Em Revisão" : "Emitido";
      } else {
        docStatus = "Enviado ao Cliente";
      }

      // Ocorrências
      const temOcorrencia = (i * 11 + m) % 9 === 0;
      let ocorrenciaInfo = undefined;
      if (temOcorrencia) {
        const oc = OCORRENCIAS_LIST[(i + m) % OCORRENCIAS_LIST.length];
        ocorrenciaInfo = {
          motivo: oc.motivo,
          categoria: oc.categoria,
          desc: oc.desc
        };
      }

      const pesoKg = produto.pesoMedioKg + ((i * 137) % 3000) - 1500;
      const valorUsd = produto.valorMedioUsd + ((i * 450) % 8000) - 4000;
      const valorBrl = Number((valorUsd * 5.40).toFixed(2));
      const precoKgUsd = Number((valorUsd / pesoKg).toFixed(2));
      const precoKgBrl = Number((valorBrl / pesoKg).toFixed(2));
      
      // Despesas simuladas proporcionais ao modal
      const freteInternacionalBrl = modal === "Marítimo" ? 18500 + ((i * 1230) % 15000) : modal === "Aéreo" ? 28000 + ((i * 2100) % 20000) : 4500 + ((i * 800) % 4000);
      const freteLocalBrl = 1800 + ((i * 320) % 2500);
      const taxasLocaisBrl = 2400 + ((i * 410) % 3500);
      const estadiasDetentionBrl = atrasouOtd ? 4200 + ((i * 650) % 8000) : 0;
      const despesasOperacionaisBrl = freteInternacionalBrl + freteLocalBrl + taxasLocaisBrl + estadiasDetentionBrl;

      // Processos CAC (América Latina / Mercosul ou amostragem CAC)
      const isCacProcess = ["Argentina", "Chile", "Uruguai", "Paraguai", "México"].includes(destino.pais) || (i % 3 === 0);
      const refLace = isCacProcess 
        ? `LACE ${25000 + idCounter - 1000}-CAC` 
        : `LACE ${25000 + idCounter - 1000}`;

      // Simular algumas DLVs (apenas 5% dos registros mock)
      const isDlv = (i === 13 || i === 29);

      processos.push({
        id: idCounter,
        referenciaLace: isDlv ? `DLV ${25000 + idCounter - 1000}` : refLace,
        poCliente: isDlv ? `DLV BR055DLV260000${String(idCounter).padStart(4, '0')}` : `PO-LAC-${baseMonthDate.getFullYear()}${(baseMonthDate.getMonth() + 1).toString().padStart(2, '0')}-${String(100 + (i * 3) % 900)}`,
        cliente: isDlv ? "Lactalis do Brasil Ltda." : destino.cliente,
        paisDestino: destino.pais,
        planta: planta.nome,
        plantaCnpj: planta.cnpj,
        modal: isDlv ? "Rodoviário" : modal,
        produto: isDlv ? "EMISSÃO DLV" : produto.nome,
        sku: isDlv ? "DLV-001" : produto.sku,
        pesoLiquidoKg: isDlv ? 0 : pesoKg,
        pesoLiquidoTon: isDlv ? 0 : Number((pesoKg / 1000).toFixed(2)),
        valorFobUsd: isDlv ? 0 : valorUsd,
        valorFobBrl: isDlv ? 0 : valorBrl,
        precoKgUsd: isDlv ? 0 : precoKgUsd,
        precoKgBrl: isDlv ? 0 : precoKgBrl,
        despesasOperacionaisBrl: isDlv ? 580 : despesasOperacionaisBrl,
        freteInternacionalBrl: isDlv ? 0 : freteInternacionalBrl,
        freteLocalBrl: isDlv ? 580 : freteLocalBrl,
        taxasLocaisBrl: isDlv ? 0 : taxasLocaisBrl,
        estadiasDetentionBrl: isDlv ? 0 : estadiasDetentionBrl,
        qtdDespesas: isDlv ? 1 : 12,
        isDlv,
        tipoProcesso: isDlv ? "DLV" : "Embarque",
        
        dataEmissaoNf: formatDateIso(nfDate),
        dataCarregamentoPrev: formatDateIso(dataCarregamentoPrev),
        dataCarregamentoReal: formatDateIso(dataCarregamentoReal),
        dataBooking: formatDateIso(addDays(nfDate, 1)),
        dataCutOff: formatDateIso(dataCutOff),
        dataEtd: formatDateIso(dataEtd),
        dataEtaPrev: formatDateIso(dataEtaPrev),
        dataEtaReal: formatDateIso(dataEtaReal),
        dataEntregaReal: formatDateIso(dataEntregaReal),
        dataSolicitacaoCliente: formatDateIso(dataSolicitacaoCliente),
        
        otdStatus: statusGeral === "Em Trânsito" ? "Em Trânsito" : otdStatus,
        otdDiasDiferenca: diasDiferencaOtd,
        ddlStatus: ddlStatus,
        ddlHorasDiferenca: atrasouDdl ? 18 : -14,
        
        tipoDocumento: tipoDoc,
        numeroDocumento: `${tipoDoc}-${planta.nome.substring(0, 3).toUpperCase()}-${String(idCounter)}`,
        dataEmissaoDoc: formatDateIso(addDays(dataEtd, 1)),
        docStatus: docStatus,
        docAgingDias: docAging,
        
        temOcorrencia: temOcorrencia,
        motivoOcorrencia: ocorrenciaInfo?.motivo,
        categoriaOcorrencia: ocorrenciaInfo?.categoria || "Nenhuma",
        descricaoOcorrencia: ocorrenciaInfo?.desc,
        
        agenteCargas: agente.agente,
        armadorTransportador: agente.armador,
        statusGeral: statusGeral,
        portoOrigem: planta.porto,
        portoDestino: destino.porto,
        filial: modal === "Rodoviário" ? "FZI" : "RGD"
      });

      idCounter++;
    }
  });

  // Utiliza a função unificada de agregação para garantir 100% de consistência
  return computeDashboardDataFromProcesses(processos);
}
