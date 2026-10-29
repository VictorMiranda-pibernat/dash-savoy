"""
Servidor Backend em Python para Savoy - Dashboard Operacional & Farol
Desenvolvido com FastAPI, Uvicorn e integração direta com o BigQuery.
"""

import os
import sys
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
import uvicorn

from bigquery_service import SavoyBigQueryService

app = FastAPI(
    title="Savoy - Painel de Controle Operacional & Farol",
    description="Backend oficial em Python para o Dashboard Operacional e Farol de Importação da Savoy Indústria de Cosméticos",
    version="2.0.0"
)

# Habilita CORS para permitir desenvolvimento conjunto com Vite ou outras origens
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# ENDPOINTS DA API
# ============================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "savoy-kpi-dashboard",
        "client": "Savoy Indústria de Cosméticos S.A.",
        "connected_views": 7,
        "backend": "Python / FastAPI"
    }

@app.get("/api/savoy/dashboard")
@app.get("/api/kpis")
@app.get("/api/pmi/kpis")
def get_dashboard_data(refresh: bool = Query(False, description="Forçar atualização dos dados do BigQuery")):
    try:
        data = SavoyBigQueryService.fetch_all_data(force_refresh=refresh)
        return data
    except Exception as e:
        print(f"Erro ao carregar dashboard da Savoy: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/savoy/views-manager")
def get_views_manager(refresh: bool = Query(False)):
    try:
        data = SavoyBigQueryService.fetch_all_data(force_refresh=refresh)
        return {
            "success": True,
            "client": "Savoy Indústria de Cosméticos S.A.",
            "totalViews": len(data["viewsManager"]["viewsConectadas"]),
            "views": data["viewsManager"]["viewsConectadas"],
            "relacionamentos": data["viewsManager"]["relacionamentos"],
            "metricMappings": data["viewsManager"]["metricMappings"],
            "slaRules": data["viewsManager"].get("slaRules", []),
            "armazenagemRules": data["viewsManager"].get("armazenagemRules", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/savoy/processes")
@app.get("/api/processes")
@app.get("/api/pmi/processes")
def get_processes(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=500),
    search: Optional[str] = None,
    status: Optional[str] = None,
    farol: Optional[str] = None,
    canal: Optional[str] = None,
    modal: Optional[str] = None,
    refresh: bool = Query(False)
):
    try:
        data = SavoyBigQueryService.fetch_all_data(force_refresh=refresh)
        procs = data.get("processos", [])

        # Filtros
        if search:
            s_lower = search.strip().lower()
            procs = [
                p for p in procs
                if s_lower in str(p.get("numeroProcesso", "")).lower()
                or s_lower in str(p.get("refCliente", "")).lower()
                or s_lower in str(p.get("diNumero", "")).lower()
                or s_lower in str(p.get("exportador", "")).lower()
                or s_lower in str(p.get("produto", "")).lower()
            ]

        if farol:
            f_lower = farol.strip().lower()
            procs = [p for p in procs if p.get("farolStatus", "").lower() == f_lower]

        if canal:
            c_upper = canal.strip().upper()
            procs = [p for p in procs if p.get("canalRfb", "").upper() == c_upper]

        if modal:
            m_lower = modal.strip().lower()
            procs = [p for p in procs if m_lower in str(p.get("viaTransporte", "")).lower()]

        total_items = len(procs)
        start_idx = (page - 1) * limit
        end_idx = start_idx + limit
        paginated = procs[start_idx:end_idx]

        return {
            "success": True,
            "client": "Savoy Indústria de Cosméticos S.A.",
            "total": total_items,
            "page": page,
            "limit": limit,
            "totalPages": (total_items + limit - 1) // limit if limit else 1,
            "processes": paginated
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/savoy/process/{process_id}")
def get_process_detail(process_id: str):
    try:
        data = SavoyBigQueryService.fetch_all_data(force_refresh=False)
        procs = data.get("processos", [])
        p_id_clean = process_id.strip().lower()

        found = next((
            p for p in procs 
            if str(p.get("id", "")).lower() == p_id_clean
            or str(p.get("numeroProcesso", "")).lower() == p_id_clean
            or str(p.get("documentId", "")).lower() == p_id_clean
            or str(p.get("refCliente", "")).lower() == p_id_clean
        ), None)

        if not found:
            raise HTTPException(status_code=404, detail=f"Processo {process_id} não encontrado.")

        return {
            "success": True,
            "client": "Savoy Indústria de Cosméticos S.A.",
            "process": found
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================
# SERVIR FRONT-END (Arquivos Estáticos em Produção e SPA)
# ============================================================

current_dir = Path(__file__).resolve().parent
dist_dir = current_dir / "dist"

if dist_dir.exists() and (dist_dir / "index.html").exists():
    app.mount("/assets", StaticFiles(directory=str(dist_dir / "assets")), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        # Se for um arquivo estático existente no dist (como favicon, svgs, etc.)
        target = dist_dir / full_path
        if full_path and target.exists() and target.is_file():
            return FileResponse(target)
        # Fallback para SPA index.html
        return FileResponse(dist_dir / "index.html")

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    print(f"[SAVOY] Dashboard Operacional & Farol Backend (Python/FastAPI) rodando na porta {port}")
    print(f"[SAVOY] 7 Views Conectadas no BigQuery: warehouse-pibernat (consultas_programadas + SPA)")
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=False)

