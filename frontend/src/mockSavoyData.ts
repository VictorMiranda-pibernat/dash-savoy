// Mock data for Savoy Indústria de Cosméticos - Fallback offline
import type { SavoyDashboardData, SavoyProcessItem } from "./types";

export function generateMockSavoyData(): SavoyDashboardData {
  const mockProcessos: SavoyProcessItem[] = [
    {
      id: "326872",
      documentId: 326872,
      numeroProcesso: "SPAI2652649",
      refCliente: "4700009325",
      cliente: "Savoy Indústria de Cosméticos S.A.",
      exportador: "SYMRISE INC",
      viaTransporte: "Marítimo",
      modal: "Marítimo",
      portoFronteira: "PORTO DE SANTOS",
      produto: "ÓLEOS ESSENCIAIS E FRAGRÂNCIAS COSMÉTICAS",
      canalRfb: "VERDE",
      diNumero: "26/0482910-1",
      tipoDocumento: "DI",
      statusGeral: "Em Andamento (No Prazo)",
      statusAduaneiro: "DESEMBARAÇADO",
      farolStatus: "no_prazo",
      farolDiasUteis: 1,
      temOcorrencia: false,
      dataRegistroDi: "2026-10-22",
      dataChegada: "2026-10-20",
      dataEmbarque: "2026-09-28",
      dataDesembaraco: "2026-10-23",
      dataEntrega: "2026-10-28",
      cifUsd: 142500.0,
      cifBrl: 783750.0,
      impostosTotal: 125400.0,
      containers: [
        {
          numero: "MSKU9482710",
          coletaCarga: "2026-10-24",
          prevEntregaPlanta: "2026-10-28",
          entregaPlanta: "2026-10-28",
          limiteDevolucao: "2026-11-05",
          devolucao: "2026-10-30",
          isDemurrage: false
        }
      ],
      invoices: [
        {
          id: 1,
          numero: "INV-99201",
          dataEmissao: "2026-09-25",
          valorTotal: 142500.0,
          dataVencimento: "2026-11-25"
        }
      ],
      produtos: [
        {
          item: 1,
          nome: "FRAGRÂNCIA FLORAL PERFUMARIA",
          ncm: "3302.90.19",
          quantidade: 5000,
          unidade: "KG",
          valorUnitario: 28.5,
          precoTotal: 142500.0
        }
      ],
      observacoes: [
        {
          data: "2026-10-23",
          fase: "Gestão Aduaneira",
          usuario: "Despachante Pibernat",
          descricao: "Processo desembaraçado em Canal Verde na RFB Santos. Solicitado agendamento de carregamento."
        }
      ],
      slaRules: [
        {
                "linha": 4,
                "metrica": "Controle de Recebimento de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Data de Recebimento do Pedido",
                "fim": "Recebimento de Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 5,
                "metrica": "Controle de Conferência de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Recebimento de Proforma",
                "fim": "Conferência da Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 6,
                "metrica": "Controle de Prontidão de carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão/ Pré Alerta",
                "fase_bi": "CRIAR PRONTIDÃO",
                "inicio": "Previsão de Disponibilidade da Carga",
                "fim": "Previsão de Disponibilidade Atualizada",
                "condicional": null
        },
        {
                "linha": 7,
                "metrica": "Controle de Booking - ( Marítimo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data de Confirmação Booking",
                "condicional": null
        },
        {
                "linha": 8,
                "metrica": "Controle de Booking - ( Aéreo)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 9,
                "metrica": "Controle de Booking - ( Rodoviário)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 10,
                "metrica": "Controle de Recebimento de Copia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Recebimento de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 11,
                "metrica": "Controle de Aprovação de Cópia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento de Cópia de Documentos",
                "fim": "Aprovação de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 12,
                "metrica": "Controle de Controle de coleta",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Coleta",
                "condicional": null
        },
        {
                "linha": 13,
                "metrica": "Controle de Recebimento Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Efetiva de Coleta",
                "fim": "Recebimento Draft BL",
                "condicional": null
        },
        {
                "linha": 14,
                "metrica": "Controle de Aprovação Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento Draft BL",
                "fim": "Aprovação Draft BL",
                "condicional": null
        },
        {
                "linha": 15,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Marítimo)",
                "observacao": "Mesmo painel (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 10",
                        "atencao": ">= 10 <15",
                        "alerta": ">= 15 <20",
                        "atraso": ">=20"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 16,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Aéreo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 7",
                        "atencao": ">= 7 <10",
                        "alerta": ">= 10 <15",
                        "atraso": ">=15"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 17,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Rodoviário)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 18,
                "metrica": "Controle de Data Efetivo de Embarque",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Estimada de Embarque",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 19,
                "metrica": "Controle de Conhecimento de Embarque Assinado",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Efetiva de Embarque",
                "fim": "Conhecimento de Embarque Assinado",
                "condicional": null
        },
        {
                "linha": 20,
                "metrica": "Controle de Envio de Intrução de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré alerta",
                "fase_bi": null,
                "inicio": "Data Efetiva de Embarque",
                "fim": "Data Email Instrução Despacho",
                "condicional": null
        },
        {
                "linha": 21,
                "metrica": "Controle de Solicitação de Numerário (pré - adm)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Instrução Despacho",
                "fim": "Data Email Envio Numerário",
                "condicional": "SE campo \"necessita numerário\" for não, excluir essa métrica"
        },
        {
                "linha": 22,
                "metrica": "Controle de Solicitação de Numerário (adm - cliente)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Envio Numerário",
                "fim": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "condicional": null
        },
        {
                "linha": 23,
                "metrica": "Controle de Pagamento de Numerário",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "fim": "Planilha \"SAVOY - COTY - COMPOSIÇÃO DE CRÉDITOS\"\ncoluna K  \"DATA DO RECEBIMENTO NUMERÁRIO PELO CLIENTE\"\"",
                "condicional": null
        },
        {
                "linha": 24,
                "metrica": "Controle de Redestinado para Decimar (Se SIM)​",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Solicitação de Redestinação",
                "condicional": null
        },
        {
                "linha": 25,
                "metrica": "Controle da Desova Antes da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 26,
                "metrica": "Controle da Desova Depois da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": null,
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 27,
                "metrica": "Controle de Desova Realização",
                "observacao": "Criar novo painel, (mesmo)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "fim": "REALIZACAO_IM0201_DESOVA_EADI",
                "condicional": null
        },
        {
                "linha": 29,
                "metrica": "Controle de Chegada da Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Chegada da Carga",
                "condicional": null
        },
        {
                "linha": 30,
                "metrica": "Controle de Presença de Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data de Chegada da Carga",
                "fim": "Presença da Carga",
                "condicional": null
        },
        {
                "linha": 31,
                "metrica": "Controle de Registro DI",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "Data de Registro DI/DUIMP",
                "condicional": null
        },
        {
                "linha": 32,
                "metrica": "Controle de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data do Desembaraço",
                "condicional": null
        },
        {
                "linha": 33,
                "metrica": "Controle de Solicitação Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data de Solicitação de DANFe",
                "condicional": null
        },
        {
                "linha": 34,
                "metrica": "Controle de Recebimento Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Solicitação de DANFe",
                "fim": "Data do Recebimento DANFe",
                "condicional": null
        },
        {
                "linha": 35,
                "metrica": "Controle de Programação de Entrega",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Data Estimada para Entrega na Planta",
                "condicional": null
        },
        {
                "linha": 36,
                "metrica": "Controle de Pagamento de ICMS (EXONERAÇÃO)",
                "observacao": "Ajustar parametro (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data do Recebimento DANFe",
                "fim": "Recebimento Exoneração ICMS",
                "condicional": "SE campo \"Exoneração ICMS\" for NÃO, exlcuir essa métrica;"
        },
        {
                "linha": 37,
                "metrica": "Controle de Liberação Zona Primaria",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Coleta da Carga",
                "condicional": null
        },
        {
                "linha": 38,
                "metrica": "Controle de Entrega na Planta",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Coleta da Carga",
                "fim": "Entrega na planta",
                "condicional": null
        },
        {
                "linha": 39,
                "metrica": "Controle de Devolução de Equipamento",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": ">=3",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 1 <2",
                        "atraso": "< 1"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Data de Chegada da Carga",
                "fim": "Data de Devolução",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 40,
                "metrica": "Controle Entrega Processos faturados",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 4",
                        "atencao": ">= 5  <6",
                        "alerta": ">= 6 <7",
                        "atraso": ">=7"
                },
                "fase_fluig": "Entrega da Carga/ Conclusão",
                "fase_bi": "Entrega da Carga/ Conclusão",
                "inicio": "Entrega na planta",
                "fim": "Data Faturamento",
                "condicional": null
        },
        {
                "linha": 41,
                "metrica": "Controle de Data de Conclusão operacional (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "Entrega na planta",
                "fim": "STI003 FCOMEX",
                "condicional": null
        },
        {
                "linha": 42,
                "metrica": "Controle de Data Em faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "STI003 FCOMEX",
                "fim": "STI004 FCOMEX",
                "condicional": null
        },
        {
                "linha": 43,
                "metrica": "Controle de Envio para Faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 2",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 3 <4",
                        "atraso": ">=4"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": "OK",
                "inicio": "STI004 FCOMEX",
                "fim": "STI005 FCOMEX",
                "condicional": null
        }
],
      armazenagemRules: [
        {
                "modal": "Maritimo",
                "recinto": "FCL",
                "periodos_dias": [
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0
                ]
        },
        {
                "modal": "Maritimo",
                "recinto": "LCL",
                "periodos_dias": [
                        7.0,
                        14.0,
                        21.0,
                        7.0,
                        7.0,
                        7.0,
                        7.0
                ]
        },
        {
                "modal": "Aéreo",
                "recinto": "ALL",
                "periodos_dias": [
                        2.0,
                        3.0,
                        5.0,
                        10.0,
                        10.0,
                        10.0,
                        10.0
                ]
        },
        {
                "modal": "Rodoviário",
                "recinto": "ALL",
                "periodos_dias": [
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)"
                ]
        }
]
    },
    {
      id: "327046",
      documentId: 327046,
      numeroProcesso: "SPAI2653013",
      refCliente: "4700009349",
      cliente: "Savoy Indústria de Cosméticos S.A.",
      exportador: "BASF PERSONAL CARE GMBH",
      viaTransporte: "Marítimo",
      modal: "Marítimo",
      portoFronteira: "PORTO DE SANTOS",
      produto: "TENSOATIVOS E EMULSÕES COSMÉTICAS",
      canalRfb: "VERDE",
      diNumero: "26/0510293-8",
      tipoDocumento: "DI",
      statusGeral: "Em Andamento (Atenção / Próximo do Limite)",
      statusAduaneiro: "EM ANÁLISE",
      farolStatus: "atencao",
      farolDiasUteis: 3,
      temOcorrencia: true,
      dataRegistroDi: "2026-10-25",
      dataChegada: "2026-10-24",
      dataEmbarque: "2026-10-02",
      cifUsd: 218600.0,
      cifBrl: 1202300.0,
      impostosTotal: 198400.0,
      containers: [
        {
          numero: "TGBU5482739",
          coletaCarga: "2026-10-26",
          prevEntregaPlanta: "2026-10-31",
          limiteDevolucao: "2026-11-04",
          isDemurrage: false
        }
      ],
      invoices: [
        {
          id: 1,
          numero: "BASF-8092",
          dataEmissao: "2026-10-01",
          valorTotal: 218600.0,
          dataVencimento: "2026-12-01"
        }
      ],
      produtos: [
        {
          item: 1,
          nome: "EMULGADE SE-PF",
          ncm: "3402.13.00",
          quantidade: 12000,
          unidade: "KG",
          valorUnitario: 18.2,
          precoTotal: 218600.0
        }
      ],
      observacoes: [
        {
          data: "2026-10-26",
          fase: "Gestão Aduaneira",
          usuario: "Despachante Pibernat",
          descricao: "Aguardando parametrização e conferência de LI de cosméticos."
        }
      ],
      slaRules: [
        {
                "linha": 4,
                "metrica": "Controle de Recebimento de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Data de Recebimento do Pedido",
                "fim": "Recebimento de Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 5,
                "metrica": "Controle de Conferência de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Recebimento de Proforma",
                "fim": "Conferência da Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 6,
                "metrica": "Controle de Prontidão de carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão/ Pré Alerta",
                "fase_bi": "CRIAR PRONTIDÃO",
                "inicio": "Previsão de Disponibilidade da Carga",
                "fim": "Previsão de Disponibilidade Atualizada",
                "condicional": null
        },
        {
                "linha": 7,
                "metrica": "Controle de Booking - ( Marítimo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data de Confirmação Booking",
                "condicional": null
        },
        {
                "linha": 8,
                "metrica": "Controle de Booking - ( Aéreo)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 9,
                "metrica": "Controle de Booking - ( Rodoviário)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 10,
                "metrica": "Controle de Recebimento de Copia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Recebimento de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 11,
                "metrica": "Controle de Aprovação de Cópia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento de Cópia de Documentos",
                "fim": "Aprovação de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 12,
                "metrica": "Controle de Controle de coleta",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Coleta",
                "condicional": null
        },
        {
                "linha": 13,
                "metrica": "Controle de Recebimento Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Efetiva de Coleta",
                "fim": "Recebimento Draft BL",
                "condicional": null
        },
        {
                "linha": 14,
                "metrica": "Controle de Aprovação Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento Draft BL",
                "fim": "Aprovação Draft BL",
                "condicional": null
        },
        {
                "linha": 15,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Marítimo)",
                "observacao": "Mesmo painel (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 10",
                        "atencao": ">= 10 <15",
                        "alerta": ">= 15 <20",
                        "atraso": ">=20"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 16,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Aéreo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 7",
                        "atencao": ">= 7 <10",
                        "alerta": ">= 10 <15",
                        "atraso": ">=15"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 17,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Rodoviário)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 18,
                "metrica": "Controle de Data Efetivo de Embarque",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Estimada de Embarque",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 19,
                "metrica": "Controle de Conhecimento de Embarque Assinado",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Efetiva de Embarque",
                "fim": "Conhecimento de Embarque Assinado",
                "condicional": null
        },
        {
                "linha": 20,
                "metrica": "Controle de Envio de Intrução de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré alerta",
                "fase_bi": null,
                "inicio": "Data Efetiva de Embarque",
                "fim": "Data Email Instrução Despacho",
                "condicional": null
        },
        {
                "linha": 21,
                "metrica": "Controle de Solicitação de Numerário (pré - adm)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Instrução Despacho",
                "fim": "Data Email Envio Numerário",
                "condicional": "SE campo \"necessita numerário\" for não, excluir essa métrica"
        },
        {
                "linha": 22,
                "metrica": "Controle de Solicitação de Numerário (adm - cliente)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Envio Numerário",
                "fim": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "condicional": null
        },
        {
                "linha": 23,
                "metrica": "Controle de Pagamento de Numerário",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "fim": "Planilha \"SAVOY - COTY - COMPOSIÇÃO DE CRÉDITOS\"\ncoluna K  \"DATA DO RECEBIMENTO NUMERÁRIO PELO CLIENTE\"\"",
                "condicional": null
        },
        {
                "linha": 24,
                "metrica": "Controle de Redestinado para Decimar (Se SIM)​",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Solicitação de Redestinação",
                "condicional": null
        },
        {
                "linha": 25,
                "metrica": "Controle da Desova Antes da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 26,
                "metrica": "Controle da Desova Depois da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": null,
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 27,
                "metrica": "Controle de Desova Realização",
                "observacao": "Criar novo painel, (mesmo)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "fim": "REALIZACAO_IM0201_DESOVA_EADI",
                "condicional": null
        },
        {
                "linha": 29,
                "metrica": "Controle de Chegada da Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Chegada da Carga",
                "condicional": null
        },
        {
                "linha": 30,
                "metrica": "Controle de Presença de Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data de Chegada da Carga",
                "fim": "Presença da Carga",
                "condicional": null
        },
        {
                "linha": 31,
                "metrica": "Controle de Registro DI",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "Data de Registro DI/DUIMP",
                "condicional": null
        },
        {
                "linha": 32,
                "metrica": "Controle de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data do Desembaraço",
                "condicional": null
        },
        {
                "linha": 33,
                "metrica": "Controle de Solicitação Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data de Solicitação de DANFe",
                "condicional": null
        },
        {
                "linha": 34,
                "metrica": "Controle de Recebimento Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Solicitação de DANFe",
                "fim": "Data do Recebimento DANFe",
                "condicional": null
        },
        {
                "linha": 35,
                "metrica": "Controle de Programação de Entrega",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Data Estimada para Entrega na Planta",
                "condicional": null
        },
        {
                "linha": 36,
                "metrica": "Controle de Pagamento de ICMS (EXONERAÇÃO)",
                "observacao": "Ajustar parametro (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data do Recebimento DANFe",
                "fim": "Recebimento Exoneração ICMS",
                "condicional": "SE campo \"Exoneração ICMS\" for NÃO, exlcuir essa métrica;"
        },
        {
                "linha": 37,
                "metrica": "Controle de Liberação Zona Primaria",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Coleta da Carga",
                "condicional": null
        },
        {
                "linha": 38,
                "metrica": "Controle de Entrega na Planta",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Coleta da Carga",
                "fim": "Entrega na planta",
                "condicional": null
        },
        {
                "linha": 39,
                "metrica": "Controle de Devolução de Equipamento",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": ">=3",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 1 <2",
                        "atraso": "< 1"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Data de Chegada da Carga",
                "fim": "Data de Devolução",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 40,
                "metrica": "Controle Entrega Processos faturados",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 4",
                        "atencao": ">= 5  <6",
                        "alerta": ">= 6 <7",
                        "atraso": ">=7"
                },
                "fase_fluig": "Entrega da Carga/ Conclusão",
                "fase_bi": "Entrega da Carga/ Conclusão",
                "inicio": "Entrega na planta",
                "fim": "Data Faturamento",
                "condicional": null
        },
        {
                "linha": 41,
                "metrica": "Controle de Data de Conclusão operacional (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "Entrega na planta",
                "fim": "STI003 FCOMEX",
                "condicional": null
        },
        {
                "linha": 42,
                "metrica": "Controle de Data Em faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "STI003 FCOMEX",
                "fim": "STI004 FCOMEX",
                "condicional": null
        },
        {
                "linha": 43,
                "metrica": "Controle de Envio para Faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 2",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 3 <4",
                        "atraso": ">=4"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": "OK",
                "inicio": "STI004 FCOMEX",
                "fim": "STI005 FCOMEX",
                "condicional": null
        }
],
      armazenagemRules: [
        {
                "modal": "Maritimo",
                "recinto": "FCL",
                "periodos_dias": [
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0
                ]
        },
        {
                "modal": "Maritimo",
                "recinto": "LCL",
                "periodos_dias": [
                        7.0,
                        14.0,
                        21.0,
                        7.0,
                        7.0,
                        7.0,
                        7.0
                ]
        },
        {
                "modal": "Aéreo",
                "recinto": "ALL",
                "periodos_dias": [
                        2.0,
                        3.0,
                        5.0,
                        10.0,
                        10.0,
                        10.0,
                        10.0
                ]
        },
        {
                "modal": "Rodoviário",
                "recinto": "ALL",
                "periodos_dias": [
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)"
                ]
        }
]
    }
  ];

  return {
    success: true,
    client: "Savoy Indústria de Cosméticos S.A.",
    fromBigQuery: false,
    timestamp: new Date().toISOString(),
    kpis: {
      totalProcessos: 3831,
      totalProcessosGeral: 3831,
      totalEmbarques: 3831,
      processosConcluidos: 3533,
      processosEmAndamento: 298,
      processosNoPrazo: 292,
      processosEmAtencao: 2,
      processosEmAtraso: 4,
      taxaCanalVerdePercent: 98.6,
      totalCanalVerde: 2205,
      totalCanalAmarelo: 13,
      totalCanalVermelho: 13,
      totalCanalCinza: 0,
      cifTotalUsd: 208256419.0,
      cifTotalBrl: 3625673950.0,
      impostosTotalBrl: 464717427.0,
      totalContainers: 227,
      totalInvoices: 535,
      leadTimeMedioGeralDias: 8.4,
      leadTimeDesembaracoMedioDias: 2.1
    },
    volumetriaPorMes: [
      { mesKey: "2026-05", mes: "2026-05", rodoviario: 12, maritimo: 85, aereo: 14, total: 111 },
      { mesKey: "2026-06", mes: "2026-06", rodoviario: 15, maritimo: 92, aereo: 18, total: 125 },
      { mesKey: "2026-07", mes: "2026-07", rodoviario: 18, maritimo: 99, aereo: 16, total: 133 },
      { mesKey: "2026-08", mes: "2026-08", rodoviario: 14, maritimo: 104, aereo: 20, total: 138 },
      { mesKey: "2026-09", mes: "2026-09", rodoviario: 16, maritimo: 96, aereo: 15, total: 127 },
      { mesKey: "2026-10", mes: "2026-10", rodoviario: 13, maritimo: 88, aereo: 12, total: 113 }
    ],
    distribuicaoCanais: [
      { canal: "VERDE", quantidade: 2205, percentual: 98.6, color: "#10B981" },
      { canal: "AMARELO", quantidade: 13, percentual: 0.8, color: "#F59E0B" },
      { canal: "VERMELHO", quantidade: 13, percentual: 0.6, color: "#EF4444" },
      { canal: "CINZA", quantidade: 0, percentual: 0.0, color: "#6B7280" }
    ],
    distribuicaoVias: [
      { via: "Marítimo", quantidade: 2605, percentual: 72.2 },
      { via: "Rodoviário", quantidade: 481, percentual: 13.3 },
      { via: "Aéreo", quantidade: 498, percentual: 13.8 },
      { via: "Entrada/Saída Ficta", quantidade: 25, percentual: 0.7 }
    ],
    distribuicaoPortos: [
      { porto: "PORTO DE SANTOS", quantidade: 2534, percentual: 70.2 },
      { porto: "GUARULHOS AEROPORTO", quantidade: 299, percentual: 8.3 },
      { porto: "IRF - SAO BORJA", quantidade: 278, percentual: 7.7 },
      { porto: "VIRACOPOS AEROPORTO", quantidade: 168, percentual: 4.7 }
    ],
    distribuicaoProdutos: [
      { produto: "ÓLEOS ESSENCIAIS & FRAGRÂNCIAS", quantidade: 820, percentual: 22.0 },
      { produto: "TENSOATIVOS COSMÉTICOS", quantidade: 650, percentual: 17.5 },
      { produto: "EMULSIONANTES E POLÍMEROS", quantidade: 540, percentual: 14.5 },
      { produto: "CONSERVANTES E ANTIOXIDANTES", quantidade: 410, percentual: 11.0 }
    ],
    processos: mockProcessos,
    viewsManager: {
      viewsConectadas: [
        {
          id: "concat_fcomex",
          tableId: "warehouse-pibernat.consultas_programadas.SAVOY_IMPO_CONCAT_FCOMEX_IB",
          projeto: "warehouse-pibernat",
          dataset: "consultas_programadas",
          tabela: "SAVOY_IMPO_CONCAT_FCOMEX_IB",
          tipo: "TABLE / VIEW PROGRAMADA",
          chavePrimaria: "PROCESSO_NR",
          chavesEstrangeiras: ["CLIENTE_REFERENCIA", "DI_NR"],
          descricao: "Base consolidada FCOMEX com histórico de processos, custos CIF e impostos da Savoy.",
          metricasAlimentadas: ["Total de Processos", "Soma CIF USD/BRL", "Impostos Recolhidos", "Canais RFB"]
        },
        {
          id: "bpm_farol",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Processos_Farol",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Processos_Farol",
          tipo: "TABLE / VIEW OPERACIONAL",
          chavePrimaria: "documentId",
          chavesEstrangeiras: ["referencia_pibernat"],
          descricao: "Farol Operacional Savoy com cálculo de dias úteis e controle de semáforo.",
          metricasAlimentadas: ["Cálculo Dias Úteis", "Semáforo (No Prazo / Atenção / Atrasado)"]
        },
        {
          id: "bpm_processos",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Processos",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Processos",
          tipo: "TABLE / VIEW OPERACIONAL",
          chavePrimaria: "documentId",
          chavesEstrangeiras: ["referencia_pibernat", "referencia_cliente"],
          descricao: "Processos ativos em tramitação no BPM Savoy.",
          metricasAlimentadas: ["Status Operacional", "Status Aduaneiro", "KPIs de Registro e Desembaraço"]
        },
        {
          id: "bpm_observacoes",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Observacoes",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Observacoes",
          tipo: "TABLE / HISTÓRICO",
          chavePrimaria: "documentId + obsData",
          chavesEstrangeiras: ["documentId"],
          descricao: "Histórico e apontamentos dos despachantes e analistas operacionais.",
          metricasAlimentadas: ["Timeline de Ocorrências", "Apontamentos por Fase"]
        },
        {
          id: "bpm_invoices",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Invoices",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Invoices",
          tipo: "TABLE / FINANCEIRO",
          chavePrimaria: "documentId + invoice_id",
          chavesEstrangeiras: ["documentId"],
          descricao: "Faturas comerciais e valores vinculados a cada processo.",
          metricasAlimentadas: ["Faturas por Processo", "Valor Total Faturado"]
        },
        {
          id: "bpm_containers",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Containers",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Containers",
          tipo: "TABLE / CONTÊINERES",
          chavePrimaria: "documentId + cntrNumero",
          chavesEstrangeiras: ["documentId"],
          descricao: "Controle de contêineres marítimos e prevenção de demurrage.",
          metricasAlimentadas: ["Total Contêineres", "Devoluções no Prazo", "Alerta de Demurrage"]
        },
        {
          id: "bpm_produtos",
          tableId: "warehouse-pibernat.SPA.BPM_Savoy_Produtos",
          projeto: "warehouse-pibernat",
          dataset: "SPA",
          tabela: "BPM_Savoy_Produtos",
          tipo: "TABLE / ITENS & NCMS",
          chavePrimaria: "documentId + nrItem",
          chavesEstrangeiras: ["documentId"],
          descricao: "Itens, cosméticos e NCMs importados pela Savoy.",
          metricasAlimentadas: ["Mix de Produtos", "Top NCMs", "Cargas Reguladas (Anvisa)"]
        }
      ],
      relacionamentos: [
        {
          id: "rel1",
          fonteOrigem: "BPM_Savoy_Processos",
          fonteDestino: "SAVOY_IMPO_CONCAT_FCOMEX_IB",
          tipoJoin: "FULL OUTER JOIN",
          cardinalidade: "1:1 / 1:N",
          chaves: [{ campoOrigem: "referencia_pibernat", campoDestino: "PROCESSO_NR" }],
          descricao: "Mesclagem da visão viva operacional do BPM com os registros fiscais e aduaneiros FCOMEX."
        },
        {
          id: "rel2",
          fonteOrigem: "BPM_Savoy_Processos",
          fonteDestino: "BPM_Savoy_Processos_Farol",
          tipoJoin: "LEFT JOIN",
          cardinalidade: "1:1",
          chaves: [{ campoOrigem: "documentId", campoDestino: "documentId" }],
          descricao: "Associação do cálculo de dias úteis e semáforo ao processo operacional."
        }
      ],
      metricMappings: [
        {
          metrica: "Farol de Prazos (No Prazo / Atenção / Atrasado)",
          painel: "Farol Operacional Savoy",
          viewsUtilizadas: ["BPM_Savoy_Processos_Farol", "BPM_Savoy_Processos"],
          camposUtilizados: ["calculo_farol_dias_uteis", "status_aduaneiro"],
          regraCalculo: "Classificação em semáforo conforme dias úteis e status"
        }
      ],
      slaRules: [
        {
                "linha": 4,
                "metrica": "Controle de Recebimento de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Data de Recebimento do Pedido",
                "fim": "Recebimento de Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 5,
                "metrica": "Controle de Conferência de  Proforma",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão",
                "fase_bi": "ALTERAR DE DOCUMENTAÇÃO PARA PRONTIDÃO",
                "inicio": "Recebimento de Proforma",
                "fim": "Conferência da Proforma",
                "condicional": "SE no campo  Análise de Proforma for = Fornecedor recusou enviar, deve excluir essa métrica"
        },
        {
                "linha": 6,
                "metrica": "Controle de Prontidão de carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Prontidão/ Pré Alerta",
                "fase_bi": "CRIAR PRONTIDÃO",
                "inicio": "Previsão de Disponibilidade da Carga",
                "fim": "Previsão de Disponibilidade Atualizada",
                "condicional": null
        },
        {
                "linha": 7,
                "metrica": "Controle de Booking - ( Marítimo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data de Confirmação Booking",
                "condicional": null
        },
        {
                "linha": 8,
                "metrica": "Controle de Booking - ( Aéreo)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 9,
                "metrica": "Controle de Booking - ( Rodoviário)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 10,
                "metrica": "Controle de Recebimento de Copia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Recebimento de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 11,
                "metrica": "Controle de Aprovação de Cópia de Documentos",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento de Cópia de Documentos",
                "fim": "Aprovação de Cópia de Documentos",
                "condicional": null
        },
        {
                "linha": 12,
                "metrica": "Controle de Controle de coleta",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Coleta",
                "condicional": null
        },
        {
                "linha": 13,
                "metrica": "Controle de Recebimento Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Efetiva de Coleta",
                "fim": "Recebimento Draft BL",
                "condicional": null
        },
        {
                "linha": 14,
                "metrica": "Controle de Aprovação Draft BL",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Recebimento Draft BL",
                "fim": "Aprovação Draft BL",
                "condicional": null
        },
        {
                "linha": 15,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Marítimo)",
                "observacao": "Mesmo painel (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 10",
                        "atencao": ">= 10 <15",
                        "alerta": ">= 15 <20",
                        "atraso": ">=20"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Carga disponível na origem",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 16,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Aéreo)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 7",
                        "atencao": ">= 7 <10",
                        "alerta": ">= 10 <15",
                        "atraso": ">=15"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 17,
                "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Rodoviário)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": null,
                "fim": null,
                "condicional": null
        },
        {
                "linha": 18,
                "metrica": "Controle de Data Efetivo de Embarque",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "CRIAR PRÉ ALERTA",
                "inicio": "Data Estimada de Embarque",
                "fim": "Data Efetiva de Embarque",
                "condicional": null
        },
        {
                "linha": 19,
                "metrica": "Controle de Conhecimento de Embarque Assinado",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Efetiva de Embarque",
                "fim": "Conhecimento de Embarque Assinado",
                "condicional": null
        },
        {
                "linha": 20,
                "metrica": "Controle de Envio de Intrução de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré alerta",
                "fase_bi": null,
                "inicio": "Data Efetiva de Embarque",
                "fim": "Data Email Instrução Despacho",
                "condicional": null
        },
        {
                "linha": 21,
                "metrica": "Controle de Solicitação de Numerário (pré - adm)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Instrução Despacho",
                "fim": "Data Email Envio Numerário",
                "condicional": "SE campo \"necessita numerário\" for não, excluir essa métrica"
        },
        {
                "linha": 22,
                "metrica": "Controle de Solicitação de Numerário (adm - cliente)",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Data Email Envio Numerário",
                "fim": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "condicional": null
        },
        {
                "linha": 23,
                "metrica": "Controle de Pagamento de Numerário",
                "observacao": "Criar novo painel",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Pré Alerta",
                "fase_bi": "OK",
                "inicio": "Planilha \"COMPOSIÇÃO DE CRÉDITOS\"\ncoluna G \"DATA SOLICITAÇÃO\"",
                "fim": "Planilha \"SAVOY - COTY - COMPOSIÇÃO DE CRÉDITOS\"\ncoluna K  \"DATA DO RECEBIMENTO NUMERÁRIO PELO CLIENTE\"\"",
                "condicional": null
        },
        {
                "linha": 24,
                "metrica": "Controle de Redestinado para Decimar (Se SIM)​",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "OK",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Solicitação de Redestinação",
                "condicional": null
        },
        {
                "linha": 25,
                "metrica": "Controle da Desova Antes da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 26,
                "metrica": "Controle da Desova Depois da Di Solicitação",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 3",
                        "atencao": ">= 3 <4",
                        "alerta": ">= 4 <5",
                        "atraso": ">=5"
                },
                "fase_fluig": null,
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 27,
                "metrica": "Controle de Desova Realização",
                "observacao": "Criar novo painel, (mesmo)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Desova",
                "fase_bi": "OK",
                "inicio": "REALIZACAO_IM0155_SOLICITACAO_DESOVA_CONTAINER",
                "fim": "REALIZACAO_IM0201_DESOVA_EADI",
                "condicional": null
        },
        {
                "linha": 29,
                "metrica": "Controle de Chegada da Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data Estimada de Chegada cfe Booking",
                "fim": "Data de Chegada da Carga",
                "condicional": null
        },
        {
                "linha": 30,
                "metrica": "Controle de Presença de Carga",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Trânsito Internacional",
                "fase_bi": "ALTERAR DE TRÂNSITO PARA GESTÃO ADUANEIRA",
                "inicio": "Data de Chegada da Carga",
                "fim": "Presença da Carga",
                "condicional": null
        },
        {
                "linha": 31,
                "metrica": "Controle de Registro DI",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Presença da Carga",
                "fim": "Data de Registro DI/DUIMP",
                "condicional": null
        },
        {
                "linha": 32,
                "metrica": "Controle de Desembaraço",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data do Desembaraço",
                "condicional": null
        },
        {
                "linha": 33,
                "metrica": "Controle de Solicitação Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Registro DI/DUIMP",
                "fim": "Data de Solicitação de DANFe",
                "condicional": null
        },
        {
                "linha": 34,
                "metrica": "Controle de Recebimento Danfe",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data de Solicitação de DANFe",
                "fim": "Data do Recebimento DANFe",
                "condicional": null
        },
        {
                "linha": 35,
                "metrica": "Controle de Programação de Entrega",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Data Estimada para Entrega na Planta",
                "condicional": null
        },
        {
                "linha": 36,
                "metrica": "Controle de Pagamento de ICMS (EXONERAÇÃO)",
                "observacao": "Ajustar parametro (Feito)",
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Gestão Aduaneira",
                "fase_bi": "OK",
                "inicio": "Data do Recebimento DANFe",
                "fim": "Recebimento Exoneração ICMS",
                "condicional": "SE campo \"Exoneração ICMS\" for NÃO, exlcuir essa métrica;"
        },
        {
                "linha": 37,
                "metrica": "Controle de Liberação Zona Primaria",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Liberação da Carga",
                "fim": "Coleta da Carga",
                "condicional": null
        },
        {
                "linha": 38,
                "metrica": "Controle de Entrega na Planta",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1 <2",
                        "alerta": ">= 2 <3",
                        "atraso": ">=3"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Coleta da Carga",
                "fim": "Entrega na planta",
                "condicional": null
        },
        {
                "linha": 39,
                "metrica": "Controle de Devolução de Equipamento",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": ">=3",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 1 <2",
                        "atraso": "< 1"
                },
                "fase_fluig": "Entrega da Carga",
                "fase_bi": "OK",
                "inicio": "Data de Chegada da Carga",
                "fim": "Data de Devolução",
                "condicional": "SE campo de \"Estufagem\" estiver LCL, exlcuir essa métrica"
        },
        {
                "linha": 40,
                "metrica": "Controle Entrega Processos faturados",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 4",
                        "atencao": ">= 5  <6",
                        "alerta": ">= 6 <7",
                        "atraso": ">=7"
                },
                "fase_fluig": "Entrega da Carga/ Conclusão",
                "fase_bi": "Entrega da Carga/ Conclusão",
                "inicio": "Entrega na planta",
                "fim": "Data Faturamento",
                "condicional": null
        },
        {
                "linha": 41,
                "metrica": "Controle de Data de Conclusão operacional (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "Entrega na planta",
                "fim": "STI003 FCOMEX",
                "condicional": null
        },
        {
                "linha": 42,
                "metrica": "Controle de Data Em faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 1",
                        "atencao": ">= 1",
                        "alerta": ">= 2",
                        "atraso": ">2"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": null,
                "inicio": "STI003 FCOMEX",
                "fim": "STI004 FCOMEX",
                "condicional": null
        },
        {
                "linha": 43,
                "metrica": "Controle de Envio para Faturamento (Faturamento)",
                "observacao": null,
                "unidade": "Dias Corridos",
                "faixas": {
                        "no_prazo": "< 2",
                        "atencao": ">= 2 <3",
                        "alerta": ">= 3 <4",
                        "atraso": ">=4"
                },
                "fase_fluig": "Conclusão",
                "fase_bi": "OK",
                "inicio": "STI004 FCOMEX",
                "fim": "STI005 FCOMEX",
                "condicional": null
        }
],
      armazenagemRules: [
        {
                "modal": "Maritimo",
                "recinto": "FCL",
                "periodos_dias": [
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0,
                        15.0
                ]
        },
        {
                "modal": "Maritimo",
                "recinto": "LCL",
                "periodos_dias": [
                        7.0,
                        14.0,
                        21.0,
                        7.0,
                        7.0,
                        7.0,
                        7.0
                ]
        },
        {
                "modal": "Aéreo",
                "recinto": "ALL",
                "periodos_dias": [
                        2.0,
                        3.0,
                        5.0,
                        10.0,
                        10.0,
                        10.0,
                        10.0
                ]
        },
        {
                "modal": "Rodoviário",
                "recinto": "ALL",
                "periodos_dias": [
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)",
                        "0,25 (6h)"
                ]
        }
]
    }
  };
}
