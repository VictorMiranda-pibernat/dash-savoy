# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --prefer-offline || npm install
COPY . .
RUN npm run build

# Stage 2: Python Backend (FastAPI + BigQuery)
FROM python:3.12-slim
WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PORT=8080
ENV GOOGLE_CLOUD_PROJECT=warehouse-pibernat

# Install system dependencies if needed
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend files and rules
COPY server.py ./
COPY bigquery_service.py ./
COPY savoy_sla_rules.json ./
COPY savoy_armazenagem_rules.json ./
COPY "FAROL BI OPERACIONAL - SAVOY .xlsx" ./

# Copy compiled frontend from Stage 1
COPY --from=frontend-builder /app/dist ./dist

# Ensure logos are present in dist
COPY public/savoy_logo.svg ./dist/savoy_logo.svg
COPY public/savoy_logo_white.svg ./dist/savoy_logo_white.svg

EXPOSE 8080

CMD ["python", "server.py"]
