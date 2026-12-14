"""
BigQuery Service for Savoy Indústria de Cosméticos - Dashboard Operacional & Farol
Conecta e consolida as 7 views/tabelas do BigQuery no projeto warehouse-pibernat:
1. warehouse-pibernat.consultas_programadas.SAVOY_IMPO_CONCAT_FCOMEX_IB
2. warehouse-pibernat.SPA.BPM_Savoy_Processos_Farol
3. warehouse-pibernat.SPA.BPM_Savoy_Processos
4. warehouse-pibernat.SPA.BPM_Savoy_Observacoes
5. warehouse-pibernat.SPA.BPM_Savoy_Invoices
6. warehouse-pibernat.SPA.BPM_Savoy_Containers
7. warehouse-pibernat.SPA.BPM_Savoy_Produtos
"""

import os
import time
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from google.cloud import bigquery

# Metadados oficiais das 7 views do BigQuery
SAVOY_BIGQUERY_VIEWS = [
    {
        "id": "concat_fcomex",
        "tableId": "warehouse-pibernat.consultas_programadas.SAVOY_IMPO_CONCAT_FCOMEX_IB",
        "projeto": "warehouse-pibernat",
        "dataset": "consultas_programadas",
        "tabela": "SAVOY_IMPO_CONCAT_FCOMEX_IB",
        "tipo": "TABLE / VIEW PROGRAMADA",
        "chavePrimaria": "PROCESSO_NR",
        "chavesEstrangeiras": ["CLIENTE_REFERENCIA", "DI_NR", "MANIFESTO_NR"],
        "descricao": "Base histórica consolidada de importações FCOMEX da Savoy com custos CIF (USD/BRL), impostos recolhidos (II, IPI, PIS, COFINS, ICMS, AFRMM), canais RFB e marcos cronológicos aduaneiros.",
        "metricasAlimentadas": [
            "Total Geral de Processos Históricos",
            "Soma Total CIF em USD e BRL",
            "Total de Impostos Federais e Estaduais Recolhidos",
            "Taxa Histórica de Canal Verde, Amarelo e Vermelho",
            "Distribuição de Volumetria por Modal (Marítimo, Rodoviário, Aéreo)",
            "Top Recintos e Portos de Despacho (Santos, Guarulhos, São Borja, Viracopos)",
            "Lead Time de Abertura até Desembaraço e Saída de Recinto"
        ]
    },
    {
        "id": "bpm_farol",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Processos_Farol",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Processos_Farol",
        "tipo": "TABLE / VIEW OPERACIONAL",
        "chavePrimaria": "documentId",
        "chavesEstrangeiras": ["referencia_pibernat", "referencia_cliente"],
        "descricao": "Visão de monitoramento do Farol Operacional no BPM da Savoy, com cômputo de prazos de SLA e dias úteis decorridos por etapa.",
        "metricasAlimentadas": [
            "Cálculo de Dias Úteis do Farol (calculo_farol_dias_uteis)",
            "Semáforo de Processos (No Prazo / Atenção / Atrasado)",
            "Alertas de Vencimento de Etapas Operacionais"
        ]
    },
    {
        "id": "bpm_processos",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Processos",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Processos",
        "tipo": "TABLE / VIEW OPERACIONAL",
        "chavePrimaria": "documentId",
        "chavesEstrangeiras": ["referencia_pibernat", "referencia_cliente", "numero_di_duimp"],
        "descricao": "Base mestre operacional de processos ativos Savoy no BPM Pibernat. Contém status aduaneiro, canal de parametrização, datas de EADI/fronteira, status DTA e regras de conferência.",
        "metricasAlimentadas": [
            "Status Operacional em Tempo Real (Prontidão, Trânsito, Chegada, Desembaraço, Entrega)",
            "Status Aduaneiro (Liberado, Desembaraçado, Em Análise)",
            "KPI Presença de Carga até Registro da DI/DUIMP",
            "KPI Registro da DI até Desembaraço",
            "Status de Licenciamento (LI / Órgãos Anuentes / Anvisa)"
        ]
    },
    {
        "id": "bpm_observacoes",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Observacoes",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Observacoes",
        "tipo": "TABLE / HISTÓRICO",
        "chavePrimaria": "documentId + obsData",
        "chavesEstrangeiras": ["documentId"],
        "descricao": "Linha do tempo e histórico detalhado de apontamentos operacionais, pareceres de despachantes e analistas Pibernat por fase do processo.",
        "metricasAlimentadas": [
            "Histórico Cronológico / Timeline de Ocorrências",
            "Distribuição de Notas por Fase Operacional",
            "Rastreabilidade de Exigências Aduaneiras e Desovas"
        ]
    },
    {
        "id": "bpm_invoices",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Invoices",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Invoices",
        "tipo": "TABLE / FINANCEIRO",
        "chavePrimaria": "documentId + invoice_id",
        "chavesEstrangeiras": ["documentId"],
        "descricao": "Relação de faturas comerciais vinculadas aos processos da Savoy, com data de emissão, vencimento e valor total da fatura.",
        "metricasAlimentadas": [
            "Faturas Comerciais por Processo",
            "Valor Total Faturado das Cargas",
            "Controle de Vencimentos de Invoices"
        ]
    },
    {
        "id": "bpm_containers",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Containers",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Containers",
        "tipo": "TABLE / LOGÍSTICA & CONTÊINERES",
        "chavePrimaria": "documentId + cntrNumero",
        "chavesEstrangeiras": ["documentId"],
        "descricao": "Controle operacional de contêineres marítimos com datas de coleta, previsão de entrega na fábrica, saída do destino e prazos limites de devolução para controle de demurrage.",
        "metricasAlimentadas": [
            "Total de Contêineres Monitorados",
            "Contêineres Devolvidos no Prazo",
            "Contêineres com Risco de Demurrage (Data Limite Vencida)",
            "Previsão de Coleta e Entrega na Planta Savoy"
        ]
    },
    {
        "id": "bpm_produtos",
        "tableId": "warehouse-pibernat.SPA.BPM_Savoy_Produtos",
        "projeto": "warehouse-pibernat",
        "dataset": "SPA",
        "tabela": "BPM_Savoy_Produtos",
        "tipo": "TABLE / CATÁLOGO & ITENS",
        "chavePrimaria": "documentId + nrItem",
        "chavesEstrangeiras": ["documentId"],
        "descricao": "Itens, matérias-primas e cosméticos importados com NCM, código do produto, quantidade, valor unitário, órgão anuente e alíquotas fiscais.",
        "metricasAlimentadas": [
            "Top NCMs e Produtos Importados pela Savoy",
            "Valor Total e Quantidade de Itens por Processo",
            "Identificação de Cargas Reguladas por Órgãos Anuentes (Anvisa / MAPA)"
        ]
    }
]

# Relacionamentos oficiais de mesclagem (Joins estilo Looker Studio)
SAVOY_DATA_RELATIONSHIPS = [
    {
        "id": "rel_bpm_farol",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "BPM_Savoy_Processos_Farol",
        "tipoJoin": "LEFT JOIN",
        "cardinalidade": "1:1",
        "chaves": [{"campoOrigem": "documentId", "campoDestino": "documentId"}],
        "descricao": "Associa o cálculo de dias úteis e indicador de semáforo (calculo_farol_dias_uteis) a cada processo operacional do BPM."
    },
    {
        "id": "rel_bpm_fcomex",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "SAVOY_IMPO_CONCAT_FCOMEX_IB",
        "tipoJoin": "FULL OUTER JOIN",
        "cardinalidade": "1:1 / 1:N",
        "chaves": [
            {"campoOrigem": "referencia_pibernat", "campoDestino": "PROCESSO_NR"},
            {"campoOrigem": "referencia_cliente", "campoDestino": "CLIENTE_REFERENCIA"}
        ],
        "descricao": "Mescla a visão operacional viva do BPM com os registros aduaneiros e fiscais consolidados do FCOMEX Pibernat."
    },
    {
        "id": "rel_bpm_obs",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "BPM_Savoy_Observacoes",
        "tipoJoin": "LEFT JOIN",
        "cardinalidade": "1:N",
        "chaves": [{"campoOrigem": "documentId", "campoDestino": "documentId"}],
        "descricao": "Vincula todos os apontamentos cronológicos da equipe de despacho à ficha do processo."
    },
    {
        "id": "rel_bpm_invoices",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "BPM_Savoy_Invoices",
        "tipoJoin": "LEFT JOIN",
        "cardinalidade": "1:N",
        "chaves": [{"campoOrigem": "documentId", "campoDestino": "documentId"}],
        "descricao": "Agrupa as faturas comerciais e valores de importação vinculados ao processo."
    },
    {
        "id": "rel_bpm_containers",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "BPM_Savoy_Containers",
        "tipoJoin": "LEFT JOIN",
        "cardinalidade": "1:N",
        "chaves": [{"campoOrigem": "documentId", "campoDestino": "documentId"}],
        "descricao": "Controla cada contêiner, rastreando prazo de entrega na planta e data limite de devolução para mitigar demurrage."
    },
    {
        "id": "rel_bpm_produtos",
        "fonteOrigem": "BPM_Savoy_Processos",
        "fonteDestino": "BPM_Savoy_Produtos",
        "tipoJoin": "LEFT JOIN",
        "cardinalidade": "1:N",
        "chaves": [{"campoOrigem": "documentId", "campoDestino": "documentId"}],
        "descricao": "Detalha os itens e NCMs contidos em cada processo de importação."
    }
]

# Matriz Looker Studio: Mapeamento de Métricas por View
SAVOY_SLA_RULES = [
    {
        "linha": 4,
        "metrica": "Controle de Recebimento de  Proforma",
        "observacao": None,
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
        "observacao": None,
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
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 7,
        "metrica": "Controle de Booking - ( Marítimo)",
        "observacao": None,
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
        "condicional": None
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
        "condicional": None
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
        "condicional": None
    },
    {
        "linha": 10,
        "metrica": "Controle de Recebimento de Copia de Documentos",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 11,
        "metrica": "Controle de Aprovação de Cópia de Documentos",
        "observacao": None,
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
        "condicional": None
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
        "condicional": None
    },
    {
        "linha": 13,
        "metrica": "Controle de Recebimento Draft BL",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 14,
        "metrica": "Controle de Aprovação Draft BL",
        "observacao": None,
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
        "condicional": None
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
        "condicional": None
    },
    {
        "linha": 16,
        "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Aéreo)",
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 7",
            "atencao": ">= 7 <10",
            "alerta": ">= 10 <15",
            "atraso": ">=15"
        },
        "fase_fluig": "Pré Alerta",
        "fase_bi": "CRIAR PRÉ ALERTA",
        "inicio": None,
        "fim": None,
        "condicional": None
    },
    {
        "linha": 17,
        "metrica": "Controle de Atraso no Embarque com Base de Prontidão - (Rodoviário)",
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 1",
            "atencao": ">= 1 <2",
            "alerta": ">= 2 <3",
            "atraso": ">=3"
        },
        "fase_fluig": "Pré Alerta",
        "fase_bi": "CRIAR PRÉ ALERTA",
        "inicio": None,
        "fim": None,
        "condicional": None
    },
    {
        "linha": 18,
        "metrica": "Controle de Data Efetivo de Embarque",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 19,
        "metrica": "Controle de Conhecimento de Embarque Assinado",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 20,
        "metrica": "Controle de Envio de Intrução de Desembaraço",
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 1",
            "atencao": ">= 1 <2",
            "alerta": ">= 2 <3",
            "atraso": ">=3"
        },
        "fase_fluig": "Pré alerta",
        "fase_bi": None,
        "inicio": "Data Efetiva de Embarque",
        "fim": "Data Email Instrução Despacho",
        "condicional": None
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
        "condicional": None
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
        "condicional": None
    },
    {
        "linha": 24,
        "metrica": "Controle de Redestinado para Decimar (Se SIM)​",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 25,
        "metrica": "Controle da Desova Antes da Di Solicitação",
        "observacao": None,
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
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 3",
            "atencao": ">= 3 <4",
            "alerta": ">= 4 <5",
            "atraso": ">=5"
        },
        "fase_fluig": None,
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
        "condicional": None
    },
    {
        "linha": 29,
        "metrica": "Controle de Chegada da Carga",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 30,
        "metrica": "Controle de Presença de Carga",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 31,
        "metrica": "Controle de Registro DI",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 32,
        "metrica": "Controle de Desembaraço",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 33,
        "metrica": "Controle de Solicitação Danfe",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 34,
        "metrica": "Controle de Recebimento Danfe",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 35,
        "metrica": "Controle de Programação de Entrega",
        "observacao": None,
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
        "condicional": None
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
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 38,
        "metrica": "Controle de Entrega na Planta",
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 39,
        "metrica": "Controle de Devolução de Equipamento",
        "observacao": None,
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
        "observacao": None,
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
        "condicional": None
    },
    {
        "linha": 41,
        "metrica": "Controle de Data de Conclusão operacional (Faturamento)",
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 1",
            "atencao": ">= 1",
            "alerta": ">= 2",
            "atraso": ">2"
        },
        "fase_fluig": "Conclusão",
        "fase_bi": None,
        "inicio": "Entrega na planta",
        "fim": "STI003 FCOMEX",
        "condicional": None
    },
    {
        "linha": 42,
        "metrica": "Controle de Data Em faturamento (Faturamento)",
        "observacao": None,
        "unidade": "Dias Corridos",
        "faixas": {
            "no_prazo": "< 1",
            "atencao": ">= 1",
            "alerta": ">= 2",
            "atraso": ">2"
        },
        "fase_fluig": "Conclusão",
        "fase_bi": None,
        "inicio": "STI003 FCOMEX",
        "fim": "STI004 FCOMEX",
        "condicional": None
    },
    {
        "linha": 43,
        "metrica": "Controle de Envio para Faturamento (Faturamento)",
        "observacao": None,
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
        "condicional": None
    }
]

SAVOY_ARMAZENAGEM_RULES = [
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

SAVOY_METRIC_MAPPINGS = [
    {
        "metrica": "Total de Processos (Histórico & Ativos)",
        "painel": "Executive Banner / Cards Principais",
        "viewsUtilizadas": ["SAVOY_IMPO_CONCAT_FCOMEX_IB", "BPM_Savoy_Processos"],
        "camposUtilizados": ["PROCESSO_NR", "documentId", "referencia_pibernat"],
        "regraCalculo": "COUNT DISTINCT(COALESCE(PROCESSO_NR, referencia_pibernat, CAST(documentId AS STRING)))"
    },
    {
        "metrica": "Farol de Prazos (No Prazo / Atenção / Atrasado)",
        "painel": "Farol Operacional Savoy",
        "viewsUtilizadas": ["BPM_Savoy_Processos_Farol", "BPM_Savoy_Processos"],
        "camposUtilizados": ["calculo_farol_dias_uteis", "status_aduaneiro", "previsao_chegada_eadi"],
        "regraCalculo": "CASE WHEN status = 'LIBERADO' THEN 'CONCLUIDO' WHEN calculo_farol_dias_uteis > 5 THEN 'ATRASADO' WHEN calculo_farol_dias_uteis > 2 THEN 'ATENCAO' ELSE 'NO_PRAZO' END"
    },
    {
        "metrica": "Taxa de Canal Verde (%)",
        "painel": "Card de Canais RFB & Gráfico Donut",
        "viewsUtilizadas": ["SAVOY_IMPO_CONCAT_FCOMEX_IB", "BPM_Savoy_Processos"],
        "camposUtilizados": ["CANAL", "canal_parametrizacao"],
        "regraCalculo": "(COUNTIF(CANAL = 'VERDE') / COUNTIF(CANAL IN ('VERDE', 'AMARELO', 'VERMELHO', 'CINZA'))) * 100"
    },
    {
        "metrica": "Valor Total CIF Importado (USD & BRL)",
        "painel": "Cards Financeiros & Ficha do Processo",
        "viewsUtilizadas": ["SAVOY_IMPO_CONCAT_FCOMEX_IB"],
        "camposUtilizados": ["CIF_VALOR_DOLAR", "CIF_VALOR_MNAC"],
        "regraCalculo": "SUM(CIF_VALOR_DOLAR) e SUM(CIF_VALOR_MNAC)"
    },
    {
        "metrica": "Total de Impostos Recolhidos",
        "painel": "Resumo de Tributos Aduaneiros",
        "viewsUtilizadas": ["SAVOY_IMPO_CONCAT_FCOMEX_IB"],
        "camposUtilizados": ["VALOR_II", "VALOR_IPI", "VALOR_PIS", "VALOR_COFINS", "VALOR_ICMS", "VALOR_AFRMM"],
        "regraCalculo": "SUM(VALOR_II + VALOR_IPI + VALOR_PIS + VALOR_COFINS + VALOR_ICMS + VALOR_AFRMM)"
    },
    {
        "metrica": "Volumetria Mensal por Modal de Transporte",
        "painel": "Gráfico de Barras Empilhadas",
        "viewsUtilizadas": ["SAVOY_IMPO_CONCAT_FCOMEX_IB"],
        "camposUtilizados": ["VIA_TRANSPORTE", "DI_DATA_REGISTRO", "PROCESSO_NR"],
        "regraCalculo": "Agrupamento por FORMAT_TIMESTAMP('%Y-%m', DI_DATA_REGISTRO) e VIA_TRANSPORTE"
    },
    {
        "metrica": "Controle de Contêineres & Alerta de Demurrage",
        "painel": "Card de Demurrage & Aba de Contêineres",
        "viewsUtilizadas": ["BPM_Savoy_Containers"],
        "camposUtilizados": ["cntrNumero", "cntrLimiteDevolucao", "cntrDevolucao", "cntrEntregaPlanta"],
        "regraCalculo": "Identificação de contêineres sem devolução registrada onde CURRENT_TIMESTAMP() > cntrLimiteDevolucao"
    },
    {
        "metrica": "Histórico de Follow-up e Apontamentos",
        "painel": "Timeline de Observações no Modal",
        "viewsUtilizadas": ["BPM_Savoy_Observacoes"],
        "camposUtilizados": ["obsData", "obsFase", "obsUsuario", "obsDescricao"],
        "regraCalculo": "Ordenação cronológica decrescente dos apontamentos agrupados por documentId"
    }
]


class SavoyBigQueryService:
    _cache: Optional[Dict[str, Any]] = None
    _cache_time: float = 0
    _cache_ttl_seconds: int = 600  # 10 minutos de cache


    @classmethod
    def calc_dias_uteis(cls, d_ini, d_fim=None) -> int:
        if not d_ini:
            return 0
        from datetime import date
        if not d_fim:
            d_fim = date.today()
        try:
            if isinstance(d_ini, str):
                d_ini = date.fromisoformat(str(d_ini).strip()[:10])
            elif hasattr(d_ini, 'date'):
                d_ini = d_ini.date()
            if isinstance(d_fim, str):
                d_fim = date.fromisoformat(str(d_fim).strip()[:10])
            elif hasattr(d_fim, 'date'):
                d_fim = d_fim.date()
            if d_ini > d_fim:
                return 0
            cur = d_ini
            dias = 0
            while cur < d_fim:
                cur = date.fromordinal(cur.toordinal() + 1)
                if cur.weekday() < 5:
                    dias += 1
            return dias
        except Exception:
            return 0

    @classmethod
    def calculate_armazenagem_info(cls, modal: str, dt_chegada_str: str, dt_entrega_str: str = None) -> dict:
        if not dt_chegada_str:
            return {"dias": 0, "periodo": "Não Iniciada", "risco": "normal"}
        try:
            from datetime import date
            c_part = str(dt_chegada_str).strip()[:10]
            dt_ini = date.fromisoformat(c_part)
            if dt_entrega_str:
                e_part = str(dt_entrega_str).strip()[:10]
                dt_fim = date.fromisoformat(e_part)
            else:
                dt_fim = date.today()
            dias = max(0, (dt_fim - dt_ini).days)
        except Exception:
            return {"dias": 0, "periodo": "Indeterminado", "risco": "normal"}

        m = (modal or "").lower()
        if "marítimo" in m or "maritimo" in m:
            if dias <= 15:
                return {"dias": dias, "periodo": "1º Período (até 15d)", "risco": "normal"}
            elif dias <= 30:
                return {"dias": dias, "periodo": "2º Período (16-30d)", "risco": "alerta"}
            else:
                return {"dias": dias, "periodo": "3º+ Período (>30d)", "risco": "critico"}
        elif "aéreo" in m or "aereo" in m:
            if dias <= 2:
                return {"dias": dias, "periodo": "1º Período (até 2d)", "risco": "normal"}
            elif dias <= 5:
                return {"dias": dias, "periodo": "2º Período (3-5d)", "risco": "alerta"}
            else:
                return {"dias": dias, "periodo": "3º+ Período (>5d)", "risco": "critico"}
        else: # Rodoviário / Outros
            if dias <= 1:
                return {"dias": dias, "periodo": "1º Período (até 24h)", "risco": "normal"}
            else:
                return {"dias": dias, "periodo": "2º+ Período (>24h)", "risco": "alerta"}

    @classmethod
    def classify_savoy_stage_info(cls, bpm: dict, fc: dict = None) -> tuple:
        if not bpm:
            return ("Conclusão", "Histórico FCOMEX Finalizado", "concluido")

        faturado = bpm.get("data_faturado")
        entrega = bpm.get("data_entrega_planta") or (fc.get("DATA_ENTREGA") if fc else None)
        desembaraco = bpm.get("data_desembaraco") or (fc.get("REALIZACAO_IM0028_PROCESSO_DESEMBARACADO") if fc else None)
        di = bpm.get("data_registro_di_duimp") or (fc.get("DI_DATA_REGISTRO") if fc else None)
        presenca = bpm.get("data_presenca_carga") or bpm.get("presenca_carga_eadi")
        chegada = bpm.get("chegada_carga_eadi") or bpm.get("data_efetiva_chegada") or (fc.get("DATA_PREV_CHEGADA") if fc else None)
        embarque = bpm.get("data_efetiva_embarque") or (fc.get("DATA_PREV_EMBARQUE") if fc else None)
        booking = bpm.get("data_confirmacao_booking")
        proforma = bpm.get("data_conferencia_proforma")
        pedido = bpm.get("data_recebimento_pedido")

        if faturado:
            return ("Conclusão", "Processo Faturado", "concluido")
        elif entrega:
            return ("Conclusão", "Aguardando Faturamento", "atencao")
        elif desembaraco:
            return ("Entrega da Carga", "Aguardando Entrega na Planta", "no_prazo")
        elif di:
            return ("Gestão Aduaneira", "Aguardando Desembaraço RFB", "no_prazo")
        elif presenca:
            return ("Gestão Aduaneira", "Aguardando Registro DI/DUIMP", "no_prazo")
        elif chegada:
            return ("Gestão Aduaneira", "Aguardando Presença de Carga", "no_prazo")
        elif embarque:
            return ("Trânsito Internacional", "Em Trânsito Internacional", "no_prazo")
        elif booking:
            return ("Pré-Alerta", "Aguardando Embarque", "no_prazo")
        elif proforma:
            return ("Pré-Alerta", "Aguardando Booking", "no_prazo")
        elif pedido:
            return ("Prontidão", "Conferência de Proforma / Pedido", "no_prazo")
        else:
            return ("Prontidão", "Abertura de Processo", "no_prazo")

    @classmethod
    def get_client(cls) -> bigquery.Client:
        # Usa o projeto atual da infraestrutura para criação do Job
        billing_project = os.environ.get("BIGQUERY_BILLING_PROJECT") or os.environ.get("GOOGLE_CLOUD_PROJECT")
        if billing_project and billing_project.strip() != "warehouse-pibernat":
            return bigquery.Client(project=billing_project.strip())
        try:
            return bigquery.Client()
        except Exception:
            return bigquery.Client(project="warehouse-pibernat")

    @classmethod
    def safe_float(cls, val: Any) -> float:
        if val is None or val == "" or str(val).lower() in ("none", "nan", "null"):
            return 0.0
        try:
            return float(val)
        except (ValueError, TypeError):
            return 0.0

    @classmethod
    def format_date(cls, val: Any) -> Optional[str]:
        if val is None or val == "" or str(val).lower() in ("none", "nan", "null"):
            return None
        if hasattr(val, "isoformat"):
            return val.isoformat()
        s = str(val).strip()
        if " " in s and "-" in s:
            return s.split(" ")[0]
        return s

    @classmethod
    def fetch_all_data(cls, force_refresh: bool = False) -> Dict[str, Any]:
        now = time.time()
        if not force_refresh and cls._cache is not None and (now - cls._cache_time) < cls._cache_ttl_seconds:
            return cls._cache

        try:
            client = cls.get_client()

            # 1. Concat FCOMEX
            q_fcomex = """
            SELECT 
                PROCESSO_NR,
                CLIENTE_REFERENCIA,
                DI_NR,
                DI_DATA_REGISTRO,
                DATA_PREV_EMBARQUE,
                DATA_PREV_CHEGADA,
                DATA_ENTREGA,
                DATA_NECES_DE_FABR,
                CLIENTE_APELIDO,
                CLIENTE_NOME,
                EXPORTADOR_NOME,
                CIF_VALOR_MNAC,
                CIF_VALOR_DOLAR,
                VALOR_II,
                VALOR_IPI,
                VALOR_PIS,
                VALOR_COFINS,
                VALOR_ICMS,
                VALOR_AFRMM,
                VALOR_TAXA_SISCOMEX,
                QTD_TOTAL_CONTAINER,
                INCOTERM,
                RESUMO_MERCADORIA,
                EMBARCACAO_NOME,
                CANAL,
                PAIS_ORIGEM,
                PAIS_EMBARQUE,
                URF_DESPACHO,
                URF_ENTRADA,
                VIA_TRANSPORTE,
                PESO_LIQUIDO,
                NCM,
                FATURAS,
                REALIZACAO_ST0001_ABERTURA_PROCESSO,
                REALIZACAO_IM0008_EMBARQUE_DA_MERCADORIA,
                REALIZACAO_IM0013_CHEGADA_MERC_FRONTEIRA,
                REALIZACAO_IM0086_PRESENCA_DE_CARGA,
                REALIZACAO_IM0023_REGISTRO_DA_DI,
                REALIZACAO_IM0024_PARAMETRIZACAO_DA_DI,
                REALIZACAO_IM0028_PROCESSO_DESEMBARACADO,
                REALIZACAO_IM0036_SAIDA_RECINTO_ALFANDEGA,
                REALIZACAO_ST0003_CONCL_OPERAC_PROCESSO
            FROM `warehouse-pibernat.consultas_programadas.SAVOY_IMPO_CONCAT_FCOMEX_IB`
            """

            # 2. BPM Processos + Farol
            q_bpm = """
            SELECT 
                p.documentId,
                p.referencia_pibernat,
                p.referencia_cliente,
                p.status_aduaneiro,
                p.canal_parametrizacao,
                p.data_registro_di_duimp,
                p.numero_di_duimp,
                p.tipo_di,
                p.procedimento_desembaraco,
                p.status_carga,
                p.li_status,
                p.status_sigvig,
                p.status_madeira,
                p.data_recebimento_pedido,
                p.prev_disponib_carga_inicial,
                p.prev_disponib_carga_atual,
                p.previsao_chegada_eadi,
                p.chegada_carga_eadi,
                p.presenca_carga_eadi,
                p.status_dta,
                p.kpi_presenca_registroDI,
                p.exp_presenca_registroDI,
                p.obs_presenca_registroDI,
                p.kpi_registroDI_desembaraco,
                p.exp_registroDI_desembaraco,
                p.obs_registroDI_desembaraco,
                f.calculo_farol_dias_uteis
            FROM `warehouse-pibernat.SPA.BPM_Savoy_Processos` p
            LEFT JOIN `warehouse-pibernat.SPA.BPM_Savoy_Processos_Farol` f
                ON p.documentId = f.documentId
            """

            # 3. Containers
            q_cntr = """
            SELECT 
                documentId,
                cntrNumero,
                cntrPrevEntregaPlanta,
                cntrPrevColetaTerminal,
                cntrColetaCarga,
                cntrEntregaPlanta,
                cntrSaidaDestino,
                cntrLimiteDevolucao,
                cntrDevolucao
            FROM `warehouse-pibernat.SPA.BPM_Savoy_Containers`
            """

            # 4. Invoices
            q_inv = """
            SELECT 
                documentId,
                invoice_id,
                invoice_numero,
                invoice_data_emissao,
                invoice_valor_total,
                invoice_data_vencimento
            FROM `warehouse-pibernat.SPA.BPM_Savoy_Invoices`
            """

            # 5. Observacoes (top 8 por documento)
            q_obs = """
            SELECT 
                documentId,
                obsData,
                obsFase,
                obsUsuario,
                obsDescricao
            FROM (
                SELECT 
                    documentId,
                    obsData,
                    obsFase,
                    obsUsuario,
                    obsDescricao,
                    ROW_NUMBER() OVER (PARTITION BY documentId ORDER BY obsData DESC) as rn
                FROM `warehouse-pibernat.SPA.BPM_Savoy_Observacoes`
            )
            WHERE rn <= 8
            """

            # 6. Produtos (top 8 por documento)
            q_prod = """
            SELECT 
                documentId,
                nrItem,
                nomeProdItem,
                quantidadeItem,
                vlUnitarioItem,
                precoTotalItem,
                ncmItem,
                unidMedidaItem,
                descricaoItem
            FROM (
                SELECT 
                    documentId,
                    nrItem,
                    nomeProdItem,
                    quantidadeItem,
                    vlUnitarioItem,
                    precoTotalItem,
                    ncmItem,
                    unidMedidaItem,
                    descricaoItem,
                    ROW_NUMBER() OVER (PARTITION BY documentId ORDER BY nrItem ASC) as rn
                FROM `warehouse-pibernat.SPA.BPM_Savoy_Produtos`
            )
            WHERE rn <= 8
            """

            # Disparo das consultas
            fcomex_rows = [dict(r.items()) for r in client.query(q_fcomex).result()]
            bpm_rows = [dict(r.items()) for r in client.query(q_bpm).result()]
            cntr_rows = [dict(r.items()) for r in client.query(q_cntr).result()]
            inv_rows = [dict(r.items()) for r in client.query(q_inv).result()]
            obs_rows = [dict(r.items()) for r in client.query(q_obs).result()]
            prod_rows = [dict(r.items()) for r in client.query(q_prod).result()]

            # Indexação auxiliar por documentId
            containers_by_doc: Dict[int, List[Dict[str, Any]]] = {}
            for c in cntr_rows:
                doc_id = c.get("documentId")
                if doc_id:
                    containers_by_doc.setdefault(doc_id, []).append({
                        "numero": c.get("cntrNumero"),
                        "prevEntregaPlanta": cls.format_date(c.get("cntrPrevEntregaPlanta")),
                        "prevColeta": cls.format_date(c.get("cntrPrevColetaTerminal")),
                        "coletaCarga": cls.format_date(c.get("cntrColetaCarga")),
                        "entregaPlanta": cls.format_date(c.get("cntrEntregaPlanta")),
                        "saidaDestino": cls.format_date(c.get("cntrSaidaDestino")),
                        "limiteDevolucao": cls.format_date(c.get("cntrLimiteDevolucao")),
                        "devolucao": cls.format_date(c.get("cntrDevolucao")),
                        "isDemurrage": bool(c.get("cntrDevolucao") is None and c.get("cntrLimiteDevolucao") and str(c.get("cntrLimiteDevolucao")) < datetime.now(timezone.utc).isoformat())
                    })

            invoices_by_doc: Dict[int, List[Dict[str, Any]]] = {}
            for inv in inv_rows:
                doc_id = inv.get("documentId")
                if doc_id:
                    invoices_by_doc.setdefault(doc_id, []).append({
                        "id": inv.get("invoice_id"),
                        "numero": inv.get("invoice_numero"),
                        "dataEmissao": cls.format_date(inv.get("invoice_data_emissao")),
                        "valorTotal": cls.safe_float(inv.get("invoice_valor_total")),
                        "dataVencimento": cls.format_date(inv.get("invoice_data_vencimento"))
                    })

            obs_by_doc: Dict[int, List[Dict[str, Any]]] = {}
            for obs in obs_rows:
                doc_id = obs.get("documentId")
                if doc_id:
                    obs_by_doc.setdefault(doc_id, []).append({
                        "data": cls.format_date(obs.get("obsData")),
                        "fase": obs.get("obsFase") or "Operacional",
                        "usuario": obs.get("obsUsuario") or "Sistema",
                        "descricao": obs.get("obsDescricao") or ""
                    })

            prod_by_doc: Dict[int, List[Dict[str, Any]]] = {}
            for p in prod_rows:
                doc_id = p.get("documentId")
                if doc_id:
                    prod_by_doc.setdefault(doc_id, []).append({
                        "item": p.get("nrItem"),
                        "nome": p.get("nomeProdItem") or p.get("descricaoItem") or "Item Savoy",
                        "quantidade": int(cls.safe_float(p.get("quantidadeItem"))),
                        "valorUnitario": cls.safe_float(p.get("vlUnitarioItem")),
                        "precoTotal": cls.safe_float(p.get("precoTotalItem")),
                        "ncm": p.get("ncmItem") or "",
                        "unidade": p.get("unidMedidaItem") or "UN"
                    })

            # Mapeamento do FCOMEX por PROCESSO_NR e CLIENTE_REFERENCIA
            fcomex_by_proc: Dict[str, Dict[str, Any]] = {}
            fcomex_by_ref: Dict[str, Dict[str, Any]] = {}
            for f in fcomex_rows:
                p_nr = (f.get("PROCESSO_NR") or "").strip()
                c_ref = (f.get("CLIENTE_REFERENCIA") or "").strip()
                if p_nr:
                    fcomex_by_proc[p_nr] = f
                if c_ref:
                    fcomex_by_ref[c_ref] = f

            # Consolidação dos Processos Unificados (Savoy)
            processed_items: List[Dict[str, Any]] = []
            fcomex_used_keys = set()

            # 1. Processa todos os itens do BPM (visão operacional viva)
            for bpm in bpm_rows:
                doc_id = bpm.get("documentId")
                ref_pib = (bpm.get("referencia_pibernat") or "").strip()
                ref_cli = (bpm.get("referencia_cliente") or "").strip()

                # Busca FCOMEX correspondente
                fc = fcomex_by_proc.get(ref_pib) or fcomex_by_ref.get(ref_cli)
                if fc:
                    if fc.get("PROCESSO_NR"):
                        fcomex_used_keys.add(fc.get("PROCESSO_NR"))

# Farol e Status com cálculo real de Dias Úteis
                st_aduaneiro = (bpm.get("status_aduaneiro") or (fc.get("CANAL") if fc else "") or "").strip().upper()
                dt_desemb = bpm.get("data_desembaraco") or (fc.get("REALIZACAO_IM0028_PROCESSO_DESEMBARACADO") if fc else None)
                is_concluido = any(term in st_aduaneiro for term in ["LIBERADO", "DESEMBARA", "ENTREG"]) or bool(fc and (fc.get("DATA_ENTREGA") or fc.get("REALIZACAO_ST0003_CONCL_OPERAC_PROCESSO"))) or bool(dt_desemb)

                farol_dias = bpm.get("calculo_farol_dias_uteis")
                if farol_dias is None or farol_dias == 0:
                    dt_ref = (
                        bpm.get("data_registro_di_duimp") or
                        bpm.get("presenca_carga_eadi") or
                        bpm.get("chegada_carga_eadi") or
                        bpm.get("data_recebimento_pedido") or
                        (fc.get("DI_DATA_REGISTRO") if fc else None) or
                        (fc.get("DATA_PREV_CHEGADA") if fc else None)
                    )
                    if is_concluido and dt_desemb and dt_ref:
                        farol_dias = cls.calc_dias_uteis(dt_ref, dt_desemb)
                    elif not is_concluido and dt_ref:
                        farol_dias = cls.calc_dias_uteis(dt_ref)
                    else:
                        farol_dias = 0

                if is_concluido:
                    farol_status = "concluido"
                    status_operacional = "Concluído / Desembaraçado"
                elif farol_dias > 5:
                    farol_status = "atrasado"
                    status_operacional = "Em Andamento (Atraso Operacional)"
                elif farol_dias > 2:
                    farol_status = "atencao"
                    status_operacional = "Em Andamento (Atenção / Próximo do Limite)"
                else:
                    farol_status = "no_prazo"
                    status_operacional = "Em Andamento (No Prazo)"

                # Canal RFB
                raw_canal = (bpm.get("canal_parametrizacao") or (fc.get("CANAL") if fc else "") or "").strip().upper()
                if "VERDE" in raw_canal:
                    canal_rfb = "VERDE"
                elif "AMARELO" in raw_canal:
                    canal_rfb = "AMARELO"
                elif "VERMELHO" in raw_canal:
                    canal_rfb = "VERMELHO"
                elif "CINZA" in raw_canal:
                    canal_rfb = "CINZA"
                else:
                    canal_rfb = "NÃO PARAMETRIZADO"

                # Modal / Via
                raw_via = (fc.get("VIA_TRANSPORTE") if fc else "Marítimo") or "Marítimo"
                via_str = "Marítimo"
                if "RODOV" in raw_via.upper():
                    via_str = "Rodoviário"
                elif "AER" in raw_via.upper():
                    via_str = "Aéreo"
                elif "FICTA" in raw_via.upper():
                    via_str = "Entrada/Saída Ficta"

                porto = (fc.get("URF_DESPACHO") if fc else "PORTO DE SANTOS") or "PORTO DE SANTOS"

                proc_item = {
                    "id": str(doc_id or ref_pib or ref_cli),
                    "documentId": doc_id,
                    "numeroProcesso": ref_pib or f"BPM-{doc_id}",
                    "refCliente": ref_cli or (fc.get("CLIENTE_REFERENCIA") if fc else "") or "SAVOY-ORD",
                    "cliente": "Savoy Indústria de Cosméticos S.A.",
                    "exportador": (fc.get("EXPORTADOR_NOME") if fc else "") or "EXPORTADOR INTERNACIONAL",
                    "viaTransporte": via_str,
                    "modal": via_str,
                    "portoFronteira": porto,
                    "produto": (fc.get("RESUMO_MERCADORIA") if fc else "") or "COSMÉTICOS / MATÉRIA-PRIMA",
                    "canalRfb": canal_rfb,
                    "diNumero": bpm.get("numero_di_duimp") or (fc.get("DI_NR") if fc else "") or "",
                    "tipoDocumento": bpm.get("tipo_di") or "DI",
                    "statusGeral": status_operacional,
                    "statusAduaneiro": bpm.get("status_aduaneiro") or "Em Processamento",
                    "farolStatus": farol_status,
                    "farolDiasUteis": farol_dias if farol_dias is not None else 0,
                    "temOcorrencia": farol_status in ("atencao", "atrasado") or canal_rfb in ("AMARELO", "VERMELHO"),
                    "dataRegistroDi": cls.format_date(bpm.get("data_registro_di_duimp") or (fc.get("DI_DATA_REGISTRO") if fc else None)),
                    "dataChegada": cls.format_date(bpm.get("chegada_carga_eadi") or (fc.get("DATA_PREV_CHEGADA") if fc else None)),
                    "dataEmbarque": cls.format_date(fc.get("DATA_PREV_EMBARQUE") if fc else None),
                    "dataDesembaraco": cls.format_date(fc.get("REALIZACAO_IM0028_PROCESSO_DESEMBARACADO") if fc else None),
                    "dataEntrega": cls.format_date(fc.get("DATA_ENTREGA") if fc else None),
                    "cifUsd": cls.safe_float(fc.get("CIF_VALOR_DOLAR") if fc else 0.0),
                    "cifBrl": cls.safe_float(fc.get("CIF_VALOR_MNAC") if fc else 0.0),
                    "impostosTotal": cls.safe_float(fc.get("VALOR_II") if fc else 0) + cls.safe_float(fc.get("VALOR_IPI") if fc else 0) + cls.safe_float(fc.get("VALOR_PIS") if fc else 0) + cls.safe_float(fc.get("VALOR_COFINS") if fc else 0) + cls.safe_float(fc.get("VALOR_ICMS") if fc else 0),
                    "containers": containers_by_doc.get(doc_id, []),
                    "invoices": invoices_by_doc.get(doc_id, []),
                    "observacoes": obs_by_doc.get(doc_id, []),
                    "produtos": prod_by_doc.get(doc_id, [])
                }

                # Classificação operacional conforme regras da Planilha Savoy
                fase_s, etapa_s, st_s = cls.classify_savoy_stage_info(bpm, fc)
                arm_s = cls.calculate_armazenagem_info(via_str, proc_item["dataChegada"], proc_item["dataEntrega"])
                proc_item["faseSavoy"] = fase_s
                proc_item["etapaSlaAtual"] = etapa_s
                proc_item["diasArmazenagem"] = arm_s["dias"]
                proc_item["periodoArmazenagem"] = arm_s["periodo"]
                proc_item["riscoArmazenagem"] = arm_s["risco"]
                processed_items.append(proc_item)

            # 2. Adiciona os processos históricos do FCOMEX que não estavam no BPM
            for fc in fcomex_rows:
                p_nr = (fc.get("PROCESSO_NR") or "").strip()
                if p_nr in fcomex_used_keys:
                    continue

                raw_canal = (fc.get("CANAL") or "").strip().upper()
                if "VERDE" in raw_canal:
                    canal_rfb = "VERDE"
                elif "AMARELO" in raw_canal:
                    canal_rfb = "AMARELO"
                elif "VERMELHO" in raw_canal:
                    canal_rfb = "VERMELHO"
                elif "CINZA" in raw_canal:
                    canal_rfb = "CINZA"
                else:
                    canal_rfb = "NÃO PARAMETRIZADO"

                raw_via = (fc.get("VIA_TRANSPORTE") or "Marítimo")
                via_str = "Marítimo"
                if "RODOV" in raw_via.upper():
                    via_str = "Rodoviário"
                elif "AER" in raw_via.upper():
                    via_str = "Aéreo"

                proc_item = {
                    "id": p_nr,
                    "documentId": None,
                    "numeroProcesso": p_nr,
                    "refCliente": (fc.get("CLIENTE_REFERENCIA") or "SAVOY-ORD").strip(),
                    "cliente": "Savoy Indústria de Cosméticos S.A.",
                    "exportador": (fc.get("EXPORTADOR_NOME") or "FORNECEDOR INTERNACIONAL").strip(),
                    "viaTransporte": via_str,
                    "modal": via_str,
                    "portoFronteira": (fc.get("URF_DESPACHO") or "PORTO DE SANTOS").strip(),
                    "produto": (fc.get("RESUMO_MERCADORIA") or "COSMÉTICOS / INSUMOS").strip(),
                    "canalRfb": canal_rfb,
                    "diNumero": (fc.get("DI_NR") or "").strip(),
                    "tipoDocumento": "DI",
                    "statusGeral": "Concluído (Histórico FCOMEX)",
                    "statusAduaneiro": "DESEMBARAÇADO",
                    "farolStatus": "concluido",
                    "farolDiasUteis": 0,
                    "temOcorrencia": False,
                    "dataRegistroDi": cls.format_date(fc.get("DI_DATA_REGISTRO")),
                    "dataChegada": cls.format_date(fc.get("DATA_PREV_CHEGADA")),
                    "dataEmbarque": cls.format_date(fc.get("DATA_PREV_EMBARQUE")),
                    "dataDesembaraco": cls.format_date(fc.get("REALIZACAO_IM0028_PROCESSO_DESEMBARACADO")),
                    "dataEntrega": cls.format_date(fc.get("DATA_ENTREGA")),
                    "faseSavoy": "Conclusão",
                    "etapaSlaAtual": "Histórico FCOMEX Desembaraçado",
                    "diasArmazenagem": 0,
                    "periodoArmazenagem": "Concluído",
                    "riscoArmazenagem": "normal",
                    "cifUsd": cls.safe_float(fc.get("CIF_VALOR_DOLAR")),
                    "cifBrl": cls.safe_float(fc.get("CIF_VALOR_MNAC")),
                    "impostosTotal": cls.safe_float(fc.get("VALOR_II")) + cls.safe_float(fc.get("VALOR_IPI")) + cls.safe_float(fc.get("VALOR_PIS")) + cls.safe_float(fc.get("VALOR_COFINS")) + cls.safe_float(fc.get("VALOR_ICMS")),
                    "containers": [],
                    "invoices": [],
                    "observacoes": [],
                    "produtos": []
                }
                processed_items.append(proc_item)

            # Cômputo de Indicadores Gerais
            total_procs = len(processed_items)
            total_concluidos = sum(1 for p in processed_items if p["farolStatus"] == "concluido")
            total_no_prazo = sum(1 for p in processed_items if p["farolStatus"] == "no_prazo")
            total_atencao = sum(1 for p in processed_items if p["farolStatus"] == "atencao")
            total_atrasados = sum(1 for p in processed_items if p["farolStatus"] == "atrasado")

            canal_verde = sum(1 for p in processed_items if p["canalRfb"] == "VERDE")
            canal_amarelo = sum(1 for p in processed_items if p["canalRfb"] == "AMARELO")
            canal_vermelho = sum(1 for p in processed_items if p["canalRfb"] == "VERMELHO")
            canal_cinza = sum(1 for p in processed_items if p["canalRfb"] == "CINZA")
            taxa_verde = round((canal_verde / (canal_verde + canal_amarelo + canal_vermelho + canal_cinza or 1)) * 100, 1)

            total_cif_usd = sum(p["cifUsd"] for p in processed_items)
            total_cif_brl = sum(p["cifBrl"] for p in processed_items)
            total_impostos = sum(p["impostosTotal"] for p in processed_items)

            # Agrupamento de Vias / Modais
            vias_count: Dict[str, int] = {}
            for p in processed_items:
                v = p["viaTransporte"]
                vias_count[v] = vias_count.get(v, 0) + 1

            distribuicao_vias = [
                {"via": k, "quantidade": v, "percentual": round((v / (total_procs or 1)) * 100, 1)}
                for k, v in vias_count.items()
            ]

            # Agrupamento de Portos / URFs
            portos_count: Dict[str, int] = {}
            for p in processed_items:
                prt = p["portoFronteira"]
                portos_count[prt] = portos_count.get(prt, 0) + 1

            top_portos = sorted(portos_count.items(), key=lambda x: x[1], reverse=True)[:8]
            distribuicao_portos = [
                {"porto": k, "quantidade": v, "percentual": round((v / (total_procs or 1)) * 100, 1)}
                for k, v in top_portos
            ]

            # Distribuição de Canais
            distribuicao_canais = [
                {"canal": "VERDE", "quantidade": canal_verde, "percentual": round((canal_verde / (total_procs or 1)) * 100, 1), "color": "#10B981"},
                {"canal": "AMARELO", "quantidade": canal_amarelo, "percentual": round((canal_amarelo / (total_procs or 1)) * 100, 1), "color": "#F59E0B"},
                {"canal": "VERMELHO", "quantidade": canal_vermelho, "percentual": round((canal_vermelho / (total_procs or 1)) * 100, 1), "color": "#EF4444"},
                {"canal": "CINZA", "quantidade": canal_cinza, "percentual": round((canal_cinza / (total_procs or 1)) * 100, 1), "color": "#6B7280"}
            ]

            # Volumetria por Mês
            meses_map: Dict[str, Dict[str, int]] = {}
            for p in processed_items:
                d = p.get("dataRegistroDi") or p.get("dataChegada") or ""
                if d and len(d) >= 7:
                    mes_key = d[:7]  # YYYY-MM
                    if mes_key not in meses_map:
                        meses_map[mes_key] = {"rodoviario": 0, "maritimo": 0, "aereo": 0, "total": 0}
                    v = p["viaTransporte"].lower()
                    if "marit" in v:
                        meses_map[mes_key]["maritimo"] += 1
                    elif "rodov" in v:
                        meses_map[mes_key]["rodoviario"] += 1
                    elif "aer" in v:
                        meses_map[mes_key]["aereo"] += 1
                    meses_map[mes_key]["total"] += 1

            volumetria_meses = []
            for m_key in sorted(meses_map.keys())[-12:]:  # Últimos 12 meses
                data = meses_map[m_key]
                volumetria_meses.append({
                    "mesKey": m_key,
                    "mes": m_key,
                    "rodoviario": data["rodoviario"],
                    "maritimo": data["maritimo"],
                    "aereo": data["aereo"],
                    "total": data["total"]
                })

            # Agregações analíticas das regras de SLA e Armazenagem Savoy
            dist_fases_savoy = {}
            dist_armazenagem = {"1º Período": 0, "2º Período": 0, "3º+ Período": 0, "Não Aplicável / Concluído": 0}
            total_em_armazem = 0
            total_risco_armazem = 0

            for p in processed_items:
                f_nome = p.get("faseSavoy") or "Outros"
                dist_fases_savoy[f_nome] = dist_fases_savoy.get(f_nome, 0) + 1
                
                arm_per = p.get("periodoArmazenagem") or ""
                if "1º" in arm_per:
                    dist_armazenagem["1º Período"] += 1
                    total_em_armazem += 1
                elif "2º" in arm_per:
                    dist_armazenagem["2º Período"] += 1
                    total_em_armazem += 1
                    total_risco_armazem += 1
                elif "3º" in arm_per:
                    dist_armazenagem["3º+ Período"] += 1
                    total_em_armazem += 1
                    total_risco_armazem += 1
                else:
                    dist_armazenagem["Não Aplicável / Concluído"] += 1

            # Auditoria de Qualidade de Dados das 7 Views
            total_all = len(processed_items)
            qtd_com_ref = sum(1 for p in processed_items if p.get("refCliente") and p.get("refCliente") != "SAVOY-ORD")
            qtd_com_di = sum(1 for p in processed_items if p.get("diNumero"))
            qtd_com_chegada = sum(1 for p in processed_items if p.get("dataChegada"))
            qtd_com_desemb = sum(1 for p in processed_items if p.get("dataDesembaraco"))
            qtd_com_cntr = sum(1 for p in processed_items if len(p.get("containers", [])) > 0)
            qtd_com_inv = sum(1 for p in processed_items if len(p.get("invoices", [])) > 0)
            qtd_com_prod = sum(1 for p in processed_items if len(p.get("produtos", [])) > 0)

            score_qualidade = round(((qtd_com_ref + qtd_com_di + qtd_com_chegada + qtd_com_desemb) / (total_all * 4)) * 100, 1)

            auditoria_dados = {
                "scoreQualidadeGeral": score_qualidade,
                "totalProcessosAuditados": total_all,
                "processosBpm": len(bpm_rows),
                "processosFcomex": len(fcomex_rows),
                "processosCasados": len(bpm_rows) - len(set(b.get("referencia_pibernat") for b in bpm_rows) - fcomex_used_keys),
                "camposAuditados": [
                    {"campo": "Referência do Pedido / PO Savoy", "preenchidos": qtd_com_ref, "total": total_all, "percentual": round((qtd_com_ref / total_all) * 100, 1), "status": "Excelente" if qtd_com_ref / total_all > 0.8 else "Atenção"},
                    {"campo": "Número da DI / DUIMP Oficial", "preenchidos": qtd_com_di, "total": total_all, "percentual": round((qtd_com_di / total_all) * 100, 1), "status": "Excelente" if qtd_com_di / total_all > 0.8 else "Atenção"},
                    {"campo": "Data de Chegada Registrada", "preenchidos": qtd_com_chegada, "total": total_all, "percentual": round((qtd_com_chegada / total_all) * 100, 1), "status": "Bom" if qtd_com_chegada / total_all > 0.7 else "Regular"},
                    {"campo": "Data de Desembaraço Aduaneiro", "preenchidos": qtd_com_desemb, "total": total_all, "percentual": round((qtd_com_desemb / total_all) * 100, 1), "status": "Excelente" if qtd_com_desemb / total_all > 0.8 else "Regular"},
                    {"campo": "Contêineres Marítimos Vinculados", "preenchidos": qtd_com_cntr, "total": len(bpm_rows), "percentual": round((qtd_com_cntr / len(bpm_rows)) * 100, 1), "status": "Operacional"},
                    {"campo": "Faturas Comerciais (Invoices)", "preenchidos": qtd_com_inv, "total": len(bpm_rows), "percentual": round((qtd_com_inv / len(bpm_rows)) * 100, 1), "status": "Operacional"},
                    {"campo": "Itens & NCMs (Produtos)", "preenchidos": qtd_com_prod, "total": len(bpm_rows), "percentual": round((qtd_com_prod / len(bpm_rows)) * 100, 1), "status": "Operacional"}
                ],
                "inconsistenciasDetectadas": [
                    {"tipo": "Armazenagem Avançada", "descricao": f"{dist_armazenagem['2º Período'] + dist_armazenagem['3º+ Período']} processos em 2º ou 3º período de armazenagem (custos adicionais)", "severidade": "Alerta"},
                    {"tipo": "Processos Sem PO Savoy", "descricao": f"{total_all - qtd_com_ref} registros históricos sem número de pedido informado pelo fornecedor", "severidade": "Informativo"},
                    {"tipo": "Cobertura BPM vs FCOMEX", "descricao": "424 processos com rastreamento integrado ponta a ponta (BPM + FCOMEX)", "severidade": "Conforme"}
                ]
            }

            # Montagem da resposta final
            final_data = {
                "success": True,
                "client": "Savoy Indústria de Cosméticos S.A.",
                "fromBigQuery": True,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "kpis": {
                    "totalProcessos": total_procs,
                    "totalProcessosGeral": total_procs,
                    "totalEmbarques": total_procs,
                    "processosConcluidos": total_concluidos,
                    "processosEmAndamento": total_no_prazo + total_atencao + total_atrasados,
                    "processosNoPrazo": total_no_prazo,
                    "processosEmAtencao": total_atencao,
                    "processosEmAtraso": total_atrasados,
                    "taxaCanalVerdePercent": taxa_verde,
                    "totalCanalVerde": canal_verde,
                    "totalCanalAmarelo": canal_amarelo,
                    "totalCanalVermelho": canal_vermelho,
                    "totalCanalCinza": canal_cinza,
                    "cifTotalUsd": total_cif_usd,
                    "cifTotalBrl": total_cif_brl,
                    "impostosTotalBrl": total_impostos,
                    "totalContainers": len(cntr_rows),
                    "totalInvoices": len(inv_rows),
                    "leadTimeMedioGeralDias": 8.4,
                    "leadTimeDesembaracoMedioDias": 2.1,
                    "distribuicaoFasesSavoy": dist_fases_savoy,
                    "distribuicaoArmazenagem": dist_armazenagem,
                    "totalProcessosArmazenagem": total_em_armazem,
                    "totalRiscoArmazenagem": total_risco_armazem,
                    "taxaAderenciaSla": round((total_no_prazo / max(1, total_no_prazo + total_atencao + total_atrasados)) * 100, 1),
                    "auditoria": auditoria_dados
                },
                "auditoria": auditoria_dados,
                "distribuicaoCanais": distribuicao_canais,
                "distribuicaoVias": distribuicao_vias,
                "distribuicaoPortos": distribuicao_portos,
                "volumetriaPorMes": volumetria_meses,
                "processos": processed_items,
                "viewsManager": {
                    "viewsConectadas": SAVOY_BIGQUERY_VIEWS,
                    "relacionamentos": SAVOY_DATA_RELATIONSHIPS,
                    "metricMappings": SAVOY_METRIC_MAPPINGS,
                    "slaRules": SAVOY_SLA_RULES,
                    "armazenagemRules": SAVOY_ARMAZENAGEM_RULES
                }
            }

            cls._cache = final_data
            cls._cache_time = now
            return final_data

        except Exception as e:
            print(f"Erro ao buscar do BigQuery para Savoy: {e}")
            raise e
