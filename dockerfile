# Stage 1: Build React with Vite
FROM node:18-alpine AS build-frontend

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci --only=production

COPY frontend/ ./
COPY frontend/.docker.env .env

RUN npm run build

# Stage 2: FastAPI
FROM python:3.13-alpine

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY backend/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./

COPY --from=build-frontend /frontend/dist ./build

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]